import { z } from "zod";
import { calculateKosovoNet } from "@/lib/payroll/kosovo";
import { CURRENT_RULES } from "@/lib/payroll/rules";

const querySchema = z.object({
  gross: z.coerce.number().min(0).max(100_000),
});

/**
 * GET /api/net-salary?gross=1000
 * Public, read-only JSON endpoint for the Kosovo gross → net calculation.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  // `||` not `??`: an empty `?gross=` would otherwise coerce to 0.
  const raw = searchParams.get("gross")?.trim() || undefined;
  const parsed = querySchema.safeParse({ gross: raw });

  if (!parsed.success) {
    return Response.json(
      {
        error: "Pass ?gross=<monthly gross salary in EUR>, between 0 and 100000.",
      },
      { status: 400 },
    );
  }

  return Response.json(
    {
      rules: { id: CURRENT_RULES.id, label: CURRENT_RULES.label },
      currency: "EUR",
      period: "month",
      ...calculateKosovoNet(parsed.data.gross),
    },
    { headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
