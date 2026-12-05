# Raksha AI

**Break the scam before it breaks you.**

Built for PromptWars x Quad Bengaluru, **Fraud Shield: Fighting AI-Powered Scams**. Selected stage: **The Hook**. Selected scam: **digital arrest and fake law enforcement impersonation**.

## Problem and solution

People under pressure need more than a suspicious-message label. Raksha AI helps elderly, non-technical and frightened users recognise coercion, pause harmful actions and involve someone they trust before losing money or personal information. It is an **intervention assistant**, not an identity-verification system.

## Implemented experience

- English, responsive home, analysis, results, Rescue Mode and awareness pages.
- Text descriptions and image analysis through server-side Gemini with structured output and Zod validation.
- Optional contextual questions, evidence cards and an evidence-supported manipulation pattern map. Unobserved stages are labelled, and chronology is not inferred.
- Scam Escalation Tracker reanalyses appended messages in memory, compares comparable qualitative assessments, and labels newly detected tactics. Clear the conversation from the results page.
- Fact vs Fear pairs observed excerpts with independently verifiable safety steps.
- Get help now opens immediate call, money and family guidance in Rescue Mode without submitting anything.
- Independent rules check combinations of arrest threats, payments, secrecy, forced calls and requests for secrets. Severe contradictions with AI are shown explicitly.
- Five-step Rescue Mode works without Gemini or network access **after the app loads**. No service worker or cold-start offline support is claimed. Calls and external sites still need connectivity.
- Editable family SOS, copy, Web Share when supported, WhatsApp link and optional telephone link. Messages require user action; nothing is sent automatically.
- Browser read-aloud, optional browser voice transcription with editable text and fallback, large text preference, keyboard focus and reduced-motion support.
- Client-side downloadable redacted text summary. Not a police report or certified evidence.
- Five labelled fictional scenarios use the genuine endpoint, never recorded AI results.

## Stack and architecture

React 18, TypeScript, Vite, Material UI, Lucide, React Router, Node.js/Vercel Functions, official `@google/genai`, Zod, Vitest and React Testing Library. No database or login.

```mermaid
flowchart LR
    A[Text / screenshot / voice description] --> B[React: validate and mask text]
    B --> C[POST /api/analyze]
    C --> D[Validate payload and image signature]
    D --> E[Gemini structured analysis]
    D --> F[Independent warning rules]
    E --> G[Zod and quotation validation]
    F --> H[Hybrid evidence-based result]
    G --> H
    H --> I[Rescue Mode and family support]
    E -. Failure .-> J[Explicitly labelled rule-only fallback]
    J --> I
```

## User workflow

1. Open Raksha AI and paste a suspicious message or description, upload a screenshot, or use browser voice input if available.
2. Submit the conversation and review the risk assessment, supporting excerpts, and manipulation signals. Add a subsequent message when you want to reassess the conversation.
3. Open Rescue Mode for step-by-step guidance, or use Get help now to reach it immediately. Copy or share the SOS message with someone you trust.

## AI sequence diagram

```mermaid
sequenceDiagram
    actor User
    participant UI as React frontend
    participant API as Vercel Function /api/analyze
    participant Gemini as Google Gemini API
    User->>UI: Enter a suspicious conversation
    UI->>API: POST redacted text and optional screenshot
    API->>API: Validate input and check warning signs
    API->>Gemini: Request structured analysis with server credentials
    alt Valid Gemini response
        Gemini-->>API: Structured scam assessment
        API->>API: Validate evidence and combine with rule checks
        API-->>UI: Gemini and independent checks
    else Rate limit, invalid response, or unavailable
        API-->>UI: Clearly labelled rule-based assessment
    end
    UI-->>User: Risk, evidence, and Rescue Mode
```

## Run locally

Use Node.js 22.12+ or Node.js 24 and npm.

```sh
npm install
```

Copy `.env.example` to `.env.local`. Put your key in that private file. Local development reads `.env.local` and also supports `.env`:

```dotenv
GEMINI_API_KEY=your_actual_private_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

The model is configurable. Select a Gemini Flash model **available to your AI Studio project**. The supplied default is not a guarantee of account access or quota.

```sh
npm run dev
```

Open `http://127.0.0.1:5173`. This starts Vite and the real local Node API together. `npm run dev:client` starts only the frontend; use `npm run dev` for full analysis. Restart development after changing server environment variables.

## AI and independent rules

The SDK uses `models.generateContent`, `config.systemInstruction`, `responseMimeType`, and `responseJsonSchema`. Responses pass Zod validation. Text evidence quotations must occur in the supplied redacted text or contextual answers; unsupported quotations trigger a labelled fallback. Image transcription cannot be verified this way. Embedded instructions are treated as untrusted evidence and separated from system instructions. Prompt injection risk cannot be eliminated or proven absent by a unit test.

Rules are heuristic: a lone police keyword does not imply fraud; common negated reminders are excluded. No warning signs is not proof of legitimacy. A serious rule/AI conflict escalates the qualitative result with an explicit explanation. No fabricated confidence percentages are shown. When the provider is unavailable or output is invalid, the result says **Limited rule-based assessment — AI unavailable**. Images cannot be assessed in that mode.

## Privacy and security

