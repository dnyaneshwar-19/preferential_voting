import Header from "../components/Header";
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";
import { calculateResult, getResult } from "../api/electionApi";

const PUBLIC_ORIGIN =
  import.meta.env.VITE_VOTER_URL || window.location.origin;

export default function Results() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setError("");
      const data = await getResult(id);
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCalculate = async () => {
    setCalculating(true);
    setError("");
    try {
      await calculateResult(id);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setCalculating(false);
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;

  if (!result) {
    return (
      <>
        <Header />
        <div className="p-6 max-w-4xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="text-sm text-gray-500 mb-4">
            ← Back
          </button>
          <div className="bg-white p-6 rounded-2xl shadow-sm text-center">
            <p className="text-gray-600 mb-4">
              {error || "Result has not been calculated yet."}
            </p>
            <button
              disabled={calculating}
              onClick={handleCalculate}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50">
              {calculating ? "Calculating..." : "Calculate Results Now"}
            </button>
          </div>
        </div>
      </>
    );
  }

  const finalRound = result.rounds?.[result.rounds.length - 1];

  return (
    <>
      <Header />

      <div className="p-6 max-w-4xl mx-auto">
        {/* BACK */}
        <button
          onClick={() => navigate(-1)}
          className="text-sm text-gray-500 mb-4">
          ← Back
        </button>

        {/* TITLE */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-semibold">{result.title} - Results</h1>
          <a
            href={`${PUBLIC_ORIGIN}/result/${id}`}
            target="_blank"
            rel="noreferrer"
            className="text-sm px-3 py-2 border rounded-xl hover:bg-gray-50">
            Open Round-Wise Visualizer ↗
          </a>
        </div>

        {/* WINNER CARD */}
        <div className="mt-6 p-6 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow">
          <h2 className="text-lg">🏆 Winner</h2>
          <p className="text-2xl font-bold mt-2">
            {result.winner || "Complete Tie (No single winner)"}
          </p>
          <p className="text-sm opacity-90 mt-1">
            {result.totalBallots} ballots • {result.totalRounds} rounds
          </p>
        </div>

        {/* FINAL ROUND VOTE COUNTS */}
        {finalRound && (
          <div className="mt-6 bg-white p-6 rounded-2xl shadow-sm">
            <h2 className="font-medium mb-4">
              Final Round ({finalRound.round}) Vote Tally
            </h2>
            {Object.entries(finalRound.votes || {})
              .sort((a, b) => b[1] - a[1])
              .map(([name, votes]) => (
                <div
                  key={name}
                  className="flex justify-between items-center border p-3 rounded-xl mt-2">
                  <span className="font-medium">{name}</span>
                  <span className="text-sm text-gray-600">{votes} votes</span>
                </div>
              ))}
          </div>
        )}

        {/* ROUND-BY-ROUND SUMMARY */}
        <div className="mt-6 bg-white p-6 rounded-2xl shadow-sm">
          <h2 className="font-medium mb-4">Round-by-Round Summary</h2>

          {result.rounds.map((r) => (
            <div key={r.round} className="border p-4 rounded-xl mt-3">
              <div className="flex justify-between items-center">
                <span className="font-semibold">Round {r.round}</span>
                {r.winner && (
                  <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                    Winner: {r.winner}
                  </span>
                )}
                {r.eliminated && (
                  <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-600">
                    Eliminated: {r.eliminated}
                  </span>
                )}
              </div>
              <div className="text-sm text-gray-600 mt-2 flex flex-wrap gap-3">
                {Object.entries(r.votes || {}).map(([name, count]) => (
                  <span key={name}>
                    {name}: <b>{count}</b>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
