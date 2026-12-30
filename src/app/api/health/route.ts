import { getEnv } from "@/lib/server/env";


export function GET() {
  const env = getEnv();
  const live = env.AI_PROVIDER === "deepseek" && Boolean(env.DEEPSEEK_API_KEY);
  return Response.json({
    ok: true,
    data: {
      mode: live ? "live" : "demo",
      accessCodeRequired: Boolean(env.DEMO_ACCESS_CODE),
      budgetOk: true,
    },
  });
}
