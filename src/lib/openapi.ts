const json = (schema: object) => ({ content: { "application/json": { schema } } });
const auth = [{ cookieAuth: [] }];
const ok = { "200": { description: "OK" } };
const err = { "400": { description: "Invalid input" }, "401": { description: "Not logged in" }, "403": { description: "Forbidden (admin only)" }, "404": { description: "Not found" }, "429": { description: "Rate limited" } };

export const openapi = {
  openapi: "3.0.3",
  info: { title: "Career preparation platform API", version: "1.0.0", description: "REST API for careers, resources, progress, portfolio, industry insights and AI features. Auth uses an httpOnly JWT cookie set by /api/auth/login." },
  components: {
    securitySchemes: { cookieAuth: { type: "apiKey", in: "cookie", name: "session" } },
    schemas: {
      PortfolioItem: { type: "object", required: ["kind", "title"], properties: { kind: { type: "string", enum: ["project", "certificate", "achievement", "experience"] }, title: { type: "string" }, description: { type: "string" }, url: { type: "string", nullable: true }, skills: { type: "array", items: { type: "string" } }, achievedOn: { type: "string", format: "date", nullable: true } } },
    },
  },
  paths: {
    "/api/health": { get: { tags: ["System"], summary: "Health check (DB + AI mode)", responses: ok } },
    "/api/auth/signup": { post: { tags: ["Auth"], summary: "Create a student account", requestBody: json({ type: "object", required: ["name", "email", "password", "ageGroup", "agree"], properties: { name: { type: "string" }, email: { type: "string" }, password: { type: "string", minLength: 8 }, ageGroup: { type: "string", enum: ["15-17", "18-20", "21-23", "other"] }, agree: { type: "boolean" } } }), responses: { "201": { description: "Created, session cookie set" }, "409": { description: "Email exists" } } } },
    "/api/auth/login": { post: { tags: ["Auth"], summary: "Log in", requestBody: json({ type: "object", properties: { email: { type: "string" }, password: { type: "string" } } }), responses: { ...ok, "401": { description: "Wrong credentials" } } } },
    "/api/auth/logout": { post: { tags: ["Auth"], summary: "Log out", responses: ok } },
    "/api/auth/me": { get: { tags: ["Auth"], summary: "Current user", security: auth, responses: { ...ok, ...err } } },
    "/api/profile": { patch: { tags: ["Profile"], summary: "Update career goal, skills, bio, age group, portfolio visibility", security: auth, requestBody: json({ type: "object", properties: { careerSlug: { type: "string", nullable: true }, skills: { type: "array", items: { type: "string" } }, bio: { type: "string" }, ageGroup: { type: "string" }, portfolioPublic: { type: "boolean" } } }), responses: { ...ok, ...err } } },
    "/api/careers": { get: { tags: ["Careers"], summary: "List career paths", responses: ok } },
    "/api/careers/{slug}": { get: { tags: ["Careers"], summary: "Career detail with roadmap and resources", parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }], responses: { ...ok, ...err } } },
    "/api/resources": {
      get: { tags: ["Resources"], summary: "List/filter resources; q= triggers semantic vector search", parameters: ["q", "career", "type", "level", "free"].map((n) => ({ name: n, in: "query", schema: { type: "string" } })), responses: ok },
      post: { tags: ["Resources"], summary: "Suggest a resource (students → pending, admins → approved)", security: auth, requestBody: json({ type: "object", required: ["title", "url", "type"], properties: { title: { type: "string" }, url: { type: "string" }, type: { type: "string" }, provider: { type: "string" }, level: { type: "string" }, isFree: { type: "boolean" }, description: { type: "string" }, careerSlug: { type: "string" } } }), responses: { "201": { description: "Created" }, ...err } },
    },
    "/api/resources/{id}": {
      patch: { tags: ["Resources"], summary: "Approve/edit (admin)", security: auth, parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { ...ok, ...err } },
      delete: { tags: ["Resources"], summary: "Delete (admin)", security: auth, parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { ...ok, ...err } },
    },
    "/api/resources/{id}/save": { put: { tags: ["Resources"], summary: "Save / complete / unsave a resource", security: auth, parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], requestBody: json({ type: "object", properties: { status: { type: "string", enum: ["saved", "completed"], nullable: true } } }), responses: { ...ok, ...err } } },
    "/api/progress": {
      get: { tags: ["Progress"], summary: "My roadmap progress and saved resources", security: auth, responses: { ...ok, ...err } },
      put: { tags: ["Progress"], summary: "Set a roadmap step's status", security: auth, requestBody: json({ type: "object", properties: { stepId: { type: "integer" }, status: { type: "string", enum: ["in_progress", "done"], nullable: true } } }), responses: { ...ok, ...err } },
    },
    "/api/portfolio": {
      get: { tags: ["Portfolio"], summary: "My portfolio items", security: auth, responses: { ...ok, ...err } },
      post: { tags: ["Portfolio"], summary: "Add an item", security: auth, requestBody: json({ $ref: "#/components/schemas/PortfolioItem" }), responses: { "201": { description: "Created" }, ...err } },
    },
    "/api/portfolio/{id}": {
      patch: { tags: ["Portfolio"], summary: "Edit my item", security: auth, parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], requestBody: json({ $ref: "#/components/schemas/PortfolioItem" }), responses: { ...ok, ...err } },
      delete: { tags: ["Portfolio"], summary: "Delete my item", security: auth, parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { ...ok, ...err } },
    },
    "/api/insights/{slug}": { get: { tags: ["Industry tracker"], summary: "Skill demand for a career from analysed job postings", parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }], responses: { ...ok, ...err } } },
    "/api/advisor": { post: { tags: ["AI"], summary: "RAG career advisor (embeds query → vector search → grounded LLM answer with citations)", security: auth, requestBody: json({ type: "object", required: ["message"], properties: { message: { type: "string" }, history: { type: "array", items: { type: "object", properties: { role: { type: "string" }, text: { type: "string" } } } } } }), responses: { ...ok, ...err } } },
    "/api/agent/skill-gap": { post: { tags: ["AI"], summary: "Run the tool-calling skill-gap agent for the current student", security: auth, responses: { ...ok, ...err } } },
    "/api/admin/stats": { get: { tags: ["Admin"], summary: "Counts, pipeline runs, AI configuration", security: auth, responses: { ...ok, ...err } } },
    "/api/admin/pipeline": { post: { tags: ["Admin"], summary: "Run the industry tracker pipeline", security: auth, requestBody: json({ type: "object", properties: { fetch: { type: "boolean" }, maxProcess: { type: "integer" } } }), responses: { ...ok, ...err } } },
    "/api/admin/reindex": { post: { tags: ["Admin"], summary: "Rebuild the RAG knowledge base and embeddings", security: auth, responses: { ...ok, ...err } } },
    "/api/admin/traces": { get: { tags: ["Admin"], summary: "Recent AI traces with every step", security: auth, parameters: [{ name: "kind", in: "query", schema: { type: "string", enum: ["chat", "agent", "pipeline"] } }], responses: { ...ok, ...err } } },
    "/api/cron/pipeline": { get: { tags: ["System"], summary: "Weekly scheduled pipeline (Bearer CRON_SECRET)", responses: { ...ok, "401": { description: "Bad secret" } } } },
  },
};
