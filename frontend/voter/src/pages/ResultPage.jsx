import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { BarChart3, Clock } from "lucide-react";
import { io } from "socket.io-client";

import RoundCard from "../components/RoundCard";
import WinnerCard from "../components/WinnerCard";
import { API_BASE, getElectionResult } from "../api/voterApi";

export default function ResultPage() {
  const { id } = useParams();

  const [result, setResult] = useState(null);
  const [mode, setMode] = useState("initial");
  const [visibleRounds, setVisibleRounds] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadResult = useCallback(async () => {
    try {
      setError(null);
      const data = await getElectionResult(id);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadResult();

    const socket = io(API_BASE, { transports: ["websocket", "polling"] });
    socket.emit("join_election", id);
    socket.on("election_result", (payload) => {
      if (String(payload?.electionId) === String(id)) {
        setResult(payload);
        setError(null);
        setLoading(false);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [id, loadResult]);

  const lastRound = result?.rounds?.[result.rounds.length - 1];
  const winner = result?.winner ?? lastRound?.winner ?? null;
  const winnerVotes = winner ? lastRound?.votes?.[winner] : null;
  const isTie = Boolean(result?.isTie);
  const tiedCandidates = result?.tiedCandidates || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      {/* CORE FIGMA THEME HEADER */}
      <header className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <BarChart3 className="w-8 h-8" />
                <h1 className="text-2xl sm:text-3xl font-bold">
                  {result?.title || "Election Results"}
                </h1>
              </div>
              <p className="text-blue-100 text-sm">
                Preferential Voting System
              </p>
            </div>

            {result && (
              <div className="flex gap-8 text-sm">
                <div>
                  <div className="text-blue-200 text-xs uppercase tracking-wide mb-1">
                    Total Ballots
                  </div>
                  <div className="text-2xl font-bold">
                    {result.totalBallots ?? 0}
                  </div>
                </div>
                <div>
                  <div className="text-blue-200 text-xs uppercase tracking-wide mb-1">
                    {isTie ? "Outcome" : "Winner"}
                  </div>
                  <div className="text-2xl font-bold">
                    {winner || (isTie ? "Tie" : "—")}
                  </div>
                </div>
                <div>
                  <div className="text-blue-200 text-xs uppercase tracking-wide mb-1">
                    Rounds
                  </div>
                  <div className="text-2xl font-bold">
                    {result.rounds?.length ?? 0}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-6 py-8">
        {loading && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-10 text-center text-gray-500">
            Loading election results...
          </div>
        )}

        {!loading && error && !result && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-10 text-center">
            <Clock className="w-10 h-10 text-indigo-500 mx-auto mb-3" />
            <h2 className="text-xl font-semibold text-gray-900">
              Results Not Available Yet
            </h2>
            <p className="text-sm text-gray-500 mt-2">{error}</p>
            <p className="text-xs text-gray-400 mt-3">
              This page will update automatically as soon as the administrator
              calculates the results.
            </p>
          </div>
        )}

        {!loading && result && (!result.rounds || result.rounds.length === 0) && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-10 text-center text-gray-600">
            No rounds available
          </div>
        )}

        {!loading && result && result.rounds?.length > 0 && (
          <>
            {/* INITIAL SCREEN */}
            {mode === "initial" && (
              <div className="flex flex-col items-center justify-center min-h-[340px] gap-6">
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    View Election Results
                  </h2>
                  <p className="text-gray-600 text-sm">
                    Choose how you&apos;d like to explore the voting results
                  </p>
                </div>

                <div className="flex flex-wrap justify-center gap-4">
                  <button
                    onClick={() => setMode("winner")}
                    className="px-8 py-3.5 bg-indigo-600 text-white rounded-xl font-semibold shadow-lg hover:bg-indigo-700 transition">
                    {isTie ? "Show Outcome" : "Show Winner"}
                  </button>

                  <button
                    onClick={() => {
                      setMode("roundwise");
                      setVisibleRounds(1);
                    }}
                    className="px-8 py-3.5 bg-white text-indigo-600 border-2 border-indigo-600 rounded-xl font-semibold shadow hover:bg-indigo-50 transition">
                    See Round-Wise Decision
                  </button>
                </div>
              </div>
            )}

            {/* ROUNDWISE VIEW */}
            {mode === "roundwise" && (
              <>
                {result.rounds.slice(0, visibleRounds).map((r) => (
                  <RoundCard
                    key={r.round}
                    round={r}
                    candidates={result.candidates || []}
                  />
                ))}

                {visibleRounds < result.rounds.length && (
                  <div className="flex justify-center mt-4">
                    <button
                      onClick={() => setVisibleRounds((prev) => prev + 1)}
                      className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-semibold shadow-lg hover:bg-indigo-700 transition">
                      Next Round →
                    </button>
                  </div>
                )}

                {visibleRounds >= result.rounds.length && (
                  <WinnerCard
                    winner={winner}
                    votes={winnerVotes}
                    round={result.rounds.length}
                    isTie={isTie}
                    tiedCandidates={tiedCandidates}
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
                isTie={isTie}
                tiedCandidates={tiedCandidates}
                onClose={() => setMode("initial")}
              />
            )}
          </>
        )}
      </main>

      {/* FOOTER */}
      <footer className="max-w-5xl w-full mx-auto px-6 py-6 border-t border-gray-200 text-center text-xs text-gray-500">
        <p>Election ID: {id}</p>
        <p className="mt-1">Preferential Voting / Ranked Choice Voting System</p>
      </footer>
    </div>
  );
}
