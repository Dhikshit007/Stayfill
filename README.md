# StayFill

[Open StayFill](https://stayfill.vercel.app) · [Explore a student listing](https://stayfill.vercel.app/?pg=demo)

A pilot for independent PG operators in India. The first screen is a resettable sample workspace. Use **Start free** to register your own property. On phones, open the menu first.

## Run a pilot

1. Register with a unique property ID and a strong password. Save both in your password manager. Only one owner session is active per property.
2. Add rooms, assign current residents and record move-out notices. A notice does not release a bed. Confirm checkout before reserving it again.
3. Add facilities under Property. Share the listing link. Public visitors see capacity and rent without resident names or enquiry details.
4. Open Enquiries and filter by Due. Schedule visits in IST, review replies, follow up with permission and confirm a vacant bed. A confirmed reservation counts toward occupancy immediately. Vacancy cost assumes a full month at listed rent and is an estimate.
5. Export private records from Property for backup. Secure exported files. Remove obsolete enquiries. Do not use real tenant information for testing.

## Development

Use Node 24 and npm. Run npm ci, npm test, npm run dev and npm run build. Run npm run smoke with CHROME pointing to a Chromium executable. Local development runs the API through Vite and stores records in .local/stayfill.db using SQLite. The smoke test creates a synthetic local property. Production uses Vercel functions and Supabase Postgres. Static hosting alone cannot serve the API.

## Hosting

On a fresh Supabase project, replace SERVER_KEY_SHA256 in schema.sql with the lowercase SHA-256 hex digest of a randomly generated 32-byte secret encoded as a 64-character hex string. Hash the string, not the original bytes. Run the SQL once. Add SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and WORKSPACE_KEY (the secret string) as server-only production variables. Never expose them through a VITE_ prefix. Deploy with the Vite preset and Node 24. The API performs session checks and uses guarded, versioned writes to one JSONB row per property. The RLS policy denies access without the private server header. A leaked server key requires prompt rotation.

## Integrations

- Quick answers run locally using a small text classifier trained on example phrases and a rent and availability filter. Pro drafts can use Vercel AI Gateway via project OIDC or AI_GATEWAY_API_KEY. Only property facts are included in the generation request. Keep public descriptions free of personal details. Review every draft. If unavailable, the local answer is labeled. The pilot allows 20 requests per property per IST day for 14 days.
- Billing uses Razorpay Payment Links. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Vercel, beginning with test credentials. Redeploy. From Billing open checkout, pay in test mode, return and select Verify payment. Confirm that the paid link ID, INR 999 amount and 30-day extension appear exactly once. The server fetches status directly from Razorpay. This is a prepaid owner plan, without auto-debit or tenant rent collection. No keys means no checkout. Review refunds manually. Complete merchant activation and test reconciliation before switching to live keys.
- WhatsApp follow-up opens an editable wa.me message for consenting prospects. An optional Meta webhook at /api/whatsapp handles signed inbound text and returns a local response with the listing link. Set WA_APP_SECRET, WA_VERIFY_TOKEN, WA_ACCESS_TOKEN, WA_GRAPH_VERSION (a supported version including v), APP_ORIGIN (HTTPS origin without trailing slash) and WA_PROPERTIES (JSON object mapping verified Meta phone number IDs to registered StayFill property IDs). Redeploy, subscribe to messages and test through a sandbox number. No scheduled outbound campaigns. Meta retries may produce duplicate replies.

## Before a paid rollout

This is a single-owner pilot. Add verified account recovery, distributed rate limits, anti-spam controls, monitoring, backup restoration drills, merchant support and refund policies, privacy and retention procedures, and webhook deduplication before a broad launch. Review hosting terms for commercial use. Move to normalized inventory and lead tables at higher volumes. The current limits are 500 beds, 1,500 enquiries per property and 100 public submissions per day including owner additions. No production secrets belong in Git.
