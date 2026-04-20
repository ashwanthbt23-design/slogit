export default function Spinner({ label = "Loading..." }) {
  return (
    <div className="slg-spinner">
      <div className="spinner-border" role="status" aria-label={label} />
      <span>{label}</span>
    </div>
  );
}
