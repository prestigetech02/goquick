import { siteConfig } from "@/lib/site";

export type DocNavItem = {
  slug: string;
  title: string;
  group: string;
};

export type DocBlock =
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "code"; language?: string; code: string }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "endpoint"; method: string; path: string; note: string }
  | { type: "callout"; text: string };

export type DocSection = {
  slug: string;
  title: string;
  description: string;
  blocks: DocBlock[];
};

const apiBase = `${siteConfig.apiBaseUrl.replace(/\/$/, "")}/partner`;
const webApp = siteConfig.webAppUrl.replace(/\/$/, "");

export const DOC_NAV: DocNavItem[] = [
  { slug: "introduction", title: "Introduction", group: "Getting started" },
  { slug: "access", title: "Get access", group: "Getting started" },
  { slug: "authentication", title: "Authentication", group: "Getting started" },
  { slug: "quick-start", title: "Quick start", group: "Getting started" },
  { slug: "endpoints", title: "Endpoints", group: "API reference" },
  { slug: "job-object", title: "Job object", group: "API reference" },
  { slug: "webhooks", title: "Webhooks", group: "API reference" },
  { slug: "status-sync", title: "Status sync", group: "API reference" },
  { slug: "idempotency", title: "Idempotency", group: "API reference" },
  { slug: "errors", title: "Errors", group: "API reference" },
  { slug: "security", title: "Security", group: "Support" },
];

