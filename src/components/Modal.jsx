import { useEffect } from "react";
import { X } from "lucide-react";
import "./Modal.css";

export default function Modal({ title, subtitle, onClose, children, footer, width = 520 }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="nd-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="nd-modal" style={{ maxWidth: width }} role="dialog" aria-modal="true" aria-label={title}>
        <header className="nd-modal-head">
          <div>
            <h3>{title}</h3>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className="nd-modal-x" onClick={onClose} aria-label="Close">
            <X size={17} />
          </button>
        </header>
        <div className="nd-modal-body">{children}</div>
        {footer && <footer className="nd-modal-foot">{footer}</footer>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ title, message, confirmLabel = "Confirm", danger, onConfirm, onClose }) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      width={420}
      footer={
        <>
          <button type="button" className="nd-btn ghost" onClick={onClose}>Cancel</button>
          <button
            type="button"
            className={`nd-btn ${danger ? "danger" : "primary"}`}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="nd-confirm-text">{message}</p>
    </Modal>
  );
}
