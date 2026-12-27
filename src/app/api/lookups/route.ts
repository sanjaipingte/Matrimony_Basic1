import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/http/api-helpers";
import { getLookupBundle } from "@/services/lookups/lookup-service";

export async function GET(request: NextRequest) {
  try {
    const rawCats = request.nextUrl.searchParams.get("categories");
    const categories = rawCats
      ? rawCats
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean)
      : undefined;

    const bundle = await getLookupBundle({
      categories,
      includeInactive: false,
    });

    return NextResponse.json(bundle, {
      status: 200,
      headers: {
        // Always reflect admin lookup edits immediately without code changes
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
