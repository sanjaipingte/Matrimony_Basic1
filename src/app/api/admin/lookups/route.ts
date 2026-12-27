import { NextResponse, type NextRequest } from "next/server";
import {
  getClientIp,
  handleApiError,
  parseJsonBody,
} from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import {
  createAdminLookupValue,
  getLookupBundle,
  listAdminLookupValues,
} from "@/services/lookups/lookup-service";
import { requireAnyRole } from "@/services/admin/admin-service";
import { flushStoreToPostgres } from "@/services/persistence/dev-store";

export async function GET(request: NextRequest) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Sign in required." } },
        { status: 401 }
      );
    }

    requireAnyRole(session.userId, ["super_admin", "moderator"]);
    const sp = request.nextUrl.searchParams;
    const categoryCode = sp.get("categoryCode")?.trim();

    if (!categoryCode) {
      const bundle = await getLookupBundle({ includeInactive: true });
      return NextResponse.json(
        { categories: bundle.categories },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    const search = sp.get("search") ?? "";
    const includeInactive = sp.get("includeInactive") !== "false";
    const data = await listAdminLookupValues(session.userId, {
      categoryCode,
      search,
      includeInactive,
    });

    return NextResponse.json(data, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Sign in required." } },
        { status: 401 }
      );
    }

    const body = await parseJsonBody(request);
    const created = await createAdminLookupValue(
      session.userId,
      body,
      getClientIp(request)
    );
    await flushStoreToPostgres().catch(() => undefined);

    return NextResponse.json({ value: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
