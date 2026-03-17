import { Trophy } from "lucide-react";

export default function WinnerCard({ winner, votes, round, onClose }) {
  if (!winner) return null;

  return (
    <div className="bg-white border-2 border-green-400 p-10 rounded-2xl text-center shadow-lg">
      <div className="flex justify-end">
        <button onClick={onClose}>✕</button>
      </div>

      <Trophy size={40} className="mx-auto text-yellow-500" />

      <h1 className="text-3xl font-bold text-green-600 mt-2">
        {winner} Wins 🎉
      </h1>

      <p className="text-xl mt-2">{votes} votes</p>

      <p className="text-gray-500">Majority achieved in Round {round}</p>
    </div>
  );
}
