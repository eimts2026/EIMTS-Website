import { VacancyList, type Vacancy } from "@/components/VacancyList";
import { requireRouteAccess } from "@/lib/require-route-access";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/DashboardHeader";
import { SetupRequired } from "@/components/SetupRequired";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) return <SetupRequired />;

  const supabase = await createClient();
  if (!supabase) return <SetupRequired />;
  await requireRouteAccess("/");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name,role")
    .eq("id", user.id)
    .single();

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

  const { data, error } = await supabase
    .from("jobs")
    .select("id,title,country,location,status,category,primary_category,urgent,image_url,published_at,updated_at,employment_type,summary,description,requirements,expires_at")
    .order("updated_at", { ascending: false });
  const jobs = (data || []) as Vacancy[];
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
          <VacancyList jobs={jobs} role={profile.role} />
        )}
      </main>
    </div>
  );
}
