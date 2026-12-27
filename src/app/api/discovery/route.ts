import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/http/api-helpers";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { searchDiscoverableProfiles } from "@/services/discovery/discovery-service";
import { flushStoreToPostgres } from "@/services/persistence/dev-store";

export async function GET(request: NextRequest) {
  try {
    const session = await getAuthenticatedSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please sign in first." } },
        { status: 401 }
      );
    }

    const sp = request.nextUrl.searchParams;
    const rawFilters: Record<string, unknown> = {};
    for (const key of [
      "ageMin",
      "ageMax",
      "country",
      "city",
      "state",
      "maritalStatus",
      "religion",
      "community",
      "subCommunity",
      "motherTongue",
      "educationLevel",
      "professionCategory",
      "query",
      "page",
      "pageSize",
    ]) {
      const val = sp.get(key);
      if (val !== null && val.trim() !== "") {
        rawFilters[key] = val;
      }
    }

    const result = searchDiscoverableProfiles(session.userId, rawFilters);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  } finally {
    await flushStoreToPostgres().catch(() => undefined);
  }
}
