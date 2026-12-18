export const EMBED_DIM = 768;
export const LOCAL_EMBED_MODEL = "local-hash-v1";

export const config = {
  appName: process.env.NEXT_PUBLIC_APP_NAME || "Kuch karlo!",
  databaseUrl: process.env.DATABASE_URL || "",
  geminiKey: process.env.GEMINI_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-flash-latest",
  embedModel: process.env.GEMINI_EMBED_MODEL || "gemini-embedding-001",
  adzunaId: process.env.ADZUNA_APP_ID || "",
  adzunaKey: process.env.ADZUNA_APP_KEY || "",
  adzunaCountry: process.env.ADZUNA_COUNTRY || "gb",
  cronSecret: process.env.CRON_SECRET || "",
  langfusePublic: process.env.LANGFUSE_PUBLIC_KEY || "",
  langfuseSecret: process.env.LANGFUSE_SECRET_KEY || "",
  langfuseHost: process.env.LANGFUSE_HOST || "https://cloud.langfuse.com",
};

export function aiEnabled() {
  return Boolean(config.geminiKey);
}

export function currentEmbedModel() {
  return aiEnabled() ? config.embedModel : LOCAL_EMBED_MODEL;
}

export function jwtSecret(): Uint8Array {
  const s = process.env.JWT_SECRET;
  if (!s && process.env.NODE_ENV === "production" && process.env.DATABASE_URL) {
    throw new Error("JWT_SECRET must be set in production");
  }
  return new TextEncoder().encode(s || "local-dev-secret-not-for-production-use-0123456789");
}
