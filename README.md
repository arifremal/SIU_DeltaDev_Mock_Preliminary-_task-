# QueueStorm Ticket Sorter (Next.js)

A small HTTPS web service for the **SUST CSE Carnival 2026 – Codex Community Hackathon (Mock Preliminary)**.
It reads one CRM ticket and returns a structured classification: case type, severity,
the team that should handle it, a two-second agent summary, and a human-review flag
for phishing/critical cases.

Built with **Next.js 16 / React 19** App Router route handlers, designed to deploy to
**Vercel** in one click. The classifier is **rules-based and deterministic** — no LLM,
no GPU, no external API calls, no secrets. Same input always gives the same output, and
responses return in milliseconds (great for serverless — nothing is written to disk).

---

## Endpoints

| Method | Path           | Purpose                                            |
| ------ | -------------- | -------------------------------------------------- |
| GET    | `/health`      | Service health check                               |
| POST   | `/sort-ticket` | Classify one CRM ticket and return structured JSON |

### Request — `POST /sort-ticket`

```json
{
  "ticket_id": "T-001",
  "channel": "app",
  "locale": "en",
  "message": "I sent 5000 taka to a wrong number this morning, please help me get it back"
}
```

`ticket_id` and `message` are required strings. `channel` and `locale` are optional.
A missing/invalid body returns HTTP `400`.

### Response

```json
{
  "ticket_id": "T-001",
  "case_type": "wrong_transfer",
  "severity": "high",
  "department": "dispute_resolution",
  "agent_summary": "Customer reports sending 5000 BDT to the wrong recipient and is requesting recovery.",
  "human_review_required": false,
  "confidence": 0.9
}
```

---

## How the classification works

All logic lives in `lib/classifier.js`.

1. **Case type** — priority-ordered keyword matching (English + Bengali +
   transliterations, so `bn` and `mixed` locales work):
   - **Phishing first** (safety priority): explicit scam words, OR a sensitive term
     (OTP/PIN/password/CVV/card) paired with a contact/request signal (called, SMS,
     asked, link, stranger…). "I forgot my password" alone is *not* phishing.
   - Then `wrong_transfer`, `payment_failed`, `refund_request`, else `other`.
2. **Severity** — phishing → `critical`; wrong transfer / failed payment → `high`;
   refunds and general issues → `low`. Explicit urgency words bump one level.
3. **Department** — routed from case type (`fraud_risk`, `payments_ops`,
   `dispute_resolution`, `customer_support`). Low-severity refunds → support;
   escalated refunds → disputes.
4. **agent_summary** — neutral templates per case type plus the detected amount. A
   safety net (`enforceSafety`) guarantees the summary **never** asks the customer to
   share PIN/OTP/password/card, per the grader's safety rule.
5. **human_review_required** — `true` for any critical or phishing case.
6. **confidence** — scaled by keyword-match strength (0.5 for `other`, up to 0.95).

---

## Run locally

Requires Node 18.18+ (Node 20 or 22 recommended).

```bash
npm install
npm run dev        # http://localhost:3000
```

Test it:

```bash
curl http://localhost:3000/health

curl -X POST http://localhost:3000/sort-ticket \
  -H "Content-Type: application/json" \
  -d '{"ticket_id":"T-001","message":"I sent 5000 taka to a wrong number, get it back"}'
```

Production mode locally:

```bash
npm run build
npm start
```

## Run the tests

```bash
npm test
```

Covers all five public sample cases, the `ticket_id` echo, the confidence range, and
the safety rule (8 tests, no extra dependencies — uses Node's built-in test runner).

---

## Deploy to Vercel (recommended)

Vercel auto-detects Next.js, so there is no config to write.

1. Push this repo to a **public** GitHub repository.
2. Go to <https://vercel.com/new>, import the repo, and click **Deploy**.
   (Or from the CLI: `npm i -g vercel && vercel --prod`.)
3. Your base URL is `https://<project-name>.vercel.app`.
4. Verify:
   ```bash
   curl https://<project-name>.vercel.app/health
   ```

> **Why Vercel here:** route handlers run as serverless functions with fast cold
> starts (well within the 10 s `/health` limit), and the service writes nothing to
> disk — so the read-only serverless filesystem is a non-issue.

### Other platforms (Render / Railway / Fly / EC2)

This is a standard Next.js Node app, so any Node host works:
- **Build command:** `npm run build`
- **Start command:** `npm start`
- **Health check path:** `/health`

On Render's free tier, note the service sleeps after ~15 min idle and the cold start
can exceed the 10 s `/health` window — hit `/health` once to wake it before submitting.

---

## Submission form answers

| Field             | Value                                                  |
| ----------------- | ------------------------------------------------------ |
| Team name         | *(your registered team name)*                          |
| GitHub repo URL   | *(your public repo URL)*                               |
| Live API base URL | `https://<project-name>.vercel.app`                    |
| Deployment        | Vercel (Next.js)                                       |
| LLM used          | **No** — rules-based deterministic classifier          |
| Known issues      | None on Vercel. (On Render free tier, first `/health` after idle may be slow — wake it before submitting.) |

---

## Project layout

```
queuestorm-next/
├── app/
│   ├── layout.js
│   ├── page.js                  # friendly root page
│   ├── health/route.js          # GET  /health
│   └── sort-ticket/route.js     # POST /sort-ticket
├── lib/
│   └── classifier.js            # rules engine (all logic)
├── tests/
│   └── classifier.test.js
├── package.json
├── next.config.mjs
├── jsconfig.json
└── .gitignore
```
