# Deepaksriram K: portfolio

Personal site of Deepaksriram K, full stack and mobile developer. It is a static site built with Next.js (App Router), TypeScript and Tailwind CSS. There is no server or database.

## Run it

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
```

To see the finished site the way a host serves it:

```bash
npm run build    # writes the site to out/
npm start        # serves out/ and prints the address
```

## Change the content

All text lives in `content/`. Pages and components read from it, so most edits need no other change.

| To change                               | Edit                                                 |
| --------------------------------------- | ---------------------------------------------------- |
| Name, role, hero, About, contact, links | `content/profile.ts`                                 |
| Project cards and quick views           | `content/projects.ts`                                |
| Case study pages                        | `content/case-studies.ts`                            |
| Skills map                              | `content/skills.ts`                                  |
| Timeline                                | `content/timeline.ts`                                |
| Resume page                             | `content/resume.ts` (the PDF is `public/resume.pdf`) |
| Site title, description, 404 text       | `content/site.ts`                                    |

Search for `TODO(content)` and `TODO(verify)` to find text that still needs writing or checking.

### Images

Some images are generated. Run the script again after changing its source:

| Command                            | Source                                 | Output                                                             |
| ---------------------------------- | -------------------------------------- | ------------------------------------------------------------------ |
| `npm run icons`                    | `assets/avatar.png`                    | Favicon and home-screen icons                                      |
| `node scripts/icons.mjs --profile` | `assets/avatar.png`                    | Large profile pictures in `assets/profile/` (not part of the site) |
| `npm run og`                       | Names and taglines in `scripts/og.mjs` | Share cards in `public/og/`                                        |
| `node scripts/images.mjs`          | `assets/photo-cutout.png`              | Hero photo in `public/images/`                                     |

`scripts/og.mjs` keeps its own copy of the name, role and project taglines. Update it when those change in `content/`.

## Settings

Copy `.env.example` to `.env.local` for local work. On the host, set these as environment variables.

| Variable               | Purpose                                                                                                                            |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | The live address, such as `https://example.com`. Canonical links, share cards and the sitemap use it.                              |
| `NEXT_PUBLIC_FORM_KEY` | [Web3Forms](https://web3forms.com) access key. It is public by design. Without it, the contact form opens the visitor's email app. |
| `DEV_ORIGINS`          | Development only: extra hostnames allowed to open the dev server, for testing on a phone.                                          |

Never commit `.env.local`.

## Check it

```bash
npm run format:check
npm run typecheck
npm run lint
npm test             # unit tests
npm run build
npm run test:e2e     # browser tests, against out/
npm run lighthouse   # mobile audits; fails below 95 in any category
```

Run Lighthouse with nothing else busy on the computer, because other work lowers the performance score. Reports go to `compare/lighthouse/`.

## Deploy

Use `npm run build` as the build command and `out` as the output folder. Set the two `NEXT_PUBLIC_` variables before building, because their values are written into the pages.

- **Vercel:** security headers come from `vercel.json`.
- **Cloudflare Pages:** security headers come from `out/_headers`, which the build writes.

Both are generated from `scripts/security-headers.mjs`. If you change that file, update `vercel.json` too; a unit test fails when they differ.

## Good to know

- **The apostrophe in the folder name** (`sriram's-portfolio`) breaks Next's special metadata files. Keep icons and the manifest in `public/`, and let `scripts/postbuild.mjs` write `robots.txt` and the sitemap. Do not add `app/icon.*`, `app/robots.ts` or `app/sitemap.ts`.
- **Windows Smart App Control** can block the compilers Next and Vitest normally use. The project falls back to WebAssembly versions, so builds are slower but work. The "Application Control policy has blocked this file" warnings during a build are expected.
- **The intro** plays once per browser tab. Open `/?intro` to replay it.
- **Content Security Policy:** the build adds a hash for each inline script. A new outside service, such as analytics, must also be allowed in `scripts/security-headers.mjs`.
