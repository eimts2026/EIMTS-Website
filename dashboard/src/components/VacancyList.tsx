"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { JobRecord, ProfileRole } from "@eimts/database";
import { updateJobStatus } from "@/app/actions";
import { vacancyQuery, vacancyStatuses } from "@/lib/vacancy-filters";
import { DeleteJobButton } from "./DeleteJobButton";
import { GlassSelect } from "./GlassSelect";
import { SubmitButton } from "./SubmitButton";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Colombo",
});
export type Vacancy = Pick<JobRecord,
  "id" | "title" | "country" | "location" | "status" | "category" | "primary_category" |
  "urgent" | "image_url" | "published_at" | "updated_at" | "employment_type" |
  "summary" | "description" | "requirements" | "expires_at"
>;
function date(value: string | null) {
  return value ? dateFormat.format(new Date(value)) : "—";
}

function pageHref(page: number, filters: { q?: string; country?: string; status?: string }) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.country) params.set("country", filters.country);
  if (filters.status) params.set("status", filters.status);
  params.set("page", String(page));
  return `/?${params.toString()}`;
}

export function VacancyList({ jobs, role, page, pageSize, totalJobs, totalPages, filters: initialFilters, statusCounts }: { jobs: Vacancy[]; role: ProfileRole; page: number; pageSize: number; totalJobs: number; totalPages: number; filters: { q?: string; country?: string; status?: string }; statusCounts: Record<string, number> }) {
  const search = useSearchParams();
  const router = useRouter();
  const [query, setQuery] = useState(() => new URLSearchParams(search.toString()));
  useEffect(() => {
    const restore = () => setQuery(new URLSearchParams(window.location.search));
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  const text = query.get("q") || "";
  const country = query.get("country") || "";
  const status = query.get("status") || "";
  const filters = vacancyQuery(query);
  const [notice, setNotice] = useState<{ message: string; url?: string | null } | null>(null);
  const [selected, setSelected] = useState<Vacancy | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const countries = [...new Set([...jobs.map(job => job.country).filter(Boolean), country])].filter(Boolean).sort();
  const visible = jobs;
  function applyFilters(next: URLSearchParams) {
    next.delete("page");
    setQuery(next);
    router.replace("/" + vacancyQuery(next), { scroll: false });
  }

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    applyFilters(next);
  }

  function secondaryActions(job: Vacancy) {
    const target = job.status === "published" ? "paused" : "published";
    return <>
      {role !== "viewer" && <form action={async () => {
        setNotice(null);
        try {
          const result = await updateJobStatus(job.id, target);
          setNotice({ message: result.title + " " + target + ".", url: result.publicUrl });
        } catch {
          setNotice({ message: "Couldn’t confirm the change to “" + job.title + "”. Refresh to check its status." });
        }
      }}>
        <SubmitButton className="" label={target === "paused" ? "Pause" : "Publish"}
          pendingLabel={target === "paused" ? "Pausing…" : "Publishing…"} />
      </form>}
      {role === "admin" && <DeleteJobButton id={job.id} title={job.title} />}
    </>;
  }

  return <>
    <div className="vacancy-filters">
      <label>Job title<input type="search" placeholder="Search vacancies" value={text}
        onChange={event => setFilter("q", event.target.value)} /></label>
      <label>Country
        <GlassSelect key={country} name="country" ariaLabel="Country"
          defaultValue={country} options={[{ value: "", label: "All countries" }, ...countries]}
          onValueChange={value => setFilter("country", value)} />
      </label>
      {filters && <button className="ghost-button" onClick={() => applyFilters(new URLSearchParams())}>Clear filters</button>}
    </div>
    <div className="vacancy-statuses" role="group" aria-label="Filter by status">
      {["", ...vacancyStatuses].map(value =>
        <button key={value} aria-pressed={value === status} onClick={() => setFilter("status", value)}>
          {value || "All"} <strong>{value ? statusCounts[value] || 0 : Object.values(statusCounts).reduce((sum, count) => sum + count, 0)}</strong>
        </button>
      )}
    </div>
    <div role="status" aria-live="polite">
      {notice && <p className="vacancy-notice">{notice.message} {notice.url && <a href={notice.url} target="_blank" rel="noreferrer">View public listing</a>}</p>}
    </div>
    <section className="jobs-table-card vacancy-list">
      <div className="table-heading"><h2>Vacancies</h2><span>{totalJobs === 0 ? "0 vacancies" : `Showing ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, totalJobs)} of ${totalJobs}`}</span></div>
      {visible.length ? <div className="table-scroll"><table>
        <thead><tr>{["Vacancy", "Location", "Status", "Published date", "Updated", "Urgency", "Actions"].map(label => <th key={label}>{label}</th>)}</tr></thead>
        <tbody>{visible.map(job => <tr key={job.id}>
          <td><div className="vacancy-preview">
            {job.image_url && <img src={job.image_url} alt="" loading="lazy" />}
            <div><strong>{job.title}</strong><small>{job.primary_category ?? job.category}</small></div>
          </div></td>
          <td>{[...new Set([job.location, job.country].filter(Boolean))].join(", ")}</td>
          <td><span className={"status status-" + job.status}>{job.status}</span></td>
          <td>{date(job.published_at)}</td><td>{date(job.updated_at)}</td>
          <td><span className={"status status-" + (job.urgent ? "urgent" : "standard")}>{job.urgent ? "Urgent" : "Standard"}</span></td>
          <td><div className="row-actions">{role === "viewer"
            ? <button onClick={() => { setSelected(job); dialog.current?.showModal(); }}>View details</button>
            : <Link href={{ pathname: "/jobs/" + job.id, query: filters ? { filters } : {} }}>Edit</Link>}
            <div className="row-actions desktop-actions">{secondaryActions(job)}</div>
            <details className="mobile-more"><summary>More</summary>
              <p>Published {date(job.published_at)}<br />Updated {date(job.updated_at)}<br />{job.urgent ? "Urgent" : "Standard"}</p>
              {secondaryActions(job)}
            </details>
          </div></td>
        </tr>)}</tbody>
      </table></div> : <div className="empty-state"><h3>{jobs.length ? "No matching vacancies" : "No vacancies yet"}</h3>
        {jobs.length > 0 && <p>Try another title or clear the filters.</p>}
        {!jobs.length && role !== "viewer" && <p>Create the first vacancy and keep it as a draft until approved.</p>}
      </div>}
    </section>
    {totalPages > 1 && <nav className="vacancy-pagination" aria-label="Vacancy pages">
      <a aria-disabled={page <= 1} href={page <= 1 ? undefined : pageHref(page - 1, initialFilters)}>Previous</a>
      <span>Page {page} of {totalPages}</span>
      <a aria-disabled={page >= totalPages} href={page >= totalPages ? undefined : pageHref(page + 1, initialFilters)}>Next</a>
    </nav>}    {role === "viewer" && <dialog className="vacancy-dialog" ref={dialog} aria-labelledby="vacancy-title">
      {selected && <>
        <form method="dialog"><button autoFocus className="ghost-button">Close</button></form>
        <h2 id="vacancy-title">{selected.title}</h2>
        <p>{[selected.country, selected.location, selected.employment_type, selected.status].filter(Boolean).join(" · ")}</p>
        <p>{selected.summary}</p><p>{selected.description}</p>
        {!!selected.requirements?.length && <><h3>Requirements</h3><ul>{selected.requirements.map((item, i) => <li key={i}>{item}</li>)}</ul></>}
        <p>Closing date {date(selected.expires_at)}</p>
      </>}
    </dialog>}
  </>;
}
