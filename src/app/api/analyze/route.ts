import { createProvider } from "@/lib/server/handlers/factory";
import { createAnalyzeHandler } from "@/lib/server/handlers/analyze";

export const maxDuration = 300;

const handler = createAnalyzeHandler({ provider: createProvider() });

export function POST(request: Request) {
  return handler(request);
}
