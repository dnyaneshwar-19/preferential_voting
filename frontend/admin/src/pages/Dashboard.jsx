import Header from "../components/Header";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getElections } from "../utils/storage";
import { useEffect } from "react";

export default function Dashboard() {
  const [filter, setFilter] = useState("all");
  const navigate = useNavigate(); // ✅ navigation added
  const [elections, setElections] = useState([]);
  const filteredElections = elections.filter((e) => {
    if (filter === "all") return true;
    return e.status === filter;
  });
  useEffect(() => {
    const load = () => setElections(getElections());

    load();

    window.addEventListener("focus", load); // refresh when coming back

    return () => window.removeEventListener("focus", load);
  }, []);

  return (
    <>
      <Header />

      <div className="p-6">
        {/* TOP SECTION */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-semibold">Manage Your Elections</h1>
            <p className="text-gray-500 text-sm">
              Manage and monitor your elections
            </p>
          </div>

          {/* ✅ UPDATED BUTTON */}
          <button
            onClick={() => navigate("/create")}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl shadow hover:bg-indigo-700 transition">
            <Plus size={16} />
            Create Election
          </button>
        </div>

        {/* FILTER TABS */}
        <div className="mt-6 bg-white p-2 rounded-xl flex gap-2 w-fit shadow-sm">
          {[
            { key: "all", label: "All" },
            { key: "active", label: "Active" },
            { key: "not_started", label: "Not Started" },
            { key: "ended", label: "Ended" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-3 py-1 rounded-lg text-sm transition ${
                filter === tab.key
                  ? "bg-indigo-600 text-white"
                  : "text-gray-500 hover:bg-gray-100"
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ELECTION LIST */}
        <div className="mt-6 space-y-4">
          {filteredElections.map((e) => (
            <div
              key={e.id}
              className="bg-white p-5 rounded-2xl shadow-sm flex justify-between items-center hover:shadow-md transition">
              <div>
                {/* NAME + BADGES */}
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold">{e.name}</h2>

                  {/* MODE BADGE */}
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      e.mode === "real"
                        ? "bg-indigo-100 text-indigo-700"
                        : "bg-purple-100 text-purple-700"
                    }`}>
                    {e.mode}
                  </span>

                  {/* STATUS BADGE */}
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      e.status === "active"
                        ? "bg-green-100 text-green-600"
                        : e.status === "ended"
                          ? "bg-red-100 text-red-600"
                          : "bg-gray-200 text-gray-600"
                    }`}>
                    {e.status.replace("_", " ")}
                  </span>
                </div>

                {/* DETAILS */}
                <p className="text-sm text-gray-500 mt-1">
                  {e.votersCompleted} / {e.numberOfVoters} voters • Created{" "}
                  {new Date(e.createdAt).toLocaleDateString()}
                </p>
              </div>

              {/* BUTTON */}
              <button
                onClick={() => navigate(`/election/${e.id}`)}
                className="border px-4 py-1 rounded-lg text-sm hover:bg-gray-100">
                View Details
              </button>
            </div>
          ))}

          {/* EMPTY STATE */}
          {filteredElections.length === 0 && (
            <div className="text-center text-gray-400 mt-10">
              No elections found
            </div>
          )}
        </div>
      </div>
    </>
  );
}
