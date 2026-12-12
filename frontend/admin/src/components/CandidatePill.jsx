export default function CandidatePill({ candidate, color, eliminated }) {
  return (
    <span
      className="px-3 py-1 rounded-full text-sm border font-medium"
      style={{
        backgroundColor: `${color}20`,
        borderColor: `${color}50`,
        color: color,
        textDecoration: eliminated ? "line-through" : "none",
      }}>
      {candidate}
    </span>
  );
}
