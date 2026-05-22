import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";

import RoundCard from "../components/RoundCard";
import WinnerCard from "../components/WinnerCard";

export default function ResultPage() {
  const { id } = useParams();

  const [result, setResult] = useState(null);
  const [mode, setMode] = useState("initial");
  const [visibleRounds, setVisibleRounds] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:5000/election/run/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch result");
        return res.json();
      })
      .then((data) => setResult(data))
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) {
    return <p className="text-red-500 text-center">{error}</p>;
  }

  if (!result) {
    return <p className="text-center text-gray-500">Loading...</p>;
  }

  const lastRound = result?.rounds?.[result.rounds.length - 1];
  const winner = lastRound?.winner;
  const winnerVotes = lastRound?.votes?.[winner];
  if (!result.rounds || result.rounds.length === 0) {
    return <p className="text-center">No results available</p>;
  }
  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* INITIAL SCREEN */}
      {mode === "initial" && (
        <div className="text-center space-x-4">
          <button
            onClick={() => setMode("winner")}
            className="px-4 py-2 bg-green-500 text-white rounded-lg">
            Show Winner
          </button>

          <button
            onClick={() => {
              setMode("roundwise");
              setVisibleRounds(1);
            }}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg">
            See Round-Wise Decision
          </button>
        </div>
      )}

      {/* ROUNDWISE VIEW */}
      {mode === "roundwise" && (
        <>
          {result.rounds.slice(0, visibleRounds).map((r) => (
            <RoundCard key={r.round} round={r} />
          ))}

          {visibleRounds < result.rounds.length && (
            <button
              onClick={() => setVisibleRounds((prev) => prev + 1)}
              className="mt-4 px-4 py-2 bg-gray-800 text-white rounded-lg">
              Next Round →
            </button>
          )}

          {visibleRounds >= result.rounds.length && (
            <WinnerCard
              winner={winner}
              votes={winnerVotes}
              round={result.rounds.length}
              onClose={() => setMode("initial")}
            />
          )}
        </>
      )}

      {/* WINNER VIEW */}
      {mode === "winner" && (
        <WinnerCard
          winner={winner}
          votes={winnerVotes}
          round={result.rounds.length}
          onClose={() => setMode("initial")}
        />
      )}
    </div>
  );
}
