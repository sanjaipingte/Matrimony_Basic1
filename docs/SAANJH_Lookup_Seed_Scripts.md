# SAANJH Lookup Seed Scripts

## 1. Master Seed File
**Path:** `supabase/migrations/202612260010_seed_centralized_lookups.sql`  
**Authoritative TypeScript Source:** `src/services/lookups/lookup-seed-data.ts`

### Summary of Seeded Master Data
- **Total Lookup Categories:** **50** (all 42 Excel workbook entries + 8 discovered missing SAANJH categories)
- **Total Lookup Values:** **1,100**
  - Root (top-level) values: **677**
  - Level-1 hierarchical children (`state_province`, `community_denomination`, `education_stream`): **155**
  - Level-2 hierarchical children (`city_town`, `caste_subcaste`, `degree_qualification`): **268**

### Authoritative Reference Datasets Used
1. **Excel Workbook (`Matrimony_Website_Concise_Profile_and_Lookups2.xlsx`)**: Exact suggested values and implementation notes for all 42 entries.
2. **ISO 3166-1**: Complete 195-country reference list (`country`, `citizenship`) with ISO-2 codes (`metadata.iso2`).
3. **ISO 3166-2 / Indian Census**: All 28 Indian States & 8 Union Territories + major diaspora states/provinces (US, UK, Canada, Australia, UAE, Singapore, Germany, New Zealand) and 160+ major cities.
4. **ISO 639-1 / 639-2**: Standardized Indian & global language codes (`mother_tongue`, `preferred_language`).
5. **ISO 4217**: Currency reference codes (`INR`, `USD`, `GBP`, `EUR`, `AUD`, `CAD`, `AED`, `SGD`, `NZD`, `CHF`, `JPY`, `OTHER`).
6. **Vedic Jyotisha Standard**: 12 Rashis + 27 Nakshatras + Manglik statuses.
7. **ISO Metric / Imperial Height Conversion**: 77 height entries (`137 cm / 4'6"` through `213 cm / 7'0"`).

### Idempotency & Duplicate Safety
Every insert uses `ON CONFLICT (category_code) DO UPDATE` / `ON CONFLICT (category_code, lookup_code) DO UPDATE` inside a single transaction (`BEGIN; ... COMMIT;`). The script was executed **twice consecutively** against `saanjh_db` with `-v ON_ERROR_STOP=1`, resulting in **zero errors and zero duplicate rows**.

### Execution Command (Windows PowerShell)
```powershell
$env:PGPASSWORD="<your-postgres-password>"
& "C:\Program Files\PostgreSQL\17\bin\psql.exe" -v ON_ERROR_STOP=1 -h localhost -p 5432 -U postgres -d saanjh_db -f "supabase\migrations\202612260010_seed_centralized_lookups.sql"
```
