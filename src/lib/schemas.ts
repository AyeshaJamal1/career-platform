import { z } from "zod";

export const PortfolioItem = z.object({
  kind: z.enum(["project", "certificate", "achievement", "experience"]),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1500).default(""),
  url: z.string().trim().url().max(500).refine((s) => /^https?:\/\//.test(s), "Must be http(s)").nullable().optional(),
  skills: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  achievedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
});
