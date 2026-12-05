# Raksha AI

**Break the scam before it breaks you.**

Built for PromptWars x Quad Bengaluru, **Fraud Shield: Fighting AI-Powered Scams**. Selected stage: **The Hook**. Selected scam: **digital arrest and fake law enforcement impersonation**.

## Problem and solution

People under pressure need more than a suspicious-message label. Raksha AI helps elderly, non-technical and frightened users recognise coercion, pause harmful actions and involve someone they trust before losing money or personal information. It is an **intervention assistant**, not an identity-verification system.

## How Raksha AI works

```mermaid
flowchart TD
    A["1. Receive a suspicious call or message"] --> B["2. Paste the conversation, upload a screenshot, or describe what happened"]
    B --> C["3. Submit for Gemini analysis and independent rule checks"]
    C --> D["4. Review the risk assessment, evidence, and manipulation signals"]
    D --> E["5. Open Rescue Mode for guided safety steps"]
    E --> F["6. Use Family Shield to contact someone you trust"]
    D --> G["Add a follow-up message and reassess"]
    G --> C
    A -. "Need help immediately?" .-> E
```

The results page explains which parts of the conversation raised concern and what you can do next. If you are still on the call, **Get help now** takes you straight to Rescue Mode without submitting anything.

## Main features

### 🔍 AI scam analysis

Raksha AI sends text or a screenshot, plus any optional answers, to its analysis endpoint. Gemini looks for contextual evidence while independent checks look for known patterns such as arrest threats and demands for payment. If Gemini is unavailable, the results clearly label the limited rule-based assessment. This fallback can assess text and answers.

### 🚩 Manipulation Timeline and Escalation Tracker

The results show where available evidence supports tactics such as impersonating an official, creating urgency, isolating the user, or demanding money. The display marks unestablished stages and makes no claim about their chronology. Add a follow-up message to reassess the conversation, compare comparable qualitative risk levels, and see newly detected signals. The conversation stays in memory and can be cleared.

### 🛡️ Rescue Mode

Get five guided steps to stop engaging, protect money and personal data, contact someone you trust, verify the claim independently, and preserve evidence or report the incident. Rescue Mode needs no Gemini call and works offline after the app has loaded. Calls and external links still require connectivity.

### Emergency Action Center

At the top of Rescue Mode, find financial protection steps, a link to Family Shield, and direct access to India’s 1930 financial cyber fraud helpline, national reporting portal and 112 emergency assistance.

### Scam Safety Challenge

Practise with three fictional digital arrest scenarios. Choose a safety decision, get immediate feedback, and review your score. The challenge runs in the browser without Gemini and can be restarted.

### 🤝 Family Shield

Review and edit a prepared SOS message. Copy it, use your device’s share menu where supported, or open WhatsApp. An optional telephone link lets you call a trusted person. You choose when and how to share.

### ⚖️ Fact vs Fear

Compare a threatening excerpt with a practical verification step. If a caller demands a transfer, for example, pause the payment and contact your bank through its official app or independently sourced number.

### 🔊 Voice assistance and accessibility

Read safety guidance aloud with browser speech synthesis. On supported browsers, describe what happened using speech recognition and edit the transcript before submitting. The interface also offers larger text, visible keyboard focus, and reduced-motion support.

### 📄 Incident summary

Download a redacted text summary with warning signs and suggested actions. The app creates the file in your browser for personal reference.

The English interface includes an awareness page and five labelled fictional examples that use the same analysis endpoint as a regular submission.

## Stack and architecture

```mermaid
flowchart TD
    UI["Frontend · React, TypeScript, Vite, Material UI<br/>Collect input and mask supported text identifiers"]
    API["Backend · Node.js Vercel Function<br/>POST /api/analyze · Validate payload and image signature"]
    MODEL["Gemini API<br/>Context and structured evidence"]
    RULES["Independent rules<br/>Known manipulation signals"]
    RESULT["Structured risk assessment<br/>Zod validation and evidence checks"]
    FALLBACK["Labelled limited assessment<br/>Rule findings for text and optional answers"]
    VIEWS["Results · Rescue Mode · Family Shield"]
    UI --> API
    API --> MODEL
    API --> RULES
    MODEL --> RESULT
    RULES --> RESULT
    MODEL -. "Unavailable or invalid output" .-> FALLBACK
    RULES --> FALLBACK
    RESULT --> VIEWS
    FALLBACK --> VIEWS
```

The browser uses the same-origin API endpoint. The server reads the Gemini key from its environment. The app requires no account or database.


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
        API->>API: Validate evidence and use vetted immediate actions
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

The SDK uses `models.generateContent`, `config.systemInstruction`, `responseMimeType`, and `responseJsonSchema`. Responses pass Zod validation. Text evidence quotations must occur in the supplied redacted text or contextual answers; unsupported quotations trigger a labelled fallback. Image transcription cannot be verified this way. Embedded instructions are treated as untrusted evidence and separated from system instructions. Prompt injection risk cannot be eliminated or proven absent by a unit test. Immediate protective actions use app-owned guidance. Gemini supplies the assessment and supporting evidence, and returned text is masked on a best-effort basis.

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

**Verified locally on 5 December 2026:** 34 passing tests across 5 test files. Lint and the TypeScript production build passed. The test suite covers challenge feedback and scoring and verifies Emergency Action Center links without an analysis. Manual browser checks verified live Gemini text, follow-up and screenshot analysis, the incident download, Rescue Mode, SOS copy, and the mobile challenge.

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