export const DOC_SECTIONS: DocSection[] = [
  {
    slug: "introduction",
    title: "Introduction",
    description:
      "Integrate GoQuick fulfillment into your platform with organization API keys, job CRUD, and signed webhooks.",
    blocks: [
      {
        type: "p",
        text: "Jobs are real GoQuick errands tagged to your organization. Ops may fulfill them as managed (assign from B2B Errands) or marketplace (open runner feed), per your org setting.",
      },
      {
        type: "table",
        headers: ["Capability", "Endpoint / mechanism"],
        rows: [
          ["Auth", "API key (gq_live_… or gq_test_…)"],
          ["Health", "GET /partner/ping"],
          ["Create job", "POST /partner/jobs"],
          ["Get / list jobs", "GET /partner/jobs/{id}, GET /partner/jobs"],
          ["Track job", "GET /partner/track/{tracking_id}"],
          ["Cancel job", "POST /partner/jobs/{id}/cancel"],
          ["Status updates", "Signed webhooks (primary) + GET job/track (reconcile)"],
        ],
      },
      {
        type: "callout",
        text: `Base URL: ${apiBase}`,
      },
      {
        type: "p",
        text: "GoQuick does not invent a second job product for partners. The same errand engine, wallet rules, and admin tools power Partner API jobs.",
      },
    ],
  },
  {
    slug: "access",
    title: "Get access",
    description: "Partner API is gated by GoQuick ops, then self-served by the business owner.",
    blocks: [
      {
        type: "ol",
        items: [
          "Register / own a GoQuick Business (active organization).",
          "Ask GoQuick ops to enable Partner API on your organization.",
          `In the requester web (${webApp}): Profile → Partner API. Create an API key (copy once), set webhook URL, and copy the signing secret (once).`,
          "Or have ops mint keys / configure webhook from Admin → Organizations Mgt.",
        ],
      },
      {
        type: "p",
        text: "Keys and webhooks appear on both sides (owner + admin). Owners cannot turn Partner API on themselves; that stays an admin gate.",
      },
      {
        type: "ul",
        items: [
          `Email ${siteConfig.contact.email} with company name, expected volume, and webhook endpoint`,
          "Share external_id, job id/code, and webhook event_id when debugging deliveries",
        ],
      },
    ],
  },
  {
    slug: "authentication",
    title: "Authentication",
    description: "Authenticate every Partner API request with an organization API key.",
    blocks: [
      {
        type: "code",
        language: "http",
        code: "Authorization: Bearer gq_live_xxxxxxxx",
      },
      {
        type: "p",
        text: "Optional alternate header: X-GoQuick-Key: gq_live_xxxxxxxx",
      },
      {
        type: "table",
        headers: ["Prefix", "Use"],
        rows: [
          ["gq_live_", "Production (live wallet + real fulfillment)"],
          [
            "gq_test_",
            "Sandbox: virtual wallet, paper escrow, never hits live float; jobs tagged is_sandbox",
          ],
        ],
      },
      {
        type: "table",
        headers: ["Host mode (PARTNER_API_MODE)", "Accepts"],
        rows: [
          ["live (production API)", "gq_live_ only"],
          ["sandbox (sandbox API)", "gq_test_ only"],
          ["dual (local/staging)", "both (test keys still isolated)"],
        ],
      },
      {
        type: "ul",
        items: [
          "Keys are shown once when minted; GoQuick stores only a hash",
          "Optional IP allowlist per key (exact IP or CIDR). Empty = any IP. Mismatch → 403 IP_NOT_ALLOWED",
          "Revoked or disabled keys → 401 UNAUTHORIZED",
          "Suspended org / Partner API off → 403",
        ],
      },
      {
        type: "table",
        headers: ["Scope", "Limit"],
        rows: [
          ["Per key", "60 requests / minute"],
          ["Create job", "20 / minute per key"],
          ["Burst", "Soft 429 with Retry-After"],
        ],
      },
    ],
  },
  {
    slug: "quick-start",
    title: "Quick start",
    description: "Ping, create, fetch, list, and cancel with your API key.",
    blocks: [
      {
        type: "p",
        text: "Ping the API to confirm your key works:",
      },
      {
        type: "code",
        language: "bash",
        code: `curl -sS "${apiBase}/ping" \\\n  -H "Authorization: Bearer $GOQUICK_API_KEY"`,
      },
      {
        type: "p",
        text: "external_id is required and must be unique per organization and sandbox lane (live vs test can reuse the same id). Replaying the same external_id with the same key environment returns the existing job (200) and does not create or charge again.",
      },
      {
        type: "code",
        language: "bash",
        code: `curl -sS -X POST "${apiBase}/jobs" \\\n  -H "Authorization: Bearer $GOQUICK_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "external_id": "order-99821",\n    "category": "pickup",\n    "title": "Branch to customer",\n    "budget_max": 4500,\n    "pickup": {\n      "address": "12 Marina, Lagos",\n      "latitude": 6.4541,\n      "longitude": 3.3947,\n      "contact_name": "Store desk",\n      "contact_phone": "08012345678"\n    },\n    "dropoff": {\n      "address": "Lekki Phase 1",\n      "latitude": 6.4474,\n      "longitude": 3.4721,\n      "contact_name": "Customer",\n      "contact_phone": "08087654321"\n    }\n  }'`,
      },
      {
        type: "callout",
        text: "Wallet: GoQuick checks that the business wallet can cover listed fee + service fee (same as web create). Escrow is held when a runner accepts, not at create.",
      },
      {
        type: "ul",
        items: [
          "Managed orgs: job stays off the open runner feed until ops assigns",
          "Marketplace orgs: eligible runners see the job normally",
        ],
      },
      {
        type: "p",
        text: "Fetch by GoQuick id or your external_id:",
      },
      {
        type: "code",
        language: "bash",
        code: `curl -sS "${apiBase}/jobs/18402" -H "Authorization: Bearer $GOQUICK_API_KEY"\ncurl -sS "${apiBase}/jobs?external_id=order-99821" -H "Authorization: Bearer $GOQUICK_API_KEY"`,
      },
      {
        type: "p",
        text: "List and cancel:",
      },
      {
        type: "code",
        language: "bash",
        code: `curl -sS "${apiBase}/jobs?status=searching&per_page=20" \\\n  -H "Authorization: Bearer $GOQUICK_API_KEY"\n\ncurl -sS -X POST "${apiBase}/jobs/18402/cancel" \\\n  -H "Authorization: Bearer $GOQUICK_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"reason":"Customer cancelled upstream"}'`,
      },
      {
        type: "p",
        text: "Cancel is allowed while status is roughly pre-start (searching … arrived), same rules as the requester app.",
      },
    ],
  },
  {
    slug: "endpoints",
    title: "Endpoints",
    description: "v1 Partner API resources under /partner.",
    blocks: [
      {
        type: "endpoint",
        method: "GET",
        path: "/partner/ping",
        note: "Validate key; returns organization, key metadata, api_mode, and sandbox flag",
      },
      {
        type: "endpoint",
        method: "POST",
        path: "/partner/jobs",
        note: "Create a job. external_id required. Replay returns existing job (200) or 201 when created.",
      },
      {
        type: "endpoint",
        method: "GET",
        path: "/partner/jobs/{id}",
        note: "Fetch a single job by numeric GoQuick id (must belong to your org)",
      },
      {
        type: "endpoint",
        method: "GET",
        path: "/partner/jobs?external_id={external_id}",
        note: "Lookup by your partner reference",
      },
      {
        type: "endpoint",
        method: "GET",
        path: "/partner/jobs",
        note: "List jobs. Query: status, page, per_page (max 50), created_from, created_to",
      },
      {
        type: "endpoint",
        method: "GET",
        path: "/partner/track/{tracking_id}",
        note: "Fetch current job state by GQTRK_… tracking id (org-scoped, API key required)",
      },
      {
        type: "endpoint",
        method: "POST",
        path: "/partner/jobs/{id}/cancel",
        note: "Cancel when still allowed. Optional body: { \"reason\": \"…\" }",
      },
      {
        type: "p",
        text: "Create body fields: external_id (required), category (required), title, description, type (instant|scheduled), organization_location_id, pickup/dropoff address + lat/lng + contact_name/phone, budget_max, estimated_stops, metadata.",
      },
      {
        type: "p",
        text: "Out of scope for v1: templates, bulk CSV, runner chat, wallet top-up via API, creating organizations, and admin-only status changes.",
      },
    ],
  },
  {
    slug: "job-object",
    title: "Job object",
    description: "Stable partner-facing job DTO returned by create/get/list and webhooks.",
    blocks: [
      {
        type: "p",
        text: "You receive a stable job DTO, not the full internal errand dump. Status strings match GoQuick errand statuses (searching, accepted, on_my_way, arrived, in_progress, completed, cancelled, …). After assign, runner includes name + phone for coordination. tracking_id and tracking_url are set when the job is created so you can share live tracking with your customer.",
      },
      {
        type: "code",
        language: "json",
        code: `{
  "id": 18402,
  "code": "GQ-…",
  "external_id": "order-99821",
  "status": "searching",
  "fulfillment_mode": "managed",
  "category": "pickup",
  "title": "Branch to customer delivery",
  "description": "Fragile: keep upright",
  "organization_id": 12,
  "organization_location_id": null,
  "pickup": {
    "address": "12 Marina, Lagos",
    "latitude": 6.4541,
    "longitude": 3.3947
  },
  "dropoff": {
    "address": "Lekki Phase 1",
    "latitude": 6.4474,
    "longitude": 3.4721
  },
  "amount": {
    "listed": 4500,
    "currency": "NGN",
    "payment": "pending",
    "escrow_amount": null
  },
  "runner": null,
  "timestamps": {
    "created_at": "2026-11-27T15:01:00+01:00",
    "accepted_at": null,
    "completed_at": null,
    "cancelled_at": null,
    "updated_at": "2026-11-27T15:01:00+01:00"
  },
  "tracking_url": null,
  "metadata": {
    "partner_ref": "any opaque blob"
  }
}`,
      },
    ],
  },
  {
    slug: "webhooks",
    title: "Webhooks",
    description: "Receive signed job events at your HTTPS endpoint.",
    blocks: [
      {
        type: "p",
        text: "Webhooks are the primary way you learn that a job moved forward. Configure your HTTPS URL and signing secret under Profile → Partner API, then handle the events below. For the full sync pattern (webhooks + polling), see Status sync.",
      },
      {
        type: "table",
        headers: ["Event", "When"],
        rows: [
          ["job.created", "Job posted"],
          ["job.assigned", "Runner assigned / accepted"],
          ["job.status_changed", "Any later status change (from_status / to_status)"],
          ["job.completed", "Completed (or delivered)"],
          ["job.cancelled", "Cancelled / failed cancel path"],
        ],
      },
      {
        type: "p",
        text: "You may receive both a specific event and job.status_changed. Deduplicate with event_id.",
      },
      {
        type: "code",
        language: "http",
        code: `Content-Type: application/json
X-GoQuick-Signature: t=1732719000,v1=<hex>
X-GoQuick-Event: job.assigned
X-GoQuick-Delivery: evt_…`,
      },
      {
        type: "ul",
        items: [
          "t = Unix timestamp (seconds)",
          'v1 = HMAC-SHA256(secret, "{t}.{raw_body}") as hex',
          "Reject if |now - t| > 5 minutes",
          "Respond with HTTP 2xx quickly; GoQuick retries failed deliveries (exponential backoff, up to ~8 attempts)",
          "Delivery history is visible in Profile → Partner API and in admin",
        ],
      },
      {
        type: "code",
        language: "json",
        code: `{
  "event_id": "evt_01JB…",
  "event": "job.assigned",
  "created_at": "2026-11-27T15:10:00+01:00",
  "organization_id": 12,
  "data": {
    "job": { "...": "same shape as GET job" },
    "from_status": "searching",
    "to_status": "accepted"
  }
}`,
      },
      {
        type: "p",
        text: "Verify signature (Node.js). Use the raw request body, not a re-serialized JSON object:",
      },
      {
        type: "code",
        language: "js",
        code: `const crypto = require("crypto");

function verifyGoQuickSignature(rawBody, signatureHeader, secret, maxSkewSec = 300) {
  const parts = Object.fromEntries(
    String(signatureHeader || "")
      .split(",")
      .map((p) => p.trim().split("="))
      .filter((kv) => kv.length === 2)
  );
  const t = parts.t;
  const v1 = parts.v1;
  if (!t || !v1) return false;
  const skew = Math.abs(Date.now() / 1000 - Number(t));
  if (skew > maxSkewSec) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(\`\${t}.\${rawBody}\`)
    .digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(v1));
  } catch {
    return false;
  }
}

// Express: use express.raw({ type: "application/json" }) for this route
app.post("/webhooks/goquick", (req, res) => {
  const raw = req.body.toString("utf8");
  if (!verifyGoQuickSignature(raw, req.get("X-GoQuick-Signature"), process.env.GOQUICK_WEBHOOK_SECRET)) {
    return res.status(401).send("invalid signature");
  }
  const event = JSON.parse(raw);
  // handle event.event / event.data.job
  res.status(200).json({ ok: true });
});`,
      },
      {
        type: "p",
        text: "Verify signature (PHP):",
      },
      {
        type: "code",
        language: "php",
        code: `function verifyGoQuickSignature(string $rawBody, ?string $header, string $secret, int $maxSkew = 300): bool
{
    $parts = [];
    foreach (explode(',', (string) $header) as $piece) {
        [$k, $v] = array_pad(explode('=', trim($piece), 2), 2, null);
        if ($k && $v !== null) {
            $parts[$k] = $v;
        }
    }
    if (empty($parts['t']) || empty($parts['v1'])) {
        return false;
    }
    if (abs(time() - (int) $parts['t']) > $maxSkew) {
        return false;
    }
    $expected = hash_hmac('sha256', $parts['t'].'.'.$rawBody, $secret);

    return hash_equals($expected, $parts['v1']);
}`,
      },
    ],
  },
  {
    slug: "status-sync",
    title: "Status sync",
    description:
      "Keep your order UI in sync with GoQuick: webhooks first, then poll when you need to reconcile.",
    blocks: [
      {
        type: "p",
        text: "GoQuick is the source of truth for fulfillment status. You do not call a special “trigger” endpoint to invent a status change. When a runner accepts, moves, completes, or a job is cancelled, GoQuick updates the job and notifies you.",
      },
      {
        type: "p",
        text: "Recommended pattern for your integration:",
      },
      {
        type: "ol",
        items: [
          "Primary: receive signed webhooks (job.assigned, job.status_changed, job.completed, job.cancelled) and update your order from data.job.status (and from_status / to_status).",
          "Reconcile: if a webhook may have been missed, or when a user opens an order detail screen, call GET /partner/jobs/{id}, GET /partner/jobs?external_id={your_id}, or GET /partner/track/{tracking_id}.",
          "Customer link: share tracking_id / tracking_url from the create response so buyers can open the public track page. That page is for your customer; do not treat it as your only system-of-record sync.",
        ],
      },
      {
        type: "table",
        headers: ["Channel", "Who uses it", "What you should do"],
        rows: [
          [
            "Webhooks → your HTTPS URL",
            "Your backend",
            "Verify X-GoQuick-Signature, upsert order status from the job payload, respond 2xx quickly",
          ],
          [
            "GET /partner/jobs/{id}",
            "Your backend",
            "Fetch current status by GoQuick job id",
          ],
          [
            "GET /partner/jobs?external_id=…",
            "Your backend",
            "Fetch by your own order / shipment reference",
          ],
          [
            "GET /partner/track/{tracking_id}",
            "Your backend",
            "Fetch by GQTRK_… when you store the tracking id",
          ],
          [
            "Public track page / GET /api/v1/track/{id}",
            "Your end customer",
            "Optional UX link only; limited payload, no API key",
          ],
        ],
      },
      {
        type: "callout",
        text: "Configure an active webhook URL and signing secret before going live. Without webhooks, poll GET job/track so your order screens stay accurate.",
      },
      {
        type: "p",
        text: "Typical customer-facing progress (you may map job.status into your own labels):",
      },
      {
        type: "table",
        headers: ["Your label (example)", "GoQuick status values"],
        rows: [
          ["Order received", "searching, pending"],
          ["Runner assigned", "accepted"],
          ["On the way", "on_my_way"],
          ["Picked up", "arrived, in_progress, waiting_for_buyer"],
          ["Delivered", "completed"],
          ["Cancelled / failed", "cancelled, cancelled_by_buyer, cancelled_by_runner, failed"],
        ],
      },
      {
        type: "ul",
        items: [
          "Deduplicate webhook deliveries with event_id",
          "Prefer webhook updates for live UX; use GET as a safety net, not as your only channel if volume is high",
          "Always verify webhook signatures; reject skewed timestamps",
          "Store external_id and tracking_id on create so both webhook and poll paths can find the same order",
        ],
      },
    ],
  },
  {
    slug: "idempotency",
    title: "Idempotency",
    description: "Avoid double creates and double charges when retries happen.",
    blocks: [
      {
        type: "ul",
        items: [
          "external_id is required on POST /partner/jobs",
          "Unique per organization and sandbox lane (live vs test)",
          "Replay create with the same external_id + same key environment → existing job, HTTP 200, no second charge",
          "Same external_id with a different material payload → 409 CONFLICT (no silent overwrite)",
        ],
      },
      {
        type: "callout",
        text: "Treat external_id as your idempotency key for every create. Prefer IP allowlists on live keys; keep sandbox keys on the sandbox host.",
      },
    ],
  },
  {
    slug: "errors",
    title: "Errors",
    description: "Stable error envelope and codes.",
    blocks: [
      {
        type: "code",
        language: "json",
        code: `{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_WALLET_BALANCE",
    "message": "Organization wallet balance is too low for this job.",
    "details": {}
  }
}`,
      },
      {
        type: "table",
        headers: ["Code", "HTTP", "Meaning"],
        rows: [
          ["UNAUTHORIZED", "401", "Missing/invalid/revoked key"],
          ["FORBIDDEN", "403", "Org suspended / API disabled"],
          ["ORG_NOT_ACTIVE", "403", "Pending/suspended"],
          ["IP_NOT_ALLOWED", "403", "Client IP not on key allowlist"],
          ["VALIDATION_ERROR", "422", "Bad body"],
          ["NOT_FOUND", "404", "Job not in this org"],
          ["CONFLICT", "409", "external_id payload mismatch"],
          ["INSUFFICIENT_WALLET_BALANCE", "422", "Cannot cover listed fee + service fee"],
          ["CANCEL_NOT_ALLOWED", "422", "Status forbids cancel"],
          ["RATE_LIMITED", "429", "Too many requests"],
          ["INTERNAL_ERROR", "500", "Unexpected"],
        ],
      },
    ],
  },
  {
    slug: "security",
    title: "Security",
    description: "Partner-side practices for keys, webhooks, and sandbox isolation.",
    blocks: [
      {
        type: "ul",
        items: [
          "Store API keys and webhook secrets in a secrets manager, never in mobile apps or public repos",
          "Rotate keys/secrets if leaked; revoke old keys in Profile → Partner API",
          "Verify webhook signatures and reject skewed timestamps",
          "Use HTTPS webhook URLs (local GoQuick envs may allow http://127.0.0.1 or http://localhost only)",
          "Treat external_id as your idempotency key for every create (scoped to live vs sandbox)",
          "Prefer IP allowlists on live keys; keep sandbox keys on the sandbox host",
        ],
      },
      {
        type: "callout",
        text: "Partner API = org-scoped keys + thin job CRUD + signed webhooks on the same errand engine. Managed vs marketplace stays an org setting.",
      },
    ],
  },
];

export function getDocSection(slug: string): DocSection | undefined {
  return DOC_SECTIONS.find((section) => section.slug === slug);
}

export function getDocSlugs(): string[] {
  return DOC_SECTIONS.map((section) => section.slug);
}

export function getAdjacentDocs(slug: string): {
  prev: DocNavItem | null;
  next: DocNavItem | null;
} {
  const index = DOC_NAV.findIndex((item) => item.slug === slug);
  if (index < 0) return { prev: null, next: null };
  return {
    prev: index > 0 ? DOC_NAV[index - 1] : null,
    next: index < DOC_NAV.length - 1 ? DOC_NAV[index + 1] : null,
  };
}
