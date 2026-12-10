# TechByss — Free-first Hindi technology magazine

A portable static Astro website for TechByss. Every published article is a normal page hosted by TechByss. No other website's article is embedded, mirrored, or syndicated.

## Architecture

- **Astro static site:** `npm run build` creates the complete site in `dist/`. The homepage source is `src/pages/index.astro`; `dist/index.html` is generated during build.
- **Cloudflare Pages Free:** serves static HTML/CSS/JS. Visitors do not call an AI API. No Pages Functions, Workers routes, SSR, D1, KV, R2, paid image API, or database is required.
- **GitHub:** stores all source code and article Markdown files. Keep a backup before replacing an existing repository.
- **GitHub Actions:** tries to create at most one original Hindi article daily at 09:00 IST. It checks the article and site build before committing.
- **Images:** CSS/SVG illustrations are generated locally; article images do not require a separate image-storage service.
- **Ads:** centralized Adsterra slots are disabled by default. Enable them only after adding your own Adsterra code and reviewing applicable ad policies.

## AI provider switching (provider-independent)

The editorial generator is separate from the website. Its provider is selected with GitHub Repository Variables, not by editing source code.

Supported modes:

| `AI_PROVIDER` | Meaning |
|---|---|
| `cloudflare-workers-ai` | Default. Cloudflare Workers AI; defaults to Google Gemma 4. |
| `openai-compatible` | Manually selected provider that implements the OpenAI-compatible Chat Completions API. |
| `disabled` | Turn off all AI calls; existing site and articles continue to work. |

There is **no automatic fallback** to another provider. A model error, free-quota exhaustion, or provider outage skips that day's new article. The workflow never upgrades a plan, enables paid credits, or changes billing settings.

### Current default: Gemma 4 through Cloudflare Workers AI

- Default model: `@cf/google/gemma-4-26b-a4b-it`.
- Required GitHub Repository Secrets: `CF_ACCOUNT_ID`, `CF_API_TOKEN`.
- Optional GitHub Repository Variable: `AI_MODEL` (only use a model that is currently explicitly eligible for Workers Free).
- Keep the Cloudflare account on Workers Free. Do not enable Workers Paid or prepaid AI Gateway credits.

Cloudflare's current documentation (checked 10 December 2026) states a **10,000 Neurons/day free allocation** for Workers AI. Its documentation lists Gemma 4 26B A4B as a Workers AI model and Cloudflare's July 2026 plan update names Gemma 4 among models still available to Workers Free. Limits, model access, and pricing may change. If the model is no longer free-eligible, the request should fail on Free; the workflow does not switch to a paid model. A long Hindi article and its second review may or may not fit the daily free quota on every day; publication is not guaranteed when the quota is insufficient.

Official references:
- <https://developers.cloudflare.com/workers-ai/platform/pricing/>
- <https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/>
- <https://developers.cloudflare.com/changelog/post/2026-07-28-models-require-workers-paid/>
- <https://developers.cloudflare.com/workers-ai/get-started/rest-api/>

### Switch to another provider later

See [`AI-PROVIDER-SWITCH-HI.md`](./AI-PROVIDER-SWITCH-HI.md) for beginner-friendly steps.

In brief, to select an OpenAI-compatible provider you would manually set:

**Repository Variables**
- `AI_PROVIDER` = `openai-compatible`
- `AI_BASE_URL` = provider HTTPS API base URL, usually ending in `/v1`
- `AI_MODEL` = the chosen model ID

**Repository Secret**
- `AI_API_KEY` = the provider's API key

Only do this after checking the provider's current free allowance, age/content restrictions, privacy terms, and billing controls. The adapter does not make a provider free. If the provider is not OpenAI-compatible, a separate adapter must be added before switching. Do not paste API keys into source files, chat, public issues, or README files.

To turn AI off at any time, set `AI_PROVIDER` = `disabled`. No new articles will be generated, but the site remains online.

## What the daily publisher does

1. Runs at 09:00 India Standard Time (03:30 UTC); a manual Actions run is also available.
2. Reads allowlisted official technology/security feeds privately to discover source pages. Feed items themselves are not published or displayed.
3. Fetches the original official source pages. If no usable new source is found, it may use the next unused evergreen topic and its official documentation links.
4. Asks the selected AI provider for an original Hindi guide, targeting 1,500–1,900 words and requiring at least 1,200 words.
5. Checks title, description, category, slug, word count, headings, unsafe HTML, duplicate article/title, HTTPS references, and exact repeated phrases against fetched sources.
6. Makes a second AI review call against the same source material for unsupported claims, copying concerns, and unsafe content.
7. If any check fails, it writes no article. If all checks pass, it saves a new Markdown file under `src/content/articles/<category>/`.
8. Runs content validation, Astro check, and a complete static build before committing only the new article.
9. Cloudflare Pages builds and deploys the new static pages from that Git commit.

This system reduces risk but is not a guarantee of factual accuracy, plagiarism clearance, or legal compliance. No AI review can guarantee those outcomes. If research is insufficient or the free AI quota is exhausted, it skips publishing rather than inventing material.

## Current site contents

