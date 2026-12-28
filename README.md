# Weekbook · WINAI Social Manager

Plan a week of short videos and posts in English or Albanian. Enter a brand, topic, audience and goal. The editor gives you a format, opening line, shot direction and caption for each day. Change a draft, copy a caption or export the week as JSON. Nothing posts to social media.

![Desktop week editor with a sample coffee brand](docs/week.png)

[See the Albanian phone layout](docs/mobile.png)

## Try it locally

Use Node.js 24 and npm on a computer with writable local storage.

```sh
npm ci
npm run invite
npm run build
npm start -- -H 127.0.0.1
```

Open http://127.0.0.1:3000 and paste the code from the invitation command. For development use `npm run dev -- -H 127.0.0.1` instead of the last two commands.

1. Choose **Plan a week**. Try a coffee shop and an audience of students. Pick English or Shqip. The header switch changes the interface, while the form controls the language of new posts. Your own text stays as typed.
2. Generate a week. The default generator fills seven hand-written templates. The strategy uses the goal and the audience. The templates repeat on subsequent runs.
3. Change Wednesday’s opening, then save and refresh. Each invitation has one saved week. Generating replaces unsaved edits. Saving overwrites the previous week. Export before switching projects.
4. To leave a note for the operator, use Feedback. This app never sends email.

## Optional model

Copy `.env.example` to `.env.local`. Supply a trusted Chat Completions compatible endpoint including the full path, a model name and an optional server key. Restart and choose AI in the generator. Localhost HTTP and remote HTTPS are supported. The provider must support JSON object responses. The brief is sent to that provider and usage may cost money. The app permits five attempts per invitation per UTC day. A failed request keeps the previous draft.

## How it works

- The browser renders the Next.js editor and can generate offline templates without calling a model. A local server is still required.
- A server action checks the random invitation against a local file. The HTTP-only cookie lasts eight hours. Codes remain reusable until the operator deletes the matching invite file. Every save, feedback write and AI call checks access again.
- Zod checks the profile and week structure at the boundaries. Drafts use an atomic file rename. Two tabs saving the same invitation use last-write-wins.
- The optional adapter in `lib/provider.ts` has tests with simulated responses. No live provider was used for these checks. The server checks structure, not the truth of generated text.

## Private pilot limits

Use synthetic data. This is a single-machine prototype. Keep the ignored `.data` directory private. It contains invitations, unencrypted drafts, quota markers and a shared operator-only feedback log. Deleting an invitation revokes access but does not erase saved files. To reset a disposable test installation, stop it and remove its test data directory. Do not expose the development server to the internet. A hosted pilot would need HTTPS, secure cookies, request limits, persistent storage and a data retention policy.

## Verification

```sh
npm test
npm run build
npx playwright install chromium --only-shell
npm run e2e
```

For an existing Chromium installation set CHROME_BIN to the executable path. Use a disposable checkout for the browser test. It creates synthetic data, writes feedback and refreshes the screenshots. It checks invalid invitations, two separate profiles, persistence, export, feedback, mobile width and revocation.

**Learning exercise.** Change the expected week length to six in the Zod schema and run the planner tests. Trace why both the offline output and a provider response must satisfy the same contract before restoring the schema.

This portfolio prototype was developed with Codex assistance. It uses Next.js, React, Zod, Lucide icons and the DM Sans font via Fontsource. The screenshots show the local app with fictional data.
