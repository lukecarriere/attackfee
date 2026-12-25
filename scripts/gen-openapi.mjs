// OpenAPI 3.1 for the public Attackfee API. Generated at site build time from the
// public routes. servers.url is the validated ATTACKFEE_SITE_URL, never a hardcoded host.
// Wire names such as amount_msat belong here: this is a JSON wire file.

/** Routes the worker answers that stay off the public document. */
export const INTERNAL_ROUTES = [
  "/v1/demo/agent",
  "/attackfee/v1/attackfee.js",
  "/attackfee/v1/attackfee.worker.js",
];

const DESCRIPTION = "Write-side security for websites and APIs. Reads stay free. Each protected write needs a pass, earned with background work or paid per action over HTTP 402.";

const json = (schema, description) => ({
  description,
  content: { "application/json": { schema } },
});

const errorSchema = {
  type: "object",
  properties: { error: { type: "string" } },
  required: ["error"],
};

const paymentRequired = {
  type: "object",
  properties: {
    error: { type: "string", enum: ["payment_required"] },
    challenge_url: { type: "string" },
    offers: { type: "array", items: { type: "object" } },
  },
  required: ["error", "challenge_url", "offers"],
};

const passHeader = [{ AttackfeePass: [] }];

/**
 * @param {string | null} site Validated site root, or null when ATTACKFEE_SITE_URL is unset.
 */
