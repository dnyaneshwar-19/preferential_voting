export default function StatusBadge({ status }) {
  const styles = {
    not_started: "bg-gray-200 text-gray-700",
    active: "bg-indigo-100 text-indigo-700",
    ended: "bg-red-100 text-red-600",
  };

  const labels = {
    not_started: "Not Started",
    active: "Active",
    ended: "Ended",
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}
