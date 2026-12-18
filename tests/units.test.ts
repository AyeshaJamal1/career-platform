import { describe, expect, it } from "vitest";
import { cosine, localEmbed } from "@/lib/ai/embeddings";
import { parseJsonLoose } from "@/lib/ai/gemini";
import { stripHtml } from "@/lib/pipeline/sources";
import { hashPassword, signSession, verifyPassword, verifySession } from "@/lib/auth";
import { compareSkills } from "@/lib/profile";

describe("embeddings (offline)", () => {
  it("returns unit vectors of the configured size", () => {
    const v = localEmbed("learn python for data analysis");
    expect(v).toHaveLength(768);
    expect(Math.abs(cosine(v, v) - 1)).toBeLessThan(1e-9);
  });
  it("ranks related text higher than unrelated text", () => {
    const q = localEmbed("free python course");
    expect(cosine(q, localEmbed("Python for Everybody: a free course to learn python"))).toBeGreaterThan(cosine(q, localEmbed("Meta Blueprint advertising on Instagram")));
  });
});

describe("helpers", () => {
  it("parses JSON wrapped in prose or code fences", () => {
    expect(parseJsonLoose('```json\n{"a":1}\n```')).toEqual({ a: 1 });
    expect(parseJsonLoose('Here you go: {"b":[1,2]} thanks')).toEqual({ b: [1, 2] });
    expect(parseJsonLoose("nope")).toBeNull();
  });
  it("strips HTML safely", () => {
    expect(stripHtml("<p>Hello&nbsp;<b>world</b></p><script>alert(1)</script>")).toBe("Hello world");
  });
  it("computes demand-weighted skill coverage", () => {
    const demand = [
      { name: "Python", category: "skill", postings: 8, share: 0.8 },
      { name: "SQL", category: "skill", postings: 6, share: 0.6 },
      { name: "Docker", category: "tool", postings: 2, share: 0.2 },
      { name: "English", category: "soft_skill", postings: 9, share: 0.9 },
    ];
    const r = compareSkills(["python", "Docker"], demand);
    expect(r.coverage).toBe(63); // (0.8+0.2)/(0.8+0.6+0.2)
    expect(r.missing.map((m) => m.skill)).toEqual(["SQL"]);
  });
});

describe("auth", () => {
  it("hashes and verifies passwords", async () => {
    const h = await hashPassword("correct horse");
    expect(h).not.toContain("correct horse");
    expect(await verifyPassword("correct horse", h)).toBe(true);
    expect(await verifyPassword("wrong", h)).toBe(false);
  });
  it("signs sessions and rejects tampered tokens", async () => {
    const t = await signSession({ id: 7, role: "student", name: "Ali" });
    expect(await verifySession(t)).toEqual({ id: 7, role: "student", name: "Ali" });
    const [h, p, s] = t.split(".");
    const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(p, "base64url").toString()), role: "admin" })).toString("base64url");
    expect(await verifySession(`${h}.${forged}.${s}`)).toBeNull();
    expect(await verifySession(undefined)).toBeNull();
  });
});
