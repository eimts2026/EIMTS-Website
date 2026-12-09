# AI search quality report

Reviewed on 9 December 2026 for Emerald Isle Manpower.

## Outcome and scope

Implemented improvements to public recruitment information, internal discovery and source verification in the local checkout. These changes are ready for review and deployment. Production deployment and any resulting AI citation improvement are unverified.

The assumed audience is Sri Lankan overseas job seekers and employers recruiting staff from Sri Lanka. The assumed objective is accurate retrieval and citation of the agency's services, published vacancies, contact details and application guidance. No marketing-context file was found in the searched .agents directory. No Search Console, Bing Webmaster Tools, GA4 or AI visibility account data was supplied.

## Changes delivered

| File | Change | Purpose |
|---|---|---|
| src/features/home/HomePage.tsx | Added a server-rendered recruitment overview with FAQ and licence links | Makes the agency's purpose explicit outside rotating promotional slides |
| src/features/faq/FaqPage.tsx | Added six recruitment questions covering services, industries, licence verification, listing details, selection and employer inquiries | Gives visitors direct answers to practical questions |
| src/app/emerald-isle-manpower-faq/page.tsx | Updated the FAQ description | Aligns page metadata with its expanded coverage |
| src/features/about/AboutPage.tsx | Changed the SLBFE link to its licensed-agency directory | Reduces the steps needed to independently verify agency information |
| src/app/llms.txt/route.ts | Added a plain-text index using the configured canonical site URL | Gives tools supporting this optional convention a concise path to authoritative pages |

The existing FAQ structured data derives from the same FAQ array as the visible questions. No separate set of schema-only answers was introduced.

The new FAQ wording avoids promising placement or inventing salary, fees, employer requirements or processing times. Vacancy-specific facts remain owned by the relevant published listing. Current licence validity was not independently confirmed for each branch.

## Baseline findings

| Area | Evidence | Assessment |
|---|---|---|
| Public content retrieval | Web retrieval returned homepage, About and FAQ content | These sampled pages were accessible to the web tool |
| Search presence | Search returned official Contact, About and employer pages | Some official pages are discoverable in this search system |
| AI citations | No repeated controlled assistant-answer runs completed | Citation and recommendation rates remain unknown |
| Crawler policy | src/app/robots.ts allows all paths under the wildcard user agent | Repository policy permits discovery, subject to deployed CDN and host behavior |
| Sitemap | src/app/sitemap.ts lists public routes, articles and published vacancies | Discovery support exists |
| Live robots/sitemap | Web tool could not retrieve these endpoints | Production responses remain unverified, this failure alone does not prove a site defect |
| Canonical URLs | pageMetadata creates canonical and social URLs | Existing baseline is present |
| Entity information | Root layout contains Organization data, address, telephone and social profiles | Existing entity context is present |
| Article information | BlogArticlePage includes author, publication date and BlogPosting data | Existing attribution baseline is present, credentials and original sourcing still need editorial attention |
| Job information | Vacancy detail route includes JobPosting data and visible requirements | Existing machine-readable job context is present, eligibility was not fully validated |
| Recruitment FAQ | Original questions mostly concerned account use | Expanded to cover recruitment and employer intent |
| Language discovery | Earlier language feature uses browser-side catalogs and a shared URL | Independent translated indexing is unverified |
| Legacy content | Search surfaced old candidate-document URLs under the WordPress uploads path | Requires urgent owner review at the legacy content host |

Search findings are observations from one web-search system. They do not establish Google, Bing or Brave index coverage individually.

## Important remaining work

1. Review legacy candidate-document exposure at the host serving /wp-content/uploads/wp-job-board-pro-uploads/. Restrict or remove personal documents as appropriate, return a suitable HTTP response, then request removal through relevant search tools. A robots disallow alone does not remove an indexed URL. This audit did not open or reproduce candidate documents.
2. Deploy the reviewed changes and check the homepage, FAQ, regulator links and /llms.txt on the public domain.
3. Verify robots.txt and sitemap.xml from production with HTTP tooling and CDN logs. Check actual crawler responses before changing access rules.
4. Confirm official pages in Google Search Console, Bing Webmaster Tools and Brave search. Request indexing using available platform controls.
5. Translate the new copy into the five other supported languages. Existing browser-side catalogs leave unmatched strings in English. Locale URLs, server-rendered translations and hreflang require a separate localization implementation.
6. Substantiate numerical and exclusive claims such as placement counts, destination counts and award exclusivity with dated evidence. Keep the published claim and its source together. This pass did not validate all marketing claims.
7. Review priority career articles with a named subject expert, authoritative references and accurate author details. Update publication metadata only when the underlying content is substantively revised.
8. Reconcile business name, address, telephone, licence details and positioning across official social profiles, business listings and regulator records.

## Measurement plan

Use the following ten prompt intents as an initial business-focused portfolio. Run each three to five times per platform and record the date, platform/model, country/language, exact prompt, answer, cited URLs, brand mention and recommendation. Keep sample sizes with every reported rate.

- What does Emerald Isle Manpower do?
- How do I apply for an overseas job through Emerald Isle?
- How can I verify Emerald Isle's recruitment licence?
- Which foreign jobs are currently available through Emerald Isle?
- Where are Emerald Isle's offices and how can I contact them?
- Can Emerald Isle recruit hospitality staff for an overseas employer?
- How do employers request staff from Sri Lanka?
- What documents does a specific published vacancy require?
- Is a job guaranteed after I submit my CV to Emerald Isle?
- How do I check a foreign employment agency in Sri Lanka?

Track discovery, citation, brand mention and recommendation separately. Record genuine competitors only when they appear in observed answers. Use analytics to connect referral sessions with inquiry and application conversions. Direct or branded visits can follow AI exposure, but these visits cannot automatically be attributed to AI.

## Verification and limits

- TypeScript completed successfully after the implementation.
- git diff --check completed successfully.
- Live web retrieval and search observations were gathered before local edits.
- No browser rendering review of the newly added section was completed.
- No production deployment, external profile edits, account changes or paid monitoring setup was performed.
- No controlled citation baseline or after-deployment citation measurement is available.
- The optional llms.txt index has no demonstrated ranking lift for this site. Google explicitly says special AI files are unnecessary for its generative search features.
- Existing unrelated worktree content was outside this change scope.

## Sources and method

Applied the installed ai-seo skill and its local agent-readiness and content-patterns references. Platform claims were checked against official documentation where used. No vendor percentage or ranking forecast was applied to this site.

- Google guidance on generative AI search https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- SLBFE licensed-agency directory https://applications.slbfe.lk/feb/la/la_main.asp
- Sampled public homepage https://www.emeraldislemanpower.com/
- Sampled public About page https://www.emeraldislemanpower.com/about-us-emerald-isle-manpower/
- Sampled public FAQ https://www.emeraldislemanpower.com/emerald-isle-manpower-faq/
