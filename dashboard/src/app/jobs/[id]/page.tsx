import { BackToListing } from "@/components/BackToListing";
import { vacancyQuery } from "@/lib/vacancy-filters";
import { requireRouteAccess } from "@/lib/require-route-access";
import type { JobRecord } from "@eimts/database";
import { notFound, redirect } from "next/navigation";
import { updateJob } from "@/app/actions";
import { DashboardHeader } from "@/components/DashboardHeader";
import { JobForm } from "@/components/JobForm";
import { SetupRequired } from "@/components/SetupRequired";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function EditJobPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ filters?: string }>;
}) {
  if (!isSupabaseConfigured()) return <SetupRequired />;
  const supabase = await createClient();
  if (!supabase) return <SetupRequired />;
  await requireRouteAccess("/jobs/[id]");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const query = vacancyQuery(new URLSearchParams((await searchParams).filters));
  const { data } = await supabase.from("jobs").select("*").eq("id", id).single();
  if (!data) notFound();

  const job = data as JobRecord;

  return (
    <div className="dashboard-shell">
      <DashboardHeader email={user.email || "Staff"} />
      <main className="dashboard-main">
        <BackToListing href={"/" + query} label="vacancies" />
        <section className="editor-title">
          <p className="eyebrow">Edit vacancy</p>
          <h1>{job.title}</h1>
          <p>Changes appear publicly after the vacancy is published.</p>
        </section>
        <JobForm action={updateJob.bind(null, job.id, query)} job={job} />
      </main>
    </div>
  );
}
