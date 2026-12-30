import { createProvider } from "@/lib/server/handlers/factory";
import { createRewriteHandler } from "@/lib/server/handlers/rewrite";

export const maxDuration = 60;

const handler = createRewriteHandler({ provider: createProvider() });

export function POST(request: Request) {
  return handler(request);
}
