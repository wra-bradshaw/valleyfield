import { env } from "cloudflare:workers";

export type RuntimeEnv = Cloudflare.Env;

export function getRuntimeEnv(): RuntimeEnv {
  return env;
}

export function getOptionalEnvString(
  runtimeEnv: RuntimeEnv,
  key: keyof RuntimeEnv,
): string | undefined {
  const value = runtimeEnv[key];
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}
