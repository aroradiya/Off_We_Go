import { useEffect } from "react";

// A "Are you sure?" box. The page decides when to show it (open) and what the buttons do.
// Its CSS (.confirm-overlay etc.) lives in profile.css for now.
export default function ConfirmDialog({ open, message, confirmText = "Yes, continue", onConfirm, onCancel }) {
  // Pressing Escape closes the box
  useEffect(() => {
    if (!open) return;
    function onKey(event) {
      if (event.key === "Escape") onCancel();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    // clicking the dark area outside the box also cancels
    <div className="confirm-overlay" onClick={onCancel}>
      <div className="confirm-box" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <p>{message}</p>
        <div className="confirm-buttons">
          <button type="button" className="confirm-cancel" onClick={onCancel}>Cancel</button>
          <button type="button" className="confirm-ok" onClick={onConfirm} autoFocus>{confirmText}</button>
        </div>
      </div>
    </div>
  );
}
