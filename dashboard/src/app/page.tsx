import { VacancyList, type Vacancy } from "@/components/VacancyList";
import { requireRouteAccess } from "@/lib/require-route-access";
import Link from "next/link";
import { DashboardHeader } from "@/components/DashboardHeader";
import { SetupRequired } from "@/components/SetupRequired";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ page?: string; q?: string; country?: string; status?: string }> }) {
  if (!isSupabaseConfigured()) return <SetupRequired />;

  const supabase = await createClient();
  if (!supabase) return <SetupRequired />;
  const { user, profile } = await requireRouteAccess("/");





  if (!profile || !["admin", "editor", "viewer"].includes(profile.role)) {
    return (
      <main className="setup-page">
        <section className="setup-card">
          <p className="eyebrow">Access pending</p>
          <h1>Your staff role has not been assigned</h1>
          <p>Ask an administrator to assign your account a dashboard role.</p>
        </section>
      </main>
    );
  }

  const params = await searchParams;
  const pageSize = 15;
  const requestedPage = Number(params.page);
  const currentPage = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const queryText = params.q?.trim() || "";
  const country = params.country || "";
  const status = params.status || "";
  let jobsQuery = supabase
    .from("jobs")
    .select("id,title,country,location,status,category,primary_category,urgent,image_url,published_at,updated_at,employment_type,summary,description,requirements,expires_at", { count: "exact" });
  if (queryText) jobsQuery = jobsQuery.ilike("title", `%${queryText.replace(/[\\%_]/g, "\\$&")}%`);
  if (country) jobsQuery = jobsQuery.eq("country", country);
  if (status) jobsQuery = jobsQuery.eq("status", status);
  const [{ data, error, count }, statusCounts] = await Promise.all([
    jobsQuery.order("updated_at", { ascending: false })
      .range((currentPage - 1) * pageSize, currentPage * pageSize - 1),
    Promise.all(["draft", "published", "paused", "expired"].map(async value => {
      let statusQuery = supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", value);
      if (queryText) statusQuery = statusQuery.ilike("title", `%${queryText.replace(/[\\%_]/g, "\\$&")}%`);
      if (country) statusQuery = statusQuery.eq("country", country);
      const result = await statusQuery;
      return [value, result.count || 0] as const;
    })),
  ]);  const jobs = (data || []) as Vacancy[];
  const totalJobs = count || 0;
  const totalPages = Math.max(1, Math.ceil(totalJobs / pageSize));
  return (
    <div className="dashboard-shell">
      <DashboardHeader email={user.email || profile.full_name || "Staff"} />
      <main className="dashboard-main">
        <section className="dashboard-title">
          <div>
            <p className="eyebrow">Recruitment publishing</p>
            <h1>Vacancies</h1>
            <p>Create, review and publish opportunities shown on the website.</p>
          </div>
          {profile.role !== "viewer" && (
            <Link className="primary-button" href="/jobs/new">
              Add vacancy
            </Link>
          )}
        </section>

        {error ? (
          <section className="jobs-table-card empty-state" role="alert">
            <h2>Couldn’t load vacancies</h2>
            <a className="ghost-button" href="">Retry</a>
          </section>
        ) : (
          <VacancyList jobs={jobs} role={profile.role} page={currentPage} pageSize={pageSize} totalJobs={totalJobs} totalPages={totalPages} statusCounts={Object.fromEntries(statusCounts)} filters={params} />
        )}
      </main>
    </div>
  );
}
