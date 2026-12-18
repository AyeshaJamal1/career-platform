import bcrypt from "bcryptjs";
import type { Driver } from "./db";
import { SCHEMA_SQL } from "./schema";
import { CAREERS, RESOURCES } from "./seed-data";

/** Creates tables (idempotent) and inserts starter content. Safe to run on every deploy. */
export async function migrate(db: Driver, log: (m: string) => void = () => {}) {
  await db.exec(SCHEMA_SQL);
  log("schema ready");

  for (const c of CAREERS) {
    const [row] = await db.query<{ id: number }>(
      `INSERT INTO careers (slug, name, icon, tagline, description, search_terms, title_keywords)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (slug) DO UPDATE SET name=EXCLUDED.name, icon=EXCLUDED.icon, tagline=EXCLUDED.tagline,
         description=EXCLUDED.description, search_terms=EXCLUDED.search_terms, title_keywords=EXCLUDED.title_keywords
       RETURNING id`,
      [c.slug, c.name, c.icon, c.tagline, c.description, c.search_terms, c.title_keywords],
    );
    let pos = 1;
    for (const s of c.roadmap) {
      await db.query(
        `INSERT INTO roadmap_steps (career_id, stage, position, title, description, skills)
         VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT (career_id, position) DO UPDATE SET stage=EXCLUDED.stage, title=EXCLUDED.title,
           description=EXCLUDED.description, skills=EXCLUDED.skills`,
        [row.id, s.stage, pos++, s.title, s.description, s.skills],
      );
    }
  }
  log(`seeded ${CAREERS.length} careers`);

  const careers = await db.query<{ id: number; slug: string }>(`SELECT id, slug FROM careers`);
  const bySlug = new Map(careers.map((c) => [c.slug, c.id]));
  for (const r of RESOURCES) {
    await db.query(
      `INSERT INTO resources (career_id, title, url, type, provider, level, is_free, description, tags)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (url) DO NOTHING`,
      [r.career ? bySlug.get(r.career) ?? null : null, r.title, r.url, r.type, r.provider, r.level, r.is_free, r.description, r.tags],
    );
  }
  log(`seeded ${RESOURCES.length} resources`);

  const adminEmail = process.env.ADMIN_EMAIL || (process.env.DATABASE_URL ? "" : "admin@example.com");
  const adminPassword = process.env.ADMIN_PASSWORD || (process.env.DATABASE_URL ? "" : "admin12345");
  if (adminEmail && adminPassword) {
    const hash = await bcrypt.hash(adminPassword, 10);
    await db.query(
      `INSERT INTO users (name, email, password_hash, role) VALUES ('Admin', $1, $2, 'admin')
       ON CONFLICT (email) DO UPDATE SET role='admin'`,
      [adminEmail.toLowerCase(), hash],
    );
    log(`admin account ready: ${adminEmail}`);
  }
}
