import crypto from "node:crypto";
import { z } from "zod";
import type {
  LookupCategoryRecord,
  LookupValueRecord,
} from "@/types/database";
import { AppServiceError, hashIpAddress } from "@/services/auth/crypto";
import { requireAnyRole } from "@/services/admin/admin-service";
import { getStore, persistStore } from "@/services/persistence/dev-store";
import {
  getPostgresPool,
  isPostgresConfigured,
} from "@/services/persistence/postgres-client";
import {
  SEED_LOOKUP_CATEGORIES,
  buildSeedLookupValues,
} from "@/services/lookups/lookup-seed-data";

export interface LookupValueWithUsage extends LookupValueRecord {
  parentDisplayValue?: string | null;
  childCount: number;
  profileUsageCount: number;
}

export interface LookupCategorySummary extends LookupCategoryRecord {
  totalValues: number;
  activeValues: number;
}

export interface LookupBundleResponse {
  categories: LookupCategorySummary[];
  valuesByCategory: Record<string, LookupValueRecord[]>;
}

const createLookupValueSchema = z
  .object({
    categoryCode: z.string().trim().min(2).max(80),
    lookupCode: z
      .string()
      .trim()
      .min(1, "Lookup code is required.")
      .max(100)
      .regex(
        /^[A-Za-z0-9_.-]+$/,
        "Lookup code may only contain letters, numbers, underscores, hyphens, or dots."
      ),
    displayValue: z
      .string()
      .trim()
      .min(1, "Display value is required.")
      .max(160),
    parentLookupId: z.string().uuid().nullable().optional(),
    displayOrder: z.number().int().min(0).max(100000).default(100),
    isActive: z.boolean().default(true),
    metadata: z.record(z.string(), z.unknown()).optional(),
  })
  .strict();

const updateLookupValueSchema = z
  .object({
    displayValue: z.string().trim().min(1).max(160).optional(),
    parentLookupId: z.string().uuid().nullable().optional(),
    displayOrder: z.number().int().min(0).max(100000).optional(),
    isActive: z.boolean().optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
  })
  .strict();

interface InMemoryLookupStore {
  categories: Map<string, LookupCategoryRecord>;
  values: Map<string, LookupValueRecord>;
  seeded: boolean;
}

const globalLookups = globalThis as typeof globalThis & {
  __saanjhInMemoryLookups?: InMemoryLookupStore;
  __saanjhPgLookupsSeeded?: boolean;
};

function getInMemoryLookups(): InMemoryLookupStore {
  if (!globalLookups.__saanjhInMemoryLookups) {
    globalLookups.__saanjhInMemoryLookups = {
      categories: new Map(),
      values: new Map(),
      seeded: false,
    };
  }
  const mem = globalLookups.__saanjhInMemoryLookups;
  if (!mem.seeded) {
    seedInMemoryLookups(mem);
  }
  return mem;
}