- 8 initial long-form Hindi articles.
- 8 category landing pages.
- Homepage, article pages, search and JSON search index.
- About, Contact, Privacy Policy, Disclaimer, Terms, DMCA, Editorial Policy, Fact-checking and 404 pages.
- XML sitemap, TechByss's own RSS feed, `robots.txt`, canonical URLs, Open Graph metadata and Article JSON-LD.
- Centralized navigation, categories, site identity and advertisement configuration.

The articles do not show a large “AI Generated” banner. The Editorial Policy explains the use of AI assistance. No human testing or hands-on review is claimed unless it actually took place.

## Local setup and checks

Requirements: Node.js version in `.nvmrc` and npm.

```bash
npm install
npm run test:providers
npm run content:validate
npm run check
npm run build
npm run preview
```

The generated production site is in `dist/`. `index.html` is created as `dist/index.html`; it is not expected at the source root.

## Cloudflare Pages setup (Free)

1. Keep your Cloudflare account on the Free plan.
2. Open Workers & Pages → Pages → Create project → Connect to Git.
3. Select the TechByss repository and `main` branch.
4. Set the root directory to the repository root, build command to `npm run build`, output directory to `dist`.
5. Do not add Functions, server-side Workers, D1, R2, or paid add-ons for this static setup.
6. Wait for the first successful build before changing DNS or replacing an existing production project.

Cloudflare's published Pages Free limits currently include 500 builds per month and one concurrent build. A successful daily article would trigger about 30–31 builds/month, below that current limit. Limits can change; verify the official Pages limits before relying on them.

Official reference: <https://developers.cloudflare.com/pages/platform/limits/>.

## One-time AI setup for Cloudflare Workers AI

1. In Cloudflare Dashboard open Workers AI → Use REST API → Create a Workers AI API Token.
2. Use Cloudflare's prefilled “Create a Workers AI API Token” preset. Do not use a Global API Key or grant billing/account-admin permissions.
3. Copy the Account ID.
4. In GitHub repository open Settings → Secrets and variables → Actions.
5. Create Repository Secrets named `CF_ACCOUNT_ID` and `CF_API_TOKEN`.
6. Leave `AI_PROVIDER` unset (the default is `cloudflare-workers-ai`) or set it as a Repository Variable.
7. Keep the account on Workers Free. Do not activate Workers Paid or prepaid credits.
8. Open Actions → “Daily original TechByss article (no paid fallback)” → Run workflow to test once.

## Free-tier cost and continuity safeguards

- No provider fallback is automatic.
- At most two AI calls are made per daily run: draft plus review. No retry loop is used.
- A daily AI quota can be insufficient for a long Hindi article; in that case the workflow skips that day.
- If AI, research feeds, GitHub Actions, or the static build fails, the existing production site remains untouched. New publication waits until the next successful run.
- The website does not call AI when a visitor opens a page.
- Cloudflare Pages and Workers AI free allowances and model eligibility can change. No company guarantees a free tier forever.
- GitHub Actions standard runners are free for public repositories. Private repositories have plan-dependent included minutes and possible charges beyond the allowance; see GitHub's current billing docs.

Official references:
- <https://developers.cloudflare.com/workers-ai/platform/pricing/>
- <https://developers.cloudflare.com/pages/platform/limits/>
- <https://docs.github.com/en/actions/concepts/billing-and-usage>

## Content and copyright safeguards

- No third-party article is copied, translated line-for-line, embedded, or mirrored.
- Official pages are used as references for facts and instructions; their URLs are listed at the end of the TechByss article.
- Similarity checks and AI review reduce risk but cannot provide a plagiarism certificate or legal guarantee.
- Do not invent prices, release dates, product specifications, benchmarks, vulnerability claims, or announcements.
- Cybersecurity content is limited to defensive awareness and safe device/account protection.
- AI assistance is disclosed in the Editorial Policy, not as a prominent banner on every article.

## Manual writing

Create a Markdown file under `src/content/articles/<category>/<slug>.md`, following the frontmatter in an existing article. Include a unique title, description, publication date, category, tags and at least one official HTTPS reference. Run all validation and build commands before pushing.

## Troubleshooting

- **No article published:** inspect the Actions log. The safe reasons include missing secrets, disabled/incorrect provider, provider quota/capacity, source unavailable, short article, duplicate slug/title, review failure, or build failure.
- **AI provider changed:** read `AI-PROVIDER-SWITCH-HI.md`; change the Repository Variables/Secrets, then manually run the workflow once.
- **Cloudflare build did not run:** ensure Pages is connected to this repository and `main` branch.
- **Cloudflare build fails:** the last successful production deployment remains the live version; fix the error before another publish.
- **Backup:** keep the GitHub repository as the master copy and download a ZIP backup periodically.

## Project layout

```text
src/
  components/       Shared site UI, ArticleCard, SVG illustration, AdSlot
  config/           Site, category and ad settings
  content/articles/ Published Markdown articles (one file = one URL)
  layouts/          Shared site layout
  pages/            Homepage, categories, article, legal, search, sitemap and RSS
  styles/           Responsive design system
scripts/
  ai-provider.mjs            Provider-independent AI client
  ai-provider.test.mjs       Offline adapter tests
  generate-daily-article.mjs Research, writing, validation and publishing preparation
  validate-content.mjs      Content validation
.github/workflows/
  ci.yml                       Push/pull-request build check
  daily-article-publisher.yml  Daily original article workflow
public/                        Favicon and vector visuals
```
