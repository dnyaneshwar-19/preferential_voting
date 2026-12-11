import Header from "../components/Header";
import { Plus, Users } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { listElections } from "../api/electionApi";

const STATUS_LABELS = {
  CREATED: "Not Started",
  ACTIVE: "Active",
  ENDED: "Ended",
};

export default function Dashboard() {
  const [filter, setFilter] = useState("all");
  const navigate = useNavigate();
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setError("");
      const data = await listElections();
      setElections(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, []);

  const counts = {
    all: elections.length,
    ACTIVE: elections.filter((e) => e.status === "ACTIVE").length,
    CREATED: elections.filter((e) => e.status === "CREATED").length,
    ENDED: elections.filter((e) => e.status === "ENDED").length,
  };

  const filteredElections = elections.filter((e) => {
    if (filter === "all") return true;
    return e.status === filter;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="p-6 max-w-6xl mx-auto">
        {/* TOP SECTION */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-semibold">Manage Your Elections</h1>
            <p className="text-gray-500 text-sm">
              Manage and monitor your elections
            </p>
          </div>

          <button
            onClick={() => navigate("/create")}
            className="flex items-center gap-2 bg-gray-950 text-white px-4 py-2 rounded-xl shadow hover:bg-gray-800 transition text-sm font-medium">
            <Plus size={16} />
            Create Election
          </button>
        </div>

        {/* FILTER TABS */}
        <div className="mt-6 bg-white p-1.5 rounded-xl border flex gap-1 w-fit shadow-sm">
          {[
            { key: "all", label: `All (${counts.all})` },
            { key: "ACTIVE", label: `Active (${counts.ACTIVE})` },
            { key: "CREATED", label: `Not Started (${counts.CREATED})` },
            { key: "ENDED", label: `Ended (${counts.ENDED})` },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-sm transition ${
                filter === tab.key
                  ? "bg-indigo-600 text-white font-medium"
                  : "text-gray-500 hover:bg-gray-100"
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4 p-4 rounded-xl bg-red-50 text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* ELECTION LIST */}
        <div className="mt-6 space-y-4">
          {loading && (
            <div className="text-center text-gray-400 mt-10">
              Loading elections...
            </div>
          )}

          {!loading &&
            filteredElections.map((e) => (
              <div
                key={e._id}
                className="bg-white p-5 rounded-2xl border shadow-sm flex justify-between items-center hover:shadow-md transition">
                <div>
                  {/* NAME + BADGES */}
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold text-gray-900">{e.title}</h2>

                    {/* MODE BADGE */}
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                        e.mode === "REAL"
                          ? "bg-indigo-100 text-indigo-700"
                          : "bg-purple-100 text-purple-700"
                      }`}>
                      {e.mode === "REAL" ? "Real" : "Demo"}
                    </span>

                    {/* STATUS BADGE */}
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                        e.status === "ACTIVE"
                          ? "bg-gray-950 text-white"
                          : e.status === "ENDED"
                            ? "bg-red-600 text-white"
                            : "bg-gray-200 text-gray-700"
                      }`}>
                      {STATUS_LABELS[e.status] || e.status}
                    </span>
                  </div>

                  {/* DETAILS */}
                  <p className="text-sm text-gray-500 mt-1.5 flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5">
                      <Users size={14} />
                      {e.stats?.votesCast ?? 0} / {e.maxVoters} voters
                    </span>
                    <span>
                      Created {new Date(e.createdAt).toLocaleDateString()}
                    </span>
                  </p>
                </div>

                {/* BUTTON */}
                <button
                  onClick={() => navigate(`/election/${e._id}`)}
                  className="border px-4 py-1.5 rounded-xl text-sm font-medium hover:bg-gray-50">
                  View Details
                </button>
              </div>
            ))}

          {/* EMPTY STATE */}
          {!loading && filteredElections.length === 0 && (
            <div className="text-center text-gray-400 mt-10">
              No elections found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
