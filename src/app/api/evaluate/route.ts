import { createProvider } from "@/lib/server/handlers/factory";
import { createEvaluateHandler } from "@/lib/server/handlers/evaluate";

export const maxDuration = 60;

const handler = createEvaluateHandler({ provider: createProvider() });

export function POST(request: Request) {
  return handler(request);
}
