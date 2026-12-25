import { getLlmsText } from "@modules/documentation/server";
import { getSiteOrigin } from "@modules/website/origin";

export const dynamic = "force-static";

export function GET() {
  return new Response(getLlmsText(getSiteOrigin()), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
