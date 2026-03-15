export default function CandidatePill({ candidate, color, eliminated }) {
  return (
    <span
      className="px-3 py-1 rounded-full text-sm border"
      style={{
        backgroundColor: `${color}20`,
        borderColor: `${color}40`,
        color: color,
        textDecoration: eliminated ? "line-through" : "none",
      }}>
      {candidate}
    </span>
  );
}
