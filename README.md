# SameMark

**Same answer. Same mark?** Test a rubric with your markers before you mark the whole batch.

1. Each marker scores the same 2 or 3 sample answers alone, on their own phone.
2. SameMark shows which rubric line splits them most (plain, tested code: `lib/agree.mjs`).
3. AI drafts a clearer wording for that line. A person edits and approves it.
4. Everyone marks that line again, and the before and after numbers sit side by side.

AI never marks anyone's work. Marker names are not sent to it. Sessions are deleted after 14 days.

## Try it
Open `/demo` for invented sample data with no sign-up. `/new` starts a real session.

## Honest limits
- Round 2 uses the same answers, so memory can make agreement look better. Check on fresh answers.
- Agreement is not correctness: markers can agree and still be wrong.
- The plans on the home page are proposed. Demand and price are not yet tested.
- Rubric moderation is not new (for example Gradescope and Kritik have related features). SameMark focuses on a short test-and-fix loop before marking starts.

## Run
```
npm install
npm test
npm run dev
```
Environment: `GEMINI_API_KEY` (wording suggestions), `KV_REST_API_URL` and `KV_REST_API_TOKEN` (Upstash Redis, needed for live sessions on serverless hosts). Optional `GEMINI_MODEL`.

## Built with
Next.js, React, Three.js, qrcode, Fraunces and Figtree fonts, Google Gemini API, Upstash Redis. Code written with the help of Claude (Anthropic).
