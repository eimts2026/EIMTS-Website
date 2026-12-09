import { siteName, siteUrl } from "@/lib/site";

// Keep this discovery index focused on canonical pages that own the facts.
export function GET() {
  const text = `# ${siteName}

> Emerald Isle Manpower & Travel Services is a Sri Lankan recruitment agency connecting job seekers with overseas employers.

Services include candidate screening, recruitment coordination, documentation and travel guidance. Current vacancies, salaries, deadlines and requirements vary by listing. Use the relevant published vacancy for current details.

## Official pages

- [Home](${siteUrl}/): Overview of the agency and current opportunities.
- [About and recruitment licences](${siteUrl}/about-us-emerald-isle-manpower/): Agency background, leadership and branch licence details.
- [Current foreign job vacancies](${siteUrl}/foreign-job-vacancies/): Published opportunities and links to individual application pages.
- [Employer recruitment solutions](${siteUrl}/client-recruitment-solutions/): Staffing support for employers.
- [Recruitment FAQ](${siteUrl}/emerald-isle-manpower-faq/): Applications, agency verification, employer inquiries and account support.
- [Contact and offices](${siteUrl}/contact/): Current office addresses and ways to contact the recruitment team.
- [Career articles](${siteUrl}/insightful-and-engaging-blog-posts-discover-our-latest-articles/): Career and recruitment guidance.
- [Privacy policy](${siteUrl}/privacy-policy/): Information handling and contact details.
- [Sitemap](${siteUrl}/sitemap.xml): Public pages, articles and published vacancies.

## Independent verification

- [SLBFE licensed-agency directory](https://applications.slbfe.lk/feb/la/la_main.asp): Check current agency licence status with the regulator.
`;
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
