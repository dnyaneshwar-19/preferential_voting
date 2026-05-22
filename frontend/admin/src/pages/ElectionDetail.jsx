import Header from "../components/Header";
import { useParams, useNavigate } from "react-router-dom";
import { getElections } from "../utils/storage";
import { useEffect, useState } from "react";

export default function ElectionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [election, setElection] = useState(null);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    const data = getElections().find((e) => e.id === id);
    setElection(data);
  }, [id]);

  if (!election) return <div className="p-6">Loading...</div>;
  const updateStatus = (newStatus) => {
    const all = getElections();

    const updated = all.map((e) =>
      e.id === id ? { ...e, status: newStatus } : e,
    );

    localStorage.setItem("elections", JSON.stringify(updated));

    setElection((prev) => ({ ...prev, status: newStatus }));
  };
  return (
    <>
      <Header />
      {showResult && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-2xl w-96 shadow-lg text-center">
            {/* TROPHY */}
            <div className="text-4xl">🏆</div>

            <h2 className="text-lg font-semibold mt-2">Election Winner</h2>

            {/* WINNER NAME */}
            <p className="text-xl font-bold mt-3">
              {election.candidates[0]?.name || "No winner"}
            </p>

            {/* SHARE LINK */}
            <div className="mt-4 text-sm text-gray-500">Share Results:</div>

            <input
              readOnly
              value={`${window.location.origin}/election/${id}/results`}
              className="w-full mt-2 border p-2 rounded-lg text-sm"
            />

            {/* BUTTONS */}
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => navigate(`/election/${id}/results`)}
                className="flex-1 bg-indigo-600 text-white py-2 rounded-xl">
                View Detailed
              </button>

              <button
                onClick={() => setShowResult(false)}
                className="flex-1 border py-2 rounded-xl">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="p-6 max-w-4xl mx-auto">
        {/* BACK */}
        <button
          onClick={() => navigate("/")}
          className="text-sm text-gray-500 mb-4">
          ← Back to Elections
        </button>

        {/* TITLE */}
        <h1 className="text-2xl font-semibold">{election.name}</h1>

        {/* STATUS */}
        <div className="mt-2">
          <span className="px-2 py-1 text-sm rounded-full bg-gray-200">
            {election.status.replace("_", " ")}
          </span>
        </div>

        {/* CONTROL PANEL */}
        <div className="bg-white mt-6 p-6 rounded-2xl shadow-sm">
          <h2 className="font-medium mb-4">Control Panel</h2>

          <div className="grid grid-cols-3 gap-4">
            {/* START */}
            <button
              disabled={election.status !== "not_started"}
              onClick={() => updateStatus("active")}
              className={`p-3 rounded-xl text-white ${
                election.status === "not_started"
                  ? "bg-green-500"
                  : "bg-gray-300 cursor-not-allowed"
              }`}>
              Start Election
            </button>

            {/* END */}
            <button
              disabled={election.status !== "active"}
              onClick={() => updateStatus("ended")}
              className={`p-3 rounded-xl text-white ${
                election.status === "active"
                  ? "bg-orange-500"
                  : "bg-gray-300 cursor-not-allowed"
              }`}>
              End Election
            </button>

            {/* RESULTS */}
            <button
              disabled={election.status !== "ended"}
              onClick={() => setShowResult(true)}
              className={`p-3 rounded-xl text-white ${
                election.status === "ended"
                  ? "bg-indigo-600"
                  : "bg-gray-300 cursor-not-allowed"
              }`}>
              View Results
            </button>
          </div>
        </div>

        {/* CANDIDATES */}
        <div className="bg-white mt-6 p-6 rounded-2xl shadow-sm">
          <h2 className="font-medium mb-4">Candidates</h2>

          <div className="space-y-3">
            {election.candidates.map((c, i) => (
              <div
                key={i}
                className="flex items-center gap-3 border p-3 rounded-xl">
                <div className="w-8 h-8 bg-indigo-500 text-white flex items-center justify-center rounded-full">
                  {i + 1}
                </div>

                <div>
                  <p className="font-medium">{c.name}</p>
                  <p className="text-sm text-gray-500">{c.party}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