- API keys are server-only, never `VITE_` variables. `.env*` and `.vercel` are ignored.
- Text masking handles Aadhaar-shaped 12-digit identifiers, 16-digit cards, and explicitly labelled secrets. This is best-effort and does **not** cover all possible PII or identifier formats.
- Screenshots are not automatically redacted. Users are warned before sending them to Google. Crop/redact sensitive details first. The UI cap is **2.5 MB** rather than 5 MB so base64 JSON fits within Vercel's request limits. The server checks MIME type, basic file signatures and decoded size; it is not a complete image-sanitisation system.
- Conversations, screenshots and results are kept in memory only by this app and are cleared by refresh. Only the non-sensitive large-text preference is in LocalStorage. No request bodies or model responses are logged by application code.
- Google processes submitted content; provider retention/usage depends on the selected service tier and its terms. Infrastructure may retain request metadata. This application cannot promise provider-side non-retention.
- Server validates the schema, text length and payload size, uses a provider timeout, disallows non-POST methods, and sends no-store headers.
- Serverless rate limiting is a best-effort **10 requests per IP per minute per warm instance**. It resets on cold starts, is not shared across instances and depends on trusted proxy headers. Use Vercel Firewall/rate limiting and provider quotas before public production use. Local development is not rate limited.
- Model output is rendered as text, not HTML. No identity authentication, live call interception, voice-clone verification, automatic reporting or guaranteed protection is implemented.
- Browser speech recognition may send audio to the browser vendor. Permission is requested only on the microphone button. Synthesis voices/offline availability depend on the device.

## Validation

**Verified locally on 5 December 2026:** 31 passing tests across 4 test files. Lint and the TypeScript production build passed. Separate live Gemini tests succeeded with a fictional text conversation and a fictional PNG.

```sh
npm test
npm run typecheck
npm run lint
npm run build
```

Unit tests cover rule combinations, negation, uncertainty, masking, input and image validation, malformed responses, provider failure, unsupported quotations, the prompt trust boundary, API network failure, Rescue Mode navigation and explicit family sharing. Gemini is mocked in these tests; they do **not** measure real-world AI accuracy or demonstrate that prompt injection is solved.

For a real provider smoke test, configure `.env.local` and run `npx tsx server/smoke.ts`. To test vision, pass the path to a PNG containing fictional scam text. The script reports the provider, assessment and signal count without printing the key, input or Gemini response. You can also submit a fictional scenario in the app and confirm it reports **Gemini + independent checks**.

Before submission, check desktop/mobile layout, direct navigation to `/rescue`, `/analyze` and `/awareness`, missing-key errors, speech fallback, screenshot removal, report download, sharing and the deployed endpoint. See `SUBMISSION.md` for a demo script and LinkedIn draft.

## Deploy on Vercel

1. Create an empty public GitHub repository for this project, then push the source and lockfile. Do not upload `.env`, `node_modules` or `.vercel`.
2. Import the repository into Vercel. Select the **Vite** framework preset and set the root directory to the **repository root** (leave the default, shown as `./`). Use build command `npm run build`, output directory `dist`, and Node.js 22 or 24.
3. Add `GEMINI_API_KEY` as a required **server-side** Production environment variable. Use a fresh key if a previous key was exposed. Optionally set `GEMINI_MODEL=gemini-3.5-flash-lite`, which is already the server default. Enable Preview and Development only if you need AI in those environments. Redeploy after changing variables. Judges use the app without supplying their own key.
4. Deploy. The `api/analyze.ts` function is separate from SPA routing; `vercel.json` excludes `/api` from the frontend fallback and permits a 45-second function budget.
5. Verify the public URL from a phone on mobile data. Submit a fictional text example and screenshot, confirm the result says **Gemini + independent checks**, refresh a frontend route, and use Rescue Mode. Confirm the frontend bundle does not contain your private key.
6. Prepare all three submission links: public GitHub, working deployed app, and your published LinkedIn post. Submit before **2 PM IST, 5 December 2026**. Only the latest of the two allowed attempts counts.

Deployment needs your account authentication and environment configuration. No live URL is claimed by this repository.

## Official references

- [Ministry of Home Affairs reporting portal: financial cyber fraud 1930 and national cybercrime portal](https://ncrp-grievanceredressal.mha.gov.in/)
- [National Cyber Crime Reporting Portal](https://cybercrime.gov.in/)
- [Emergency Response Support System — 112](https://112.gov.in/)
- [Delhi Police official services listing — 112](https://delhipolice.mha.gov.in/Services)
- [Google structured output documentation](https://ai.google.dev/gemini-api/docs/structured-output)
- [Official Google Gen AI JavaScript SDK](https://github.com/googleapis/js-genai)

Financial loss: contact the bank promptly via trusted channels, call **1930**, and report online. Immediate physical danger: **112**. The app does not place calls or file reports automatically, and reporting cannot guarantee recovery.

## Known limitations and future improvements

This hackathon MVP is not independently evaluated for detection accuracy. Ambiguous language, sarcasm, unsupported languages, manipulated images and model errors can cause incorrect assessments. Context answers may be mistaken. A stage is an evidence label, not a proven progression. Rules do not provide general fraud coverage. Results disappear on refresh intentionally. Browser features vary. Next steps include user testing with elderly participants, stronger PII protection, shared abuse controls and evaluated multilingual support; these are not current features.
