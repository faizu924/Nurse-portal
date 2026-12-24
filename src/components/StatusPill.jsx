import "./StatusPill.css";

const slug = (s) => s.toLowerCase().replace(/\s+/g, "-");

export default function StatusPill({ status, onClick, title, variant }) {
  const cls = `nd-pill nd-pill-${slug(status)}${variant ? ` ${variant}` : ""}`;
  if (onClick)
    return (
      <button type="button" className={`${cls} clickable`} onClick={onClick} title={title}>
        {status}
      </button>
    );
  return <span className={cls}>{status}</span>;
}