function deterministicUuid(seedKey: string): string {
  const hash = crypto.createHash("sha256").update(`saanjh-lookup:${seedKey}`).digest("hex");
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

function seedInMemoryLookups(mem: InMemoryLookupStore): void {
  const nowIso = "2026-12-26T00:00:00.000Z";
  mem.categories.clear();
  mem.values.clear();

  for (const cat of SEED_LOOKUP_CATEGORIES) {
    const id = deterministicUuid(`cat:${cat.categoryCode}`);
    mem.categories.set(cat.categoryCode, {
      id,
      categoryCode: cat.categoryCode,
      categoryName: cat.categoryName,
      description: cat.description,
      lookupType: cat.lookupType,
      parentCategoryCode: cat.parentCategoryCode,
      isSystem: cat.isSystem,
      allowCustomOther: cat.allowCustomOther,
      sourceReference: cat.sourceReference,
      displayOrder: cat.displayOrder,
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
  }

  const seedValues = buildSeedLookupValues();
  const idByCatAndCode = new Map<string, string>();

  // Pass 1: create IDs for all values
  for (const v of seedValues) {
    const id = deterministicUuid(`val:${v.categoryCode}:${v.lookupCode}`);
    idByCatAndCode.set(`${v.categoryCode}:${v.lookupCode}`, id);
  }

  // Pass 2: insert with resolved parentLookupId
  for (const v of seedValues) {
    const cat = mem.categories.get(v.categoryCode);
    if (!cat) continue;
    const id = idByCatAndCode.get(`${v.categoryCode}:${v.lookupCode}`)!;
    const parentLookupId =
      v.parentCategoryCode && v.parentLookupCode
        ? (idByCatAndCode.get(`${v.parentCategoryCode}:${v.parentLookupCode}`) ?? null)
        : null;

    mem.values.set(id, {
      id,
      categoryId: cat.id,
      categoryCode: v.categoryCode,
      lookupCode: v.lookupCode,
      displayValue: v.displayValue,
      parentLookupId,
      displayOrder: v.displayOrder,
      isActive: true,
      isSystem: Boolean(v.isSystem ?? cat.isSystem),
      metadata: v.metadata ?? {},
      createdAt: nowIso,
      updatedAt: nowIso,
    });
  }

  mem.seeded = true;
}

export function resetInMemoryLookupsForTests(): void {
  if (globalLookups.__saanjhInMemoryLookups) {
    globalLookups.__saanjhInMemoryLookups.seeded = false;
  }
}

function appendLookupAudit(
  actorUserId: string,
  action: string,
  targetId: string,
  metadata: Record<string, unknown>,
  ip?: string | null
): void {
  try {
    const store = getStore();
    store.auditLogs.push({
      id: crypto.randomUUID(),
      actorUserId,
      action,
      targetType: "lookup_values",
      targetId,
      reason: null,
      metadata,
      ipHash: hashIpAddress(ip),
      createdAt: new Date().toISOString(),
    });
    persistStore(store);
  } catch {
    // Non-fatal in standalone test contexts
  }
}

/**
 * Ensures PostgreSQL lookup tables are seeded idempotently when connected to saanjh_db.
 */
export async function ensurePostgresLookupsSeeded(): Promise<void> {
  if (!isPostgresConfigured() || globalLookups.__saanjhPgLookupsSeeded) {
    return;
  }

  const pool = getPostgresPool();
  const tableCheck = await pool.query<{ exists: boolean }>(`
    SELECT EXISTS (
      SELECT 1 FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = 'lookup_categories'
    ) AS exists
  `);
  if (!tableCheck.rows[0]?.exists) {
    return;
  }

  const countCheck = await pool.query<{ count: string }>(
    `SELECT count(*)::text AS count FROM public.lookup_categories`
  );
  if (Number(countCheck.rows[0]?.count ?? 0) >= SEED_LOOKUP_CATEGORIES.length) {
    globalLookups.__saanjhPgLookupsSeeded = true;
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const catIdByCode = new Map<string, string>();
    // Insert categories without parent first, then set parent_category_code
    for (const cat of SEED_LOOKUP_CATEGORIES) {
      const res = await client.query<{ id: string }>(
        `INSERT INTO public.lookup_categories (
           category_code, category_name, description, lookup_type,
           parent_category_code, is_system, allow_custom_other,
           source_reference, display_order, is_active
         ) VALUES ($1,$2,$3,$4,NULL,$5,$6,$7,$8,TRUE)
         ON CONFLICT (category_code) DO UPDATE SET
           category_name = EXCLUDED.category_name,
           description = EXCLUDED.description,
           lookup_type = EXCLUDED.lookup_type,
           is_system = EXCLUDED.is_system,
           allow_custom_other = EXCLUDED.allow_custom_other,
           source_reference = EXCLUDED.source_reference,
           display_order = EXCLUDED.display_order
         RETURNING id`,
        [
          cat.categoryCode,
          cat.categoryName,
          cat.description,
          cat.lookupType,
          cat.isSystem,
          cat.allowCustomOther,
          cat.sourceReference,
          cat.displayOrder,
        ]
      );
      catIdByCode.set(cat.categoryCode, res.rows[0].id);
    }

    for (const cat of SEED_LOOKUP_CATEGORIES) {
      if (cat.parentCategoryCode) {
        await client.query(
          `UPDATE public.lookup_categories
           SET parent_category_code = $1
           WHERE category_code = $2`,
          [cat.parentCategoryCode, cat.categoryCode]
        );
      }
    }

    const seedValues = buildSeedLookupValues();
    const valIdByKey = new Map<string, string>();

    // Pass 1: insert root values (no parent)
    for (const v of seedValues) {
      if (v.parentCategoryCode && v.parentLookupCode) continue;
      const catId = catIdByCode.get(v.categoryCode);
      if (!catId) continue;
      const res = await client.query<{ id: string }>(
        `INSERT INTO public.lookup_values (
           category_id, category_code, lookup_code, display_value,
           parent_lookup_id, display_order, is_active, is_system, metadata
         ) VALUES ($1,$2,$3,$4,NULL,$5,TRUE,$6,$7::jsonb)
         ON CONFLICT (category_code, lookup_code) DO UPDATE SET
           display_order = EXCLUDED.display_order,
           metadata = EXCLUDED.metadata
         RETURNING id`,
        [
          catId,
          v.categoryCode,
          v.lookupCode,
          v.displayValue,
          v.displayOrder,
          Boolean(v.isSystem),
          JSON.stringify(v.metadata ?? {}),
        ]
      );
      valIdByKey.set(`${v.categoryCode}:${v.lookupCode}`, res.rows[0].id);
    }

    // Pass 2 & 3: insert hierarchical child values (2 levels deep: country->state->city, religion->community->subcaste, education->stream->degree)
    for (let pass = 0; pass < 2; pass++) {
      for (const v of seedValues) {
        if (!v.parentCategoryCode || !v.parentLookupCode) continue;
        if (valIdByKey.has(`${v.categoryCode}:${v.lookupCode}`)) continue;
        const parentId = valIdByKey.get(
          `${v.parentCategoryCode}:${v.parentLookupCode}`
        );
        if (!parentId) continue;
        const catId = catIdByCode.get(v.categoryCode);
        if (!catId) continue;
        const res = await client.query<{ id: string }>(
          `INSERT INTO public.lookup_values (
             category_id, category_code, lookup_code, display_value,
             parent_lookup_id, display_order, is_active, is_system, metadata
           ) VALUES ($1,$2,$3,$4,$5,$6,TRUE,$7,$8::jsonb)
           ON CONFLICT (category_code, lookup_code) DO UPDATE SET
             parent_lookup_id = EXCLUDED.parent_lookup_id,
             display_order = EXCLUDED.display_order,
             metadata = EXCLUDED.metadata
           RETURNING id`,
          [
            catId,
            v.categoryCode,
            v.lookupCode,
            v.displayValue,
            parentId,
            v.displayOrder,
            Boolean(v.isSystem),
            JSON.stringify(v.metadata ?? {}),
          ]
        );
        valIdByKey.set(`${v.categoryCode}:${v.lookupCode}`, res.rows[0].id);
      }
    }

    await client.query("COMMIT");
    globalLookups.__saanjhPgLookupsSeeded = true;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

function mapPgCategory(row: {
  id: string;
  category_code: string;
  category_name: string;
  description: string;
  lookup_type: LookupCategoryRecord["lookupType"];
  parent_category_code: string | null;
  is_system: boolean;
  allow_custom_other: boolean;
  source_reference: string;
  display_order: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}): LookupCategoryRecord {
  return {
    id: row.id,
    categoryCode: row.category_code,
    categoryName: row.category_name,
    description: row.description,
    lookupType: row.lookup_type,
    parentCategoryCode: row.parent_category_code,
    isSystem: row.is_system,
    allowCustomOther: row.allow_custom_other,
    sourceReference: row.source_reference,
    displayOrder: Number(row.display_order),
    isActive: row.is_active,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

function mapPgValue(row: {
  id: string;
  category_id: string;
  category_code: string;
  lookup_code: string;
  display_value: string;
  parent_lookup_id: string | null;
  display_order: number;
  is_active: boolean;
  is_system: boolean;
  metadata: Record<string, unknown> | null;
  created_at: Date;
  updated_at: Date;
}): LookupValueRecord {
  return {
    id: row.id,
    categoryId: row.category_id,
    categoryCode: row.category_code,
    lookupCode: row.lookup_code,
    displayValue: row.display_value,
    parentLookupId: row.parent_lookup_id,
    displayOrder: Number(row.display_order),
    isActive: row.is_active,
    isSystem: row.is_system,
    metadata: row.metadata ?? {},
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

/**
 * Counts how many existing profiles, preferences, private vaults, or delegations
 * reference a given lookup value (by code OR display label).
 */
export async function countLookupUsageInProfiles(
  categoryCode: string,
  lookupCode: string,
  displayValue: string
): Promise<number> {
  const codeNorm = lookupCode.trim().toLowerCase();
  const labelNorm = displayValue.trim().toLowerCase();

  if (isPostgresConfigured()) {
    const pool = getPostgresPool();
    const matches = (col: string) =>
      `LOWER(TRIM(COALESCE(${col}::text, ''))) IN ($1, $2)`;

    switch (categoryCode) {
      case "profile_creator": {
        const r = await pool.query<{ c: string }>(
          `SELECT count(*)::text AS c FROM public.profiles WHERE ${matches("profile_created_by")}`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "creator_relationship": {
        const r = await pool.query<{ c: string }>(
          `SELECT count(*)::text AS c FROM public.family_delegations WHERE ${matches("relationship")}`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "gender": {
        const r = await pool.query<{ c: string }>(
          `SELECT count(*)::text AS c FROM public.profiles WHERE ${matches("gender")}`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "seeking": {
        const r = await pool.query<{ c: string }>(
          `SELECT count(*)::text AS c FROM public.profiles WHERE ${matches("seeking")}`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "marital_status": {
        const r = await pool.query<{ c: string }>(
          `SELECT (
            (SELECT count(*) FROM public.profiles WHERE ${matches("marital_status")}) +
            (SELECT count(*) FROM public.profile_preferences WHERE EXISTS (
              SELECT 1 FROM unnest(marital_statuses) s WHERE LOWER(TRIM(s)) IN ($1, $2)
            ))
          )::text AS c`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "religion": {
        const r = await pool.query<{ c: string }>(
          `SELECT (
            (SELECT count(*) FROM public.profiles WHERE ${matches("religion")}) +
            (SELECT count(*) FROM public.profile_preferences WHERE EXISTS (
              SELECT 1 FROM unnest(religion_preferences) s WHERE LOWER(TRIM(s)) IN ($1, $2)
            ))
          )::text AS c`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "community_denomination": {
        const r = await pool.query<{ c: string }>(
          `SELECT (
            (SELECT count(*) FROM public.profiles WHERE ${matches("community")}) +
            (SELECT count(*) FROM public.profile_preferences WHERE EXISTS (
              SELECT 1 FROM unnest(community_preferences) s WHERE LOWER(TRIM(s)) IN ($1, $2)
            ))
          )::text AS c`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "caste_subcaste": {
        const r = await pool.query<{ c: string }>(
          `SELECT count(*)::text AS c FROM public.profiles WHERE ${matches("sub_community")}`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "mother_tongue": {
        const r = await pool.query<{ c: string }>(
          `SELECT count(*)::text AS c FROM public.profiles WHERE ${matches("mother_tongue")}`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "country": {
        const r = await pool.query<{ c: string }>(
          `SELECT (
            (SELECT count(*) FROM public.profiles WHERE ${matches("country")}) +
            (SELECT count(*) FROM public.profile_preferences WHERE EXISTS (
              SELECT 1 FROM unnest(preferred_countries) s WHERE LOWER(TRIM(s)) IN ($1, $2)
            ))
          )::text AS c`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "state_province": {
        const r = await pool.query<{ c: string }>(
          `SELECT (
            (SELECT count(*) FROM public.profiles WHERE ${matches("state")}) +
            (SELECT count(*) FROM public.profile_preferences WHERE EXISTS (
              SELECT 1 FROM unnest(preferred_states) s WHERE LOWER(TRIM(s)) IN ($1, $2)
            ))
          )::text AS c`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "city_town": {
        const r = await pool.query<{ c: string }>(
          `SELECT (
            (SELECT count(*) FROM public.profiles WHERE ${matches("city")}) +
            (SELECT count(*) FROM public.profile_preferences WHERE EXISTS (
              SELECT 1 FROM unnest(preferred_cities) s WHERE LOWER(TRIM(s)) IN ($1, $2)
            ))
          )::text AS c`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "education_level": {
        const r = await pool.query<{ c: string }>(
          `SELECT (
            (SELECT count(*) FROM public.profiles WHERE ${matches("education_level")}) +
            (SELECT count(*) FROM public.profile_preferences WHERE EXISTS (
              SELECT 1 FROM unnest(education_preferences) s WHERE LOWER(TRIM(s)) IN ($1, $2)
            ))
          )::text AS c`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "occupation": {
        const r = await pool.query<{ c: string }>(
          `SELECT (
            (SELECT count(*) FROM public.profiles WHERE ${matches("profession_category")}) +
            (SELECT count(*) FROM public.profile_preferences WHERE EXISTS (
              SELECT 1 FROM unnest(profession_preferences) s WHERE LOWER(TRIM(s)) IN ($1, $2)
            ))
          )::text AS c`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "height_cm": {
        const cmNum = Number(lookupCode);
        if (!Number.isFinite(cmNum)) return 0;
        const r = await pool.query<{ c: string }>(
          `SELECT (
            (SELECT count(*) FROM public.profiles WHERE height_cm = $1) +
            (SELECT count(*) FROM public.profile_preferences WHERE height_min_cm = $1 OR height_max_cm = $1)
          )::text AS c`,
          [Math.round(cmNum)]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "annual_income_inr": {
        const r = await pool.query<{ c: string }>(
          `SELECT count(*)::text AS c FROM public.profile_private WHERE ${matches("income_private")}`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "children_preference": {
        const r = await pool.query<{ c: string }>(
          `SELECT count(*)::text AS c FROM public.profile_preferences WHERE ${matches("children_preference")}`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "photo_visibility": {
        const r = await pool.query<{ c: string }>(
          `SELECT count(*)::text AS c FROM public.profile_photos WHERE ${matches("visibility")}`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "profile_status": {
        const r = await pool.query<{ c: string }>(
          `SELECT count(*)::text AS c FROM public.profiles WHERE ${matches("profile_status")}`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "report_category": {
        const r = await pool.query<{ c: string }>(
          `SELECT count(*)::text AS c FROM public.reports WHERE ${matches("category")}`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "block_reason": {
        const r = await pool.query<{ c: string }>(
          `SELECT count(*)::text AS c FROM public.blocks WHERE ${matches("reason_category")}`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "support_ticket_category": {
        const r = await pool.query<{ c: string }>(
          `SELECT count(*)::text AS c FROM public.support_tickets WHERE ${matches("category")}`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      case "currency": {
        const r = await pool.query<{ c: string }>(
          `SELECT count(*)::text AS c FROM public.plans WHERE ${matches("currency")}`,
          [codeNorm, labelNorm]
        );
        return Number(r.rows[0]?.c ?? 0);
      }
      default:
        return 0;
    }
  }

  // In-memory store fallback (unit tests)
  const store = getStore();
  const isMatch = (val: string | null | undefined) => {
    const n = (val ?? "").trim().toLowerCase();
    return n === codeNorm || n === labelNorm;
  };
  let count = 0;
  for (const p of Object.values(store.profiles)) {
    if (categoryCode === "profile_creator" && isMatch(p.profileCreatedBy)) count++;
    if (categoryCode === "gender" && isMatch(p.gender)) count++;
    if (categoryCode === "seeking" && isMatch(p.seeking)) count++;
    if (categoryCode === "marital_status" && isMatch(p.maritalStatus)) count++;
    if (categoryCode === "religion" && isMatch(p.religion)) count++;
    if (categoryCode === "community_denomination" && isMatch(p.community)) count++;
    if (categoryCode === "caste_subcaste" && isMatch(p.subCommunity)) count++;
    if (categoryCode === "mother_tongue" && isMatch(p.motherTongue)) count++;
    if (categoryCode === "country" && isMatch(p.country)) count++;
    if (categoryCode === "state_province" && isMatch(p.state)) count++;
    if (categoryCode === "city_town" && isMatch(p.city)) count++;
    if (categoryCode === "education_level" && isMatch(p.educationLevel)) count++;
    if (categoryCode === "occupation" && isMatch(p.professionCategory)) count++;
    if (categoryCode === "height_cm" && p.heightCm !== null && p.heightCm !== undefined && String(p.heightCm) === lookupCode) count++;
    if (categoryCode === "profile_status" && isMatch(p.profileStatus)) count++;
  }
  for (const pp of Object.values(store.profilePrivate)) {
    if (categoryCode === "annual_income_inr" && isMatch(pp.incomePrivate)) count++;
  }
  for (const pref of Object.values(store.profilePreferences)) {
    if (categoryCode === "marital_status" && pref.maritalStatuses.some(isMatch)) count++;
    if (categoryCode === "country" && pref.preferredCountries.some(isMatch)) count++;
    if (categoryCode === "state_province" && pref.preferredStates.some(isMatch)) count++;
    if (categoryCode === "city_town" && pref.preferredCities.some(isMatch)) count++;
    if (categoryCode === "religion" && pref.religionPreferences.some(isMatch)) count++;
    if (categoryCode === "community_denomination" && pref.communityPreferences.some(isMatch)) count++;
    if (categoryCode === "education_level" && pref.educationPreferences.some(isMatch)) count++;
    if (categoryCode === "occupation" && pref.professionPreferences.some(isMatch)) count++;
    if (categoryCode === "children_preference" && isMatch(pref.childrenPreference)) count++;
  }
  return count;
}

/**
 * Public / member read: fetches active lookup categories and their values.
 * Supports filtering by specific category codes and optional parentLookupId.
 */
export async function getLookupBundle(options?: {
  categories?: string[];
  includeInactive?: boolean;
}): Promise<LookupBundleResponse> {
  const includeInactive = options?.includeInactive ?? false;
  const requestedCats = options?.categories?.length
    ? new Set(options.categories.map((c) => c.trim()))
    : null;

  if (isPostgresConfigured()) {
    await ensurePostgresLookupsSeeded();
    const pool = getPostgresPool();
    const catsRes = await pool.query<{
      id: string;
      category_code: string;
      category_name: string;
      description: string;
      lookup_type: LookupCategoryRecord["lookupType"];
      parent_category_code: string | null;
      is_system: boolean;
      allow_custom_other: boolean;
      source_reference: string;
      display_order: number;
      is_active: boolean;
      created_at: Date;
      updated_at: Date;
    }>(
      `SELECT * FROM public.lookup_categories
       WHERE ($1::boolean = TRUE OR is_active = TRUE)
       ORDER BY display_order ASC, category_name ASC`,
      [includeInactive]
    );

    const valsRes = await pool.query<{
      id: string;
      category_id: string;
      category_code: string;
      lookup_code: string;
      display_value: string;
      parent_lookup_id: string | null;
      display_order: number;
      is_active: boolean;
      is_system: boolean;
      metadata: Record<string, unknown> | null;
      created_at: Date;
      updated_at: Date;
    }>(
      `SELECT * FROM public.lookup_values
       WHERE ($1::boolean = TRUE OR is_active = TRUE)
       ORDER BY display_order ASC, display_value ASC`,
      [includeInactive]
    );

    const allMappedVals = valsRes.rows.map(mapPgValue);
    const valuesByCategory: Record<string, LookupValueRecord[]> = {};
    const countsByCat = new Map<string, { total: number; active: number }>();

    for (const v of allMappedVals) {
      const c = countsByCat.get(v.categoryCode) ?? { total: 0, active: 0 };
      c.total += 1;
      if (v.isActive) c.active += 1;
      countsByCat.set(v.categoryCode, c);

      if (!requestedCats || requestedCats.has(v.categoryCode)) {
        if (!valuesByCategory[v.categoryCode]) {
          valuesByCategory[v.categoryCode] = [];
        }
        valuesByCategory[v.categoryCode].push(v);
      }
    }

    const categories: LookupCategorySummary[] = catsRes.rows
      .map(mapPgCategory)
      .filter((c) => !requestedCats || requestedCats.has(c.categoryCode))
      .map((c) => {
        const counts = countsByCat.get(c.categoryCode) ?? { total: 0, active: 0 };
        if (!valuesByCategory[c.categoryCode]) {
          valuesByCategory[c.categoryCode] = [];
        }
        return {
          ...c,
          totalValues: counts.total,
          activeValues: counts.active,
        };
      });

    return { categories, valuesByCategory };
  }

  // In-memory store fallback
  const mem = getInMemoryLookups();
  const valuesByCategory: Record<string, LookupValueRecord[]> = {};
  const countsByCat = new Map<string, { total: number; active: number }>();

  const allVals = Array.from(mem.values.values()).sort(
    (a, b) =>
      a.displayOrder - b.displayOrder ||
      a.displayValue.localeCompare(b.displayValue)
  );

  for (const v of allVals) {
    const c = countsByCat.get(v.categoryCode) ?? { total: 0, active: 0 };
    c.total += 1;
    if (v.isActive) c.active += 1;
    countsByCat.set(v.categoryCode, c);

    if (!includeInactive && !v.isActive) continue;
    if (requestedCats && !requestedCats.has(v.categoryCode)) continue;
    if (!valuesByCategory[v.categoryCode]) {
      valuesByCategory[v.categoryCode] = [];
    }
    valuesByCategory[v.categoryCode].push(v);
  }

  const categories: LookupCategorySummary[] = Array.from(mem.categories.values())
    .filter((c) => (includeInactive || c.isActive) && (!requestedCats || requestedCats.has(c.categoryCode)))
    .sort((a, b) => a.displayOrder - b.displayOrder || a.categoryName.localeCompare(b.categoryName))
    .map((c) => {
      const counts = countsByCat.get(c.categoryCode) ?? { total: 0, active: 0 };
      if (!valuesByCategory[c.categoryCode]) {
        valuesByCategory[c.categoryCode] = [];
      }
      return {
        ...c,
        totalValues: counts.total,
        activeValues: counts.active,
      };
    });

  return { categories, valuesByCategory };
}

/**
 * Admin read: returns values for a category with parent display labels,
 * child dependency counts, and profile usage counts.
 */
export async function listAdminLookupValues(
  adminUserId: string,
  params: {
    categoryCode: string;
    search?: string;
    includeInactive?: boolean;
  }
): Promise<{
  category: LookupCategoryRecord;
  parentOptions: LookupValueRecord[];
  values: LookupValueWithUsage[];
}> {
  requireAnyRole(adminUserId, ["super_admin", "moderator"]);
  const bundle = await getLookupBundle({ includeInactive: true });
  const category = bundle.categories.find(
    (c) => c.categoryCode === params.categoryCode
  );
  if (!category) {
    throw new AppServiceError(
      `Lookup category '${params.categoryCode}' not found.`,
      404,
      "LOOKUP_CATEGORY_NOT_FOUND"
    );
  }

  const allValues = Object.values(bundle.valuesByCategory).flat();
  const byId = new Map(allValues.map((v) => [v.id, v]));
  const childCountById = new Map<string, number>();
  for (const v of allValues) {
    if (v.parentLookupId) {
      childCountById.set(
        v.parentLookupId,
        (childCountById.get(v.parentLookupId) ?? 0) + 1
      );
    }
  }

  const parentOptions = category.parentCategoryCode
    ? (bundle.valuesByCategory[category.parentCategoryCode] ?? [])
    : [];

  const q = (params.search ?? "").trim().toLowerCase();
  const rawList = (bundle.valuesByCategory[params.categoryCode] ?? []).filter(
    (v) => {
      if (params.includeInactive === false && !v.isActive) return false;
      if (!q) return true;
      const parentName = v.parentLookupId
        ? (byId.get(v.parentLookupId)?.displayValue ?? "").toLowerCase()
        : "";
      return (
        v.displayValue.toLowerCase().includes(q) ||
        v.lookupCode.toLowerCase().includes(q) ||
        parentName.includes(q)
      );
    }
  );

  const enriched: LookupValueWithUsage[] = await Promise.all(
    rawList.map(async (v) => ({
      ...v,
      parentDisplayValue: v.parentLookupId
        ? (byId.get(v.parentLookupId)?.displayValue ?? null)
        : null,
      childCount: childCountById.get(v.id) ?? 0,
      profileUsageCount: await countLookupUsageInProfiles(
        v.categoryCode,
        v.lookupCode,
        v.displayValue
      ),
    }))
  );

  return {
    category,
    parentOptions,
    values: enriched,
  };
}

/**
 * Admin create: adds a new lookup value with duplicate prevention and system protection.
 */
export async function createAdminLookupValue(
  adminUserId: string,
  rawInput: unknown,
  ip?: string | null
): Promise<LookupValueRecord> {
  requireAnyRole(adminUserId, ["super_admin"]);
  const parsed = createLookupValueSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid lookup value payload.",
      400,
      "VALIDATION_ERROR"
    );
  }
  const input = parsed.data;
  const normalizedCode = input.lookupCode.trim();
  const normalizedLabel = input.displayValue.trim();

  if (isPostgresConfigured()) {
    await ensurePostgresLookupsSeeded();
    const pool = getPostgresPool();
    const catRes = await pool.query<{
      id: string;
      is_system: boolean;
      parent_category_code: string | null;
    }>(
      `SELECT id, is_system, parent_category_code
       FROM public.lookup_categories
       WHERE category_code = $1`,
      [input.categoryCode]
    );
    const cat = catRes.rows[0];
    if (!cat) {
      throw new AppServiceError("Lookup category not found.", 404, "CATEGORY_NOT_FOUND");
    }
    if (cat.is_system) {
      throw new AppServiceError(
        "System-controlled status lookups cannot be modified from the admin UI.",
        403,
        "SYSTEM_LOOKUP_PROTECTED"
      );
    }

    if (input.parentLookupId) {
      const parentCheck = await pool.query<{ category_code: string }>(
        `SELECT category_code FROM public.lookup_values WHERE id = $1`,
        [input.parentLookupId]
      );
      if (!parentCheck.rows[0]) {
        throw new AppServiceError("Parent lookup value not found.", 400, "INVALID_PARENT");
      }
      if (
        cat.parent_category_code &&
        parentCheck.rows[0].category_code !== cat.parent_category_code
      ) {
        throw new AppServiceError(
          `Parent value must belong to category '${cat.parent_category_code}'.`,
          400,
          "PARENT_CATEGORY_MISMATCH"
        );
      }
    }

    try {
      const insertRes = await pool.query<{
        id: string;
        category_id: string;
        category_code: string;
        lookup_code: string;
        display_value: string;
        parent_lookup_id: string | null;
        display_order: number;
        is_active: boolean;
        is_system: boolean;
        metadata: Record<string, unknown> | null;
        created_at: Date;
        updated_at: Date;
      }>(
        `INSERT INTO public.lookup_values (
           category_id, category_code, lookup_code, display_value,
           parent_lookup_id, display_order, is_active, is_system, metadata
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,FALSE,$8::jsonb)
         RETURNING *`,
        [
          cat.id,
          input.categoryCode,
          normalizedCode,
          normalizedLabel,
          input.parentLookupId ?? null,
          input.displayOrder,
          input.isActive,
          JSON.stringify(input.metadata ?? {}),
        ]
      );
      const created = mapPgValue(insertRes.rows[0]);
      appendLookupAudit(
        adminUserId,
        "admin.lookup_value_created",
        created.id,
        {
          categoryCode: created.categoryCode,
          lookupCode: created.lookupCode,
          displayValue: created.displayValue,
        },
        ip
      );
      return created;
    } catch (err: unknown) {
      const pgErr = err as { code?: string };
      if (pgErr?.code === "23505") {
        throw new AppServiceError(
          "A lookup value with this code or display label already exists in this category.",
          409,
          "DUPLICATE_LOOKUP_VALUE"
        );
      }
      throw err;
    }
  }

  // In-memory store fallback
  const mem = getInMemoryLookups();
  const cat = mem.categories.get(input.categoryCode);
  if (!cat) {
    throw new AppServiceError("Lookup category not found.", 404, "CATEGORY_NOT_FOUND");
  }
  if (cat.isSystem) {
    throw new AppServiceError(
      "System-controlled status lookups cannot be modified from the admin UI.",
      403,
      "SYSTEM_LOOKUP_PROTECTED"
    );
  }
  if (input.parentLookupId) {
    const parent = mem.values.get(input.parentLookupId);
    if (!parent) {
      throw new AppServiceError("Parent lookup value not found.", 400, "INVALID_PARENT");
    }
    if (cat.parentCategoryCode && parent.categoryCode !== cat.parentCategoryCode) {
      throw new AppServiceError(
        `Parent value must belong to category '${cat.parentCategoryCode}'.`,
        400,
        "PARENT_CATEGORY_MISMATCH"
      );
    }
  }

  for (const existing of mem.values.values()) {
    if (existing.categoryCode !== input.categoryCode) continue;
    if (existing.lookupCode.toLowerCase() === normalizedCode.toLowerCase()) {
      throw new AppServiceError(
        "A lookup value with this code already exists in this category.",
        409,
        "DUPLICATE_LOOKUP_VALUE"
      );
    }
    if (
      (existing.parentLookupId ?? null) === (input.parentLookupId ?? null) &&
      existing.displayValue.trim().toLowerCase() === normalizedLabel.toLowerCase()
    ) {
      throw new AppServiceError(
        "A lookup value with this display label already exists in this category.",
        409,
        "DUPLICATE_LOOKUP_VALUE"
      );
    }
  }

  const nowIso = new Date().toISOString();
  const created: LookupValueRecord = {
    id: crypto.randomUUID(),
    categoryId: cat.id,
    categoryCode: cat.categoryCode,
    lookupCode: normalizedCode,
    displayValue: normalizedLabel,
    parentLookupId: input.parentLookupId ?? null,
    displayOrder: input.displayOrder,
    isActive: input.isActive,
    isSystem: false,
    metadata: input.metadata ?? {},
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  mem.values.set(created.id, created);
  appendLookupAudit(
    adminUserId,
    "admin.lookup_value_created",
    created.id,
    {
      categoryCode: created.categoryCode,
      lookupCode: created.lookupCode,
      displayValue: created.displayValue,
    },
    ip
  );
  return created;
}

/**
 * Admin update: edits label, sequence, parent relationship, or active/inactive status.
 * Protects system-controlled lookups and prevents duplicates.
 */
export async function updateAdminLookupValue(
  adminUserId: string,
  valueId: string,
  rawInput: unknown,
  ip?: string | null
): Promise<LookupValueRecord> {
  requireAnyRole(adminUserId, ["super_admin"]);
  const parsed = updateLookupValueSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      parsed.error.issues[0]?.message ?? "Invalid lookup update payload.",
      400,
      "VALIDATION_ERROR"
    );
  }
  const input = parsed.data;

  if (isPostgresConfigured()) {
    await ensurePostgresLookupsSeeded();
    const pool = getPostgresPool();
    const existingRes = await pool.query<{
      id: string;
      category_id: string;
      category_code: string;
      lookup_code: string;
      display_value: string;
      parent_lookup_id: string | null;
      display_order: number;
      is_active: boolean;
      is_system: boolean;
      metadata: Record<string, unknown> | null;
      created_at: Date;
      updated_at: Date;
      cat_is_system: boolean;
      cat_parent_code: string | null;
    }>(
      `SELECT lv.*, lc.is_system AS cat_is_system, lc.parent_category_code AS cat_parent_code
       FROM public.lookup_values lv
       JOIN public.lookup_categories lc ON lc.id = lv.category_id
       WHERE lv.id = $1`,
      [valueId]
    );
    const existing = existingRes.rows[0];
    if (!existing) {
      throw new AppServiceError("Lookup value not found.", 404, "LOOKUP_NOT_FOUND");
    }
    if (existing.is_system || existing.cat_is_system) {
      throw new AppServiceError(
        "System-controlled lookup values are protected and cannot be altered.",
        403,
        "SYSTEM_LOOKUP_PROTECTED"
      );
    }

    const nextParentId =
      input.parentLookupId !== undefined
        ? input.parentLookupId
        : existing.parent_lookup_id;
    if (nextParentId === valueId) {
      throw new AppServiceError(
        "A lookup value cannot be its own parent.",
        400,
        "INVALID_PARENT"
      );
    }
    if (nextParentId) {
      const parentCheck = await pool.query<{ category_code: string }>(
        `SELECT category_code FROM public.lookup_values WHERE id = $1`,
        [nextParentId]
      );
      if (!parentCheck.rows[0]) {
        throw new AppServiceError("Parent lookup value not found.", 400, "INVALID_PARENT");
      }
      if (
        existing.cat_parent_code &&
        parentCheck.rows[0].category_code !== existing.cat_parent_code
      ) {
        throw new AppServiceError(
          `Parent value must belong to category '${existing.cat_parent_code}'.`,
          400,
          "PARENT_CATEGORY_MISMATCH"
        );
      }
    }

    try {
      const updRes = await pool.query<{
        id: string;
        category_id: string;
        category_code: string;
        lookup_code: string;
        display_value: string;
        parent_lookup_id: string | null;
        display_order: number;
        is_active: boolean;
        is_system: boolean;
        metadata: Record<string, unknown> | null;
        created_at: Date;
        updated_at: Date;
      }>(
        `UPDATE public.lookup_values
         SET display_value = $2,
             parent_lookup_id = $3,
             display_order = $4,
             is_active = $5,
             metadata = $6::jsonb
         WHERE id = $1
         RETURNING *`,
        [
          valueId,
          input.displayValue?.trim() ?? existing.display_value,
          nextParentId,
          input.displayOrder ?? existing.display_order,
          input.isActive ?? existing.is_active,
          JSON.stringify(input.metadata ?? existing.metadata ?? {}),
        ]
      );
      const updated = mapPgValue(updRes.rows[0]);
      appendLookupAudit(
        adminUserId,
        "admin.lookup_value_updated",
        updated.id,
        {
          categoryCode: updated.categoryCode,
          lookupCode: updated.lookupCode,
          displayValue: updated.displayValue,
          isActive: updated.isActive,
          displayOrder: updated.displayOrder,
        },
        ip
      );
      return updated;
    } catch (err: unknown) {
      const pgErr = err as { code?: string };
      if (pgErr?.code === "23505") {
        throw new AppServiceError(
          "A duplicate lookup label already exists under the same parent in this category.",
          409,
          "DUPLICATE_LOOKUP_VALUE"
        );
      }
      throw err;
    }
  }

  // In-memory store fallback
  const mem = getInMemoryLookups();
  const existing = mem.values.get(valueId);
  if (!existing) {
    throw new AppServiceError("Lookup value not found.", 404, "LOOKUP_NOT_FOUND");
  }
  const cat = mem.categories.get(existing.categoryCode);
  if (existing.isSystem || cat?.isSystem) {
    throw new AppServiceError(
      "System-controlled lookup values are protected and cannot be altered.",
      403,
      "SYSTEM_LOOKUP_PROTECTED"
    );
  }

  const nextLabel = input.displayValue?.trim() ?? existing.displayValue;
  const nextParentId =
    input.parentLookupId !== undefined
      ? input.parentLookupId
      : existing.parentLookupId;
  if (nextParentId === valueId) {
    throw new AppServiceError(
      "A lookup value cannot be its own parent.",
      400,
      "INVALID_PARENT"
    );
  }

  for (const other of mem.values.values()) {
    if (other.id === valueId || other.categoryCode !== existing.categoryCode) continue;
    if (
      (other.parentLookupId ?? null) === (nextParentId ?? null) &&
      other.displayValue.trim().toLowerCase() === nextLabel.toLowerCase()
    ) {
      throw new AppServiceError(
        "A duplicate lookup label already exists under the same parent in this category.",
        409,
        "DUPLICATE_LOOKUP_VALUE"
      );
    }
  }

  const updated: LookupValueRecord = {
    ...existing,
    displayValue: nextLabel,
    parentLookupId: nextParentId,
    displayOrder: input.displayOrder ?? existing.displayOrder,
    isActive: input.isActive ?? existing.isActive,
    metadata: input.metadata ?? existing.metadata,
    updatedAt: new Date().toISOString(),
  };
  mem.values.set(valueId, updated);
  appendLookupAudit(
    adminUserId,
    "admin.lookup_value_updated",
    updated.id,
    {
      categoryCode: updated.categoryCode,
      lookupCode: updated.lookupCode,
      displayValue: updated.displayValue,
      isActive: updated.isActive,
      displayOrder: updated.displayOrder,
    },
    ip
  );
  return updated;
}

/**
 * Admin delete guard: strictly blocks deletion of system lookups, values with
 * child dependencies, or values referenced by any user profile/preference.
 * Prefers deactivation via `updateAdminLookupValue(..., { isActive: false })`.
 */
export async function deleteAdminLookupValue(
  adminUserId: string,
  valueId: string,
  ip?: string | null
): Promise<{ deleted: true; id: string }> {
  requireAnyRole(adminUserId, ["super_admin"]);

  if (isPostgresConfigured()) {
    await ensurePostgresLookupsSeeded();
    const pool = getPostgresPool();
    const res = await pool.query<{
      id: string;
      category_code: string;
      lookup_code: string;
      display_value: string;
      is_system: boolean;
      cat_is_system: boolean;
    }>(
      `SELECT lv.id, lv.category_code, lv.lookup_code, lv.display_value, lv.is_system,
              lc.is_system AS cat_is_system
       FROM public.lookup_values lv
       JOIN public.lookup_categories lc ON lc.id = lv.category_id
       WHERE lv.id = $1`,
      [valueId]
    );
    const target = res.rows[0];
    if (!target) {
      throw new AppServiceError("Lookup value not found.", 404, "LOOKUP_NOT_FOUND");
    }
    if (target.is_system || target.cat_is_system) {
      throw new AppServiceError(
        "System-controlled lookup values cannot be deleted.",
        403,
        "SYSTEM_LOOKUP_PROTECTED"
      );
    }

    const childRes = await pool.query<{ c: string }>(
      `SELECT count(*)::text AS c FROM public.lookup_values WHERE parent_lookup_id = $1`,
      [valueId]
    );
    if (Number(childRes.rows[0]?.c ?? 0) > 0) {
      throw new AppServiceError(
        "Cannot delete a lookup value that has child lookup dependencies. Deactivate it instead.",
        409,
        "LOOKUP_HAS_DEPENDENCIES"
      );
    }

    const usageCount = await countLookupUsageInProfiles(
      target.category_code,
      target.lookup_code,
      target.display_value
    );
    if (usageCount > 0) {
      throw new AppServiceError(
        `Cannot delete '${target.display_value}' because it is currently used by ${usageCount} profile/preference record(s). Deactivate it instead.`,
        409,
        "LOOKUP_REFERENCED_IN_PROFILES"
      );
    }

    await pool.query(`DELETE FROM public.lookup_values WHERE id = $1`, [valueId]);
    appendLookupAudit(
      adminUserId,
      "admin.lookup_value_deleted",
      valueId,
      { categoryCode: target.category_code, lookupCode: target.lookup_code },
      ip
    );
    return { deleted: true, id: valueId };
  }

  // In-memory store fallback
  const mem = getInMemoryLookups();
  const target = mem.values.get(valueId);
  if (!target) {
    throw new AppServiceError("Lookup value not found.", 404, "LOOKUP_NOT_FOUND");
  }
  const cat = mem.categories.get(target.categoryCode);
  if (target.isSystem || cat?.isSystem) {
    throw new AppServiceError(
      "System-controlled lookup values cannot be deleted.",
      403,
      "SYSTEM_LOOKUP_PROTECTED"
    );
  }
  for (const v of mem.values.values()) {
    if (v.parentLookupId === valueId) {
      throw new AppServiceError(
        "Cannot delete a lookup value that has child lookup dependencies. Deactivate it instead.",
        409,
        "LOOKUP_HAS_DEPENDENCIES"
      );
    }
  }
  const usageCount = await countLookupUsageInProfiles(
    target.categoryCode,
    target.lookupCode,
    target.displayValue
  );
  if (usageCount > 0) {
    throw new AppServiceError(
      `Cannot delete '${target.displayValue}' because it is currently used by ${usageCount} profile/preference record(s). Deactivate it instead.`,
      409,
      "LOOKUP_REFERENCED_IN_PROFILES"
    );
  }
  mem.values.delete(valueId);
  appendLookupAudit(
    adminUserId,
    "admin.lookup_value_deleted",
    valueId,
    { categoryCode: target.categoryCode, lookupCode: target.lookupCode },
    ip
  );
  return { deleted: true, id: valueId };
}
