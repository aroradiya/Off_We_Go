// A small coloured box for messages on forms.
// type="error" is red, type="success" is green. Shows nothing if there is no message.
export default function FormMessage({ type = "error", children }) {
  if (!children) return null;

  const colours =
    type === "error"
      ? { background: "#fef2f2", color: "#b91c1c", border: "#fecaca" }
      : { background: "#f0fdf4", color: "#15803d", border: "#bbf7d0" };

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      style={{
        background: colours.background,
        color: colours.color,
        border: "1px solid " + colours.border,
        borderRadius: 8,
        padding: "10px 12px",
        fontSize: 14,
        marginBottom: 14,
      }}
    >
      {children}
    </div>
  );
}