export function buildOpenApi(site) {
  const doc = {
    openapi: "3.1.0",
    info: {
      title: "Attackfee API",
      version: "1.0.0",
      description: DESCRIPTION,
    },
    servers: site ? [{ url: site }] : [],
    paths: {
      "/v1/health": {
        get: {
          summary: "Issuer health",
          responses: {
            200: json({
              type: "object",
              properties: {
                ok: { type: "boolean" },
                v: { type: "string" },
                settlement: { type: "string" },
                edge: { type: "boolean" },
              },
            }, "The issuer is up. version is 1.0.0."),
          },
        },
      },
      "/v1/price": {
        get: {
          summary: "Current price for one action class",
          parameters: [
            { name: "action", in: "query", schema: { type: "string", enum: ["write", "search", "account", "admin"], default: "write" } },
            { name: "path", in: "query", schema: { type: "string" } },
          ],
          responses: {
            200: json({
              type: "object",
              properties: {
                action: { type: "string" },
                amount_msat: { type: ["integer", "null"] },
                usd: { type: ["string", "null"] },
                status: { type: "string" },
                basis: { type: "string" },
                reads_free: { type: "boolean" },
              },
            }, "The price that applies now, including the work alternative."),
            400: json(errorSchema, "bad_action: read is not a paid action."),
          },
        },
      },
      "/v1/challenge": {
        get: {
          summary: "Issue a work challenge, and payment offers when they are on",
          parameters: [
            { name: "action", in: "query", schema: { type: "string", enum: ["write", "search", "account", "admin"], default: "write" } },
            { name: "site", in: "query", schema: { type: "string" } },
            { name: "path", in: "query", schema: { type: "string" } },
            { name: "client", in: "query", schema: { type: "string", enum: ["agent", "widget"] } },
            { name: "offers", in: "query", schema: { type: "string" }, description: "Set to 0 to fetch the work challenge only." },
          ],
          responses: {
            200: json({
              type: "object",
              properties: {
                challenge: { type: "object" },
                offers: { type: "array", items: { type: "object" } },
              },
            }, "A work challenge, and offers when payment is on."),
            400: json(errorSchema, "bad_action or malformed."),
            429: json(errorSchema, "rate_limited. Wait for retry-after (60 s)."),
          },
        },
      },
      "/v1/redeem": {
        post: {
          summary: "Redeem a solved challenge, or a paid offer, for a pass",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    challenge_id: { type: "string" },
                    challenge: { type: "object" },
                    solution: { type: "object" },
                    offer_id: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            200: json({
              type: "object",
              properties: {
                pass: { type: "string" },
                exp: { type: "integer" },
                cls: { type: "string" },
                rail: { type: "string" },
              },
            }, "A pass. A work pass covers 20 writes for 15 minutes. A paid pass covers one write."),
            400: json(errorSchema, "malformed: the body needs challenge_id, challenge and solution."),
            401: json(errorSchema, "unknown_challenge or replay."),
          },
        },
      },
      "/v1/status": {
        get: {
          summary: "Check a pass without spending a use",
          security: passHeader,
          responses: {
            200: json({
              type: "object",
              properties: {
                ok: { type: "boolean" },
                exp: { type: "integer" },
                cls: { type: "string" },
                n: { type: "integer" },
              },
            }, "ok is false when no pass is presented. n is the uses left."),
          },
        },
      },
      "/v1/siteverify": {
        post: {
          summary: "Site owner check: spend one use of a pass",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    secret: { type: "string" },
                    response: { type: "string" },
                    action: { type: "string" },
                  },
                  required: ["secret", "response"],
                },
              },
            },
          },
          responses: {
            200: json({
              type: "object",
              properties: {
                success: { type: "boolean" },
                "error-codes": { type: "array", items: { type: "string" } },
              },
            }, "success, or error-codes including timeout-or-duplicate."),
          },
        },
      },
      "/.well-known/attackfee.json": {
        get: {
          summary: "Site manifest for agents",
          responses: {
            200: json({ type: "object" }, "How this site uses Attackfee. Free and unchecked."),
          },
        },
      },
      "/.well-known/agents.json": {
        get: {
          summary: "Pointer to the site manifest",
          responses: {
            200: json({
              type: "object",
              properties: { manifest: { type: "string" } },
            }, "A pointer to /.well-known/attackfee.json."),
          },
        },
      },
      "/demo/contact": {
        post: {
          summary: "Demo write, gated as write",
          parameters: [
            { name: "Attackfee-Client", in: "header", schema: { type: "string" }, description: "Set to agent for JSON 402 or 403 answers." },
          ],
          responses: {
            200: json({ type: "object", properties: { ok: { type: "boolean" } } }, "Accepted when a valid pass is presented."),
            303: { description: "Browser form accepted; redirect to /demo." },
            402: {
              description: "payment_required. Agent write with no pass. Body has challenge_url and offers.",
              headers: {
                "WWW-Authenticate": { schema: { type: "string" }, description: "Payment challenge for an invoice offer." },
                "X-Cashu": { schema: { type: "string" }, description: "Payment request for a token offer." },
              },
              content: { "application/json": { schema: paymentRequired } },
            },
            403: json(errorSchema, "attackfee_required. Browser or script write with no pass."),
          },
        },
      },
      "/demo/stats": {
        get: {
          summary: "Today's demo accepted and rejected counts",
          responses: {
            200: json({ type: "object" }, "Accepted and rejected counts for the current UTC day."),
            503: json(errorSchema, "store_unavailable."),
          },
        },
      },
      "/demo/stats/daily": {
        get: {
          summary: "Demo counts for the last N UTC days",
          parameters: [
            { name: "days", in: "query", schema: { type: "integer", minimum: 1, maximum: 30, default: 7 } },
          ],
          responses: {
            200: json({ type: "object" }, "Daily counts, including offers_402 and paid_writes."),
            400: json(errorSchema, "invalid_days."),
            503: json(errorSchema, "store_unavailable."),
          },
        },
      },
    },
    components: {
      securitySchemes: {
        AttackfeePass: {
          type: "apiKey",
          in: "header",
          name: "Authorization",
          description: "Authorization: Attackfee <pass>",
        },
      },
    },
  };
  return doc;
}

export function openApiJson(site) {
  return JSON.stringify(buildOpenApi(site), null, 2) + "\n";
}
