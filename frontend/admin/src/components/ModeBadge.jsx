export default function ModeBadge({ mode }) {
  return (
    <span
      className={`px-2 py-1 text-xs rounded-full ${
        mode === "real"
          ? "bg-indigo-100 text-indigo-700"
          : "bg-purple-100 text-purple-700"
      }`}>
      {mode === "real" ? "Real" : "Demo"}
    </span>
  );
}
