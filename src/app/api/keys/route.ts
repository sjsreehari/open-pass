import { publicJwks } from "@/lib/credential";

// Served at /.well-known/upstream-keys.json (see next.config.ts rewrites).
export function GET() {
  return Response.json(publicJwks(), {
    headers: { "Cache-Control": "public, max-age=3600", "Access-Control-Allow-Origin": "*" },
  });
}
