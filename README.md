# CIN and LLPIN checker

**Live site: [cin-checker-sigma.vercel.app](https://cin-checker-sigma.vercel.app)**

Paste CINs and LLPINs, one per line, and see what each one means: whether it is correctly formed, exactly what is wrong if it is not, whether it belongs to a company or an LLP, and the listing status, state, year and company type it contains.

“Valid” means correctly formed. It does not mean the company exists or is active. Numbers are checked in the browser and are not uploaded.

This is a take-home project for FileSure. It is not an official FileSure page.

## Run it

You need Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run typecheck` | Checks the types in the app and unit tests |
| `npm run typecheck:e2e` | Checks the types in the browser tests |
| `npm test` | Runs the unit tests |
| `npm run build` | Builds the site into `dist/` |
| `npm run test:e2e` | Builds the site, then tests it in a browser at laptop and phone sizes |

Before the first browser test, run `npx playwright install chromium webkit`.

## Architecture

The site is static. There is no server, database, analytics or framework.

- `src/contract.ts` is the agreement between the logic and the page.
- `src/core/` holds the logic. It turns text into results and knows nothing about the page.
- `src/ui/` holds the page. It shows results and contains no validation rules.
- `index.html` holds all fixed content, so the page has meaning before, or without, JavaScript.

What happens when someone types:

1. `src/ui/index.ts` passes the text to `checkList`. Long text waits for a short pause in typing.
2. `src/ui/row.ts` draws the first 100 results. Rows that did not change are kept.
3. The counts are announced to screen readers once, after typing stops.

`src/ui/replace.ts` applies a suggestion to one number only. All text from the user is written with `textContent`, never as HTML.

## How the work was organised

The work was split between four separate AI sessions, each with one job. I wrote the briefs, passed findings between sessions and approved what went into `main`.

| Session | Job | Owns |
| --- | --- | --- |
| Lane A | Logic | The contract, the logic, unit tests and the format notes in `docs/` |
| Lane B | Page | Design, page, browser tests, continuous integration and hosting |
| Independent checker | Tries to break the live page | No code. It reports findings only |
| Research and documentation | Gathers background information and helps with documentation | No code |

1. **Agree on the contract.** `src/contract.ts` was committed first, so both lanes could work at the same time on their own branches.
2. **Build in parallel.** Lane B built the page against stand-in data in the same shape, and replaced it with the real logic at the merge.
3. **Check independently.** The checker tested the live page with difficult input and reported seven findings, F1 to F7.
4. **Fix and prove.** Each finding went to the lane that owns that part of the code. Each has its own commit, named after its ID, with tests. F1 to F5 went to Lane A, F6 and F7 to Lane B.

Each lane kept to its own files, with one exception: the F5 fix in Lane A also needed a small change to the page and a browser test.

## Design decisions

- **The number is the interface.** The empty page takes a real CIN apart and labels each part. Results use the same split to mark the exact part that is wrong.
- **Errors sit beside the number.** They use the space where the facts would be, so a wrong number never shows empty columns.
- **Columns on a laptop, sentences on a phone.** Columns can be scanned. On a phone the same facts read as one line, so more results fit on the screen.
- **Status is always a word.** Colour only supports it.
- **LLPs get an explanation.** An LLPIN does not contain a state, year or listing status, and the page says so.
- **Large lists load on request.** A “Show more” button keeps the footer and code list within reach, which endless scrolling would not.
- **Every replacement can be undone.** This covers the example, Clear and suggestions.
- **Colour and type.** Navy and purple relate to filesure.in. The purple is the darker `#864D94`, which has 6:1 contrast on white. Geist Mono is used for numbers because 0 and O look different in it. Both fonts are served from this site.

### Known limit

Chromium browsers take a few seconds to lay out 20,000 lines in any text box. The page does not respond during that time. Checking the lines is not the slow part, and typing afterwards is quick.

## Security

`vercel.json` sets a strict Content-Security-Policy. `connect-src 'self'` stops the page's scripts from making requests to any other site. A browser test also confirms that checking numbers makes no request at all. The tests serve the site with these same headers.

## Deployment

The site is hosted on Vercel from the `main` branch. `vercel.json` holds the build settings and headers. Files in `/assets/` have a fingerprint in their name and are cached for a year. Everything else is checked for changes on each visit.

1. Sign in to [vercel.com](https://vercel.com) with GitHub and choose **Add New → Project**.
2. Import this repository. Keep the detected settings, because `vercel.json` supplies them.
3. Select **Deploy**.
4. Under **Settings → Environment Variables**, check that system environment variables are exposed. The social preview image needs them.
5. Copy the production address from the project page. Do not use the longer address of a single deployment, which may ask visitors to sign in.
6. Open that address in a private window. The checker should appear without a sign-in page. If it asks for a sign-in, review **Settings → Deployment Protection**.

## AI assistance

AI assistance was used to design, write and test this project. The chats are in [ai-chats/](ai-chats/). Private details, commands and automatic app notices are left out, and the rest of the messages are unedited. The independent review also shows its tool results, with long ones shortened.
