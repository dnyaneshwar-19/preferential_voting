import Header from "../components/Header";
import { useParams, useNavigate } from "react-router-dom";
import { getElections } from "../utils/storage";
import { useEffect, useState } from "react";

export default function Results() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [election, setElection] = useState(null);

  useEffect(() => {
    const data = getElections().find((e) => e.id === id);
    setElection(data);
  }, [id]);

  if (!election) return <div className="p-6">Loading...</div>;

  // MOCK RESULT (for now)
  const winner = election.candidates[0]?.name || "No winner";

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
        <h1 className="text-2xl font-semibold">{election.name} - Results</h1>

        {/* WINNER CARD */}
        <div className="mt-6 p-6 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow">
          <h2 className="text-lg">🏆 Winner</h2>
          <p className="text-2xl font-bold mt-2">{winner}</p>
        </div>

        {/* CANDIDATES LIST */}
        <div className="mt-6 bg-white p-6 rounded-2xl shadow-sm">
          <h2 className="font-medium mb-4">All Candidates</h2>

          {election.candidates.map((c, i) => (
            <div
              key={i}
              className="flex justify-between items-center border p-3 rounded-xl mt-2">
              <span>{c.name}</span>
              <span className="text-sm text-gray-400">Rank {i + 1}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
