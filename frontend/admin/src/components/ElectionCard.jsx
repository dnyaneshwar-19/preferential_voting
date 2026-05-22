import StatusBadge from "./StatusBadge";
import ModeBadge from "./ModeBadge";

export default function ElectionCard({ election }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-lg">{election.name}</h3>
        <button className="text-sm px-3 py-1 border rounded-lg">
          View Details
        </button>
      </div>

      <div className="flex gap-2 mt-2">
        <ModeBadge mode={election.mode} />
        <StatusBadge status={election.status} />
      </div>

      <div className="text-sm text-gray-500 mt-3">
        {election.votersCompleted} / {election.numberOfVoters} voters
      </div>

      <div className="text-xs text-gray-400 mt-1">
        Created {new Date(election.createdAt).toLocaleDateString()}
      </div>
    </div>
  );
}
