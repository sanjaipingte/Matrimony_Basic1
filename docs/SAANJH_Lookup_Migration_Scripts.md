# SAANJH Lookup Migration Scripts

## 1. Schema Migration File
**Path:** `supabase/migrations/202612260009_centralized_lookup_architecture.sql`

### Properties
- **Transaction-controlled:** Wrapped in `BEGIN; ... COMMIT;`
- **Repeatable / Idempotent:** Uses `CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, `DROP TRIGGER IF EXISTS`, and `DROP CONSTRAINT IF EXISTS`.
- **PostgreSQL Version Compatibility:** Tested on PostgreSQL 17 (compatible with PostgreSQL 13+).
- **Zero Data Loss:** Never drops existing tables/columns and preserves all existing `public.profiles` rows.

### Execution Command (Windows PowerShell)
```powershell
$env:PGPASSWORD="<your-postgres-password>"
& "C:\Program Files\PostgreSQL\17\bin\psql.exe" -v ON_ERROR_STOP=1 -h localhost -p 5432 -U postgres -d saanjh_db -f "supabase\migrations\202612260009_centralized_lookup_architecture.sql"
```

### Pre-Migration Backup Command Used
```powershell
$env:PGPASSWORD="<your-postgres-password>"
& "C:\Program Files\PostgreSQL\17\bin\pg_dump.exe" -h localhost -p 5432 -U postgres -d saanjh_db -f "saanjh_db_pre_lookup_backup_20261226.sql"
```

### Rollback Guidance (Non-Destructive)
Because no existing tables or columns were removed, rolling back only requires restoring from `saanjh_db_pre_lookup_backup_20261226.sql` if ever needed.
