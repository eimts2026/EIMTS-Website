export default function Loading() {
  return (
    <main className="dashboard-loading" aria-busy="true">
      <div className="dashboard-loading-card" role="status" aria-live="polite">
        <span className="dashboard-loading-mark" aria-hidden="true" />
        <div>
          <strong>Loading your workspace</strong>
          <span>Getting everything ready…</span>
        </div>
      </div>
    </main>
  );
}
