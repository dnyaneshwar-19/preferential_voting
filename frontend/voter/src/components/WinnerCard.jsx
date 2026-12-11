import { AlertTriangle, Trophy } from "lucide-react";

export default function WinnerCard({
  winner,
  votes,
  round,
  isTie = false,
  tiedCandidates = [],
  onClose,
}) {
  if (isTie || (!winner && tiedCandidates.length > 0)) {
    return (
      <div className="bg-white border-2 border-amber-400 p-10 rounded-2xl text-center shadow-lg">
        {onClose && (
          <div className="flex justify-end">
            <button onClick={onClose}>✕</button>
          </div>
        )}

        <AlertTriangle size={40} className="mx-auto text-amber-500" />

        <h1 className="text-3xl font-bold text-amber-700 mt-2">
          Election Tied
        </h1>

        <p className="text-gray-600 mt-2">
          All remaining candidates tied in Round {round}:
        </p>

        <div className="flex justify-center gap-2 flex-wrap mt-4">
          {tiedCandidates.map((name) => (
            <span
              key={name}
              className="px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800 border border-amber-300">
              {name}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (!winner) return null;

  return (
    <div className="bg-white border-2 border-green-400 p-10 rounded-2xl text-center shadow-lg">
      {onClose && (
        <div className="flex justify-end">
          <button onClick={onClose}>✕</button>
        </div>
      )}

      <Trophy size={40} className="mx-auto text-yellow-500" />

      <h1 className="text-3xl font-bold text-green-600 mt-2">
        {winner} Wins 🎉
      </h1>

      <p className="text-xl mt-2">{votes} votes</p>

      <p className="text-gray-500">Majority achieved in Round {round}</p>
    </div>
  );
}
