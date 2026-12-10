// Shown for pages we have not moved to React yet
export default function Placeholder({ title }) {
  return (
    <section className="dashboard-content">
      <div
        style={{
          background: "#fff",
          border: "1px dashed #cbd5e1",
          borderRadius: 14,
          padding: 40,
          textAlign: "center",
          color: "#64748b",
        }}
      >
        <h2 style={{ color: "#17233c", marginTop: 0 }}>{title}</h2>
        <p>This page is still being moved to React.</p>
      </div>
    </section>
  );
}