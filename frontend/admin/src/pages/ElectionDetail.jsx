import Header from "../components/Header";
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";
import {
  AlertCircle,
  BarChart3,
  Check,
  Copy,
  Play,
  StopCircle,
  Users,
} from "lucide-react";
import {
  calculateResult,
  getAssetUrl,
  getElectionDetail,
  getResult,
  getVoters,
  startElection,
  stopElection,
  uploadDemoBallots,
  uploadVoters,
} from "../api/electionApi";

const STATUS_LABELS = {
  CREATED: "Not Started",
  ACTIVE: "Active",
  ENDED: "Ended",
};

const VOTER_ORIGIN =
  import.meta.env.VITE_VOTER_URL || "http://localhost:3000";

export default function ElectionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [detail, setDetail] = useState(null);
  const [result, setResult] = useState(null);
  const [voterRegistry, setVoterRegistry] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  // Mode-specific inputs
  const [voterIdsText, setVoterIdsText] = useState("");
  const [demoBallotsText, setDemoBallotsText] = useState("");
  const [replaceDemo, setReplaceDemo] = useState(false);

  const load = useCallback(async () => {
    try {
      setError("");
      const data = await getElectionDetail(id);
      setDetail(data);

      if (data.election?.mode === "REAL") {
        try {
          const vData = await getVoters(id);
          setVoterRegistry(vData);
        } catch {
          setVoterRegistry(null);
        }
      }

      try {
        const resData = await getResult(id);
        setResult(resData);
      } catch {
        setResult(null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <div className="p-6">Loading...</div>;
  if (!detail) {
    return (
      <>
        <Header />
        <div className="p-6 max-w-4xl mx-auto text-red-600">
          {error || "Election not found"}
        </div>
      </>
    );
  }

  const { election, candidates, stats } = detail;
  const progressPct = stats.maxVoters
    ? Math.min(100, Math.round((stats.votesCast / stats.maxVoters) * 100))
    : 0;
  const remainingVoters = Math.max(0, stats.maxVoters - stats.votesCast);

  const handleStart = async () => {
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      await startElection(id);
      setFeedback("Election started. Share the voting link below with voters.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleStop = async () => {
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      await stopElection(id);
      setFeedback("Election ended. You can now calculate and view results.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCalculateAndView = async () => {
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const calcData = result || (await calculateResult(id));
      setResult(calcData);
      setShowResult(true);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleUploadVoters = async () => {
    if (!voterIdsText.trim()) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const res = await uploadVoters(id, voterIdsText);
      setVoterIdsText("");
      setFeedback(
        `Added ${res.insertedCount} voter IDs (${res.skippedDuplicates} duplicates skipped).`,
      );
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleUploadDemoBallots = async () => {
    if (!demoBallotsText.trim()) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const res = await uploadDemoBallots(id, demoBallotsText, replaceDemo);
      setDemoBallotsText("");
      setFeedback(
        `Uploaded ${res.insertedCount} demo ballots (Total: ${res.totalDemoBallots}).`,
      );
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const votingUrl = election.votingToken
    ? `${VOTER_ORIGIN}/vote/${id}?token=${election.votingToken}`
    : `${VOTER_ORIGIN}/vote/${id}`;

  const resultUrl = `${VOTER_ORIGIN}/result/${id}`;

  const handleCopyVotingUrl = async () => {
    try {
      await navigator.clipboard.writeText(votingUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const controlHint =
    election.status === "CREATED"
      ? 'Click "Start Election" to begin accepting votes. This action can only be performed once.'
      : election.status === "ACTIVE"
        ? 'Voting is currently live. Click "End Election" when you are ready to close voting and tally results.'
        : 'Election has ended. Click "View Results" to calculate and inspect the round-by-round tally.';

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <Header />
      {showResult && result && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl w-96 shadow-lg text-center">
            {/* TROPHY */}
            <div className="text-4xl">🏆</div>

            <h2 className="text-lg font-semibold mt-2">
              {result.isTie ? "Election Tied" : "Election Winner"}
            </h2>

            {/* WINNER NAME */}
            <p className="text-xl font-bold mt-3">
              {result.winner ||
                (result.tiedCandidates?.length
                  ? `Tie: ${result.tiedCandidates.join(", ")}`
                  : "No winner")}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {result.totalBallots} ballots • {result.totalRounds} rounds
            </p>

            {/* SHARE LINK */}
            <div className="mt-4 text-sm text-gray-500">
              Share Public Result Link:
            </div>

            <input
              readOnly
              value={resultUrl}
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
          className="text-sm text-gray-600 hover:text-gray-900 mb-4 font-medium">
          ← Back to Elections
        </button>

        {/* TITLE + STATUS */}
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-2xl font-semibold text-gray-900">
            {election.title}
          </h1>
          <span
            className={`px-2.5 py-0.5 text-xs rounded-full font-medium ${
              election.mode === "REAL"
                ? "bg-indigo-100 text-indigo-700"
                : "bg-purple-100 text-purple-700"
            }`}>
            {election.mode === "REAL" ? "Real" : "Demo"}
          </span>
          <span className="px-2.5 py-0.5 text-xs rounded-full font-medium bg-gray-200 text-gray-700">
            {STATUS_LABELS[election.status] || election.status}
          </span>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          Manage election controls and monitor voter participation
        </p>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
            {error}
          </div>
        )}
        {feedback && (
          <div className="mt-4 p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm">
            {feedback}
          </div>
        )}

        {/* ELECTION CONTROLS (Screenshot 3 style) */}
        <div className="bg-white mt-6 p-6 rounded-2xl border shadow-sm">
          <h2 className="font-medium mb-4">Election Controls</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              disabled={busy || election.status !== "CREATED"}
              onClick={handleStart}
              className={`p-4 rounded-xl text-white flex flex-col items-center justify-center gap-1.5 font-medium transition ${
                election.status === "CREATED"
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-gray-400 cursor-not-allowed"
              }`}>
              <Play size={18} />
              <span className="text-sm">Start Election</span>
            </button>

            <button
              disabled={busy || election.status !== "ACTIVE"}
              onClick={handleStop}
              className={`p-4 rounded-xl text-white flex flex-col items-center justify-center gap-1.5 font-medium transition ${
                election.status === "ACTIVE"
                  ? "bg-orange-500 hover:bg-orange-600"
                  : "bg-gray-400 cursor-not-allowed"
              }`}>
              <StopCircle size={18} />
              <span className="text-sm">End Election</span>
            </button>

            <button
              disabled={busy || election.status !== "ENDED"}
              onClick={handleCalculateAndView}
              className={`p-4 rounded-xl text-white flex flex-col items-center justify-center gap-1.5 font-medium transition ${
                election.status === "ENDED"
                  ? "bg-indigo-600 hover:bg-indigo-700"
                  : "bg-gray-400 cursor-not-allowed"
              }`}>
              <BarChart3 size={18} />
              <span className="text-sm">
                {result ? "View Results" : "Calculate & View Results"}
              </span>
            </button>
          </div>

          <div className="mt-4 bg-blue-50 border border-blue-200 text-blue-700 rounded-xl px-4 py-3 text-xs flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0" />
            <span>{controlHint}</span>
          </div>

          {election.mode === "REAL" && election.status === "ACTIVE" && (
            <div className="mt-4 pt-4 border-t">
              <div className="text-sm font-medium text-gray-700">
                Voter Link
              </div>
              <div className="flex gap-2 mt-2">
                <input
                  readOnly
                  value={votingUrl}
                  className="flex-1 border p-2 rounded-lg text-sm bg-gray-50"
                />
                <button
                  type="button"
                  onClick={handleCopyVotingUrl}
                  className="px-3 py-2 border rounded-lg text-sm flex items-center gap-1.5 hover:bg-gray-50">
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* VOTER PROGRESS (Screenshot 3 style) */}
        <div className="bg-white mt-6 p-6 rounded-2xl border shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-medium">Voter Progress</h2>
            <span className="text-sm text-gray-600 inline-flex items-center gap-1.5">
              <Users size={15} />
              {stats.votesCast} / {stats.maxVoters} completed
            </span>
          </div>
          <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>{stats.votesCast} voters completed</span>
            <span>{remainingVoters} voters remaining</span>
          </div>
        </div>

        {/* MODE-SPECIFIC DATA INPUT (REAL VOTERS vs DEMO BALLOTS) */}
        {election.mode === "REAL" ? (
          <div className="bg-white mt-6 p-6 rounded-2xl border shadow-sm">
            <h2 className="font-medium mb-2">
              Allowed Voter IDs ({stats.votersRegistered} / {stats.maxVoters})
            </h2>
            <p className="text-xs text-gray-500 mb-3">
              Enter allowed Voter IDs separated by new lines, commas, or spaces.
            </p>
            <textarea
              rows={3}
              disabled={election.status === "ENDED"}
              value={voterIdsText}
              onChange={(e) => setVoterIdsText(e.target.value)}
              placeholder={"V101\nV102\nV103"}
              className="w-full border rounded-xl p-3 text-sm"
            />
            <button
              type="button"
              disabled={busy || election.status === "ENDED"}
              onClick={handleUploadVoters}
              className="mt-3 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm hover:bg-indigo-700 disabled:bg-gray-300">
              Add Voter IDs
            </button>

            {voterRegistry?.voters?.length > 0 && (
              <div className="mt-5 pt-4 border-t">
                <div className="text-xs font-medium text-gray-600 mb-2">
                  Registered Voters ({voterRegistry.votedCount} voted /{" "}
                  {voterRegistry.totalRegistered} registered)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-40 overflow-y-auto">
                  {voterRegistry.voters.map((v) => (
                    <div
                      key={v._id}
                      className="flex items-center justify-between border rounded-lg px-2.5 py-1.5 text-xs">
                      <span className="font-mono text-gray-800 truncate">
                        {v.voterId}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
                          v.hasVoted
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}>
                        {v.hasVoted ? "Voted" : "Pending"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white mt-6 p-6 rounded-2xl border shadow-sm">
            <h2 className="font-medium mb-2">
              Admin Demo Ballots ({stats.votesCast} / {stats.maxVoters})
            </h2>
            <p className="text-xs text-gray-500 mb-3">
              Provide one ranked ballot per line (candidate names or IDs
              separated by spaces or commas).
            </p>
            <textarea
              rows={4}
              disabled={election.status === "ENDED"}
              value={demoBallotsText}
              onChange={(e) => setDemoBallotsText(e.target.value)}
              placeholder={candidates.map((c) => c.name).join(", ")}
              className="w-full border rounded-xl p-3 text-sm font-mono"
            />
            <div className="flex items-center justify-between mt-3">
              <label className="flex items-center gap-2 text-xs text-gray-600">
                <input
                  type="checkbox"
                  checked={replaceDemo}
                  onChange={(e) => setReplaceDemo(e.target.checked)}
                />
                Replace existing demo ballots
              </label>
              <button
                type="button"
                disabled={busy || election.status === "ENDED"}
                onClick={handleUploadDemoBallots}
                className="px-4 py-2 bg-purple-600 text-white rounded-xl text-sm hover:bg-purple-700 disabled:bg-gray-300">
                Upload Demo Ballots
              </button>
            </div>
          </div>
        )}

        {/* CANDIDATES */}
        <div className="bg-white mt-6 p-6 rounded-2xl border shadow-sm">
          <h2 className="font-medium mb-4">Candidates ({candidates.length})</h2>

          <div className="space-y-3">
            {candidates.map((c, i) => (
              <div
                key={c._id}
                className="flex items-center gap-3 border p-3 rounded-xl">
                {c.photo ? (
                  <img
                    src={getAssetUrl(c.photo)}
                    alt={c.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 bg-indigo-500 text-white flex items-center justify-center rounded-full text-sm font-semibold">
                    {i + 1}
                  </div>
                )}

                <div className="flex-1">
                  <p className="font-medium">{c.name}</p>
                  <p className="text-sm text-gray-500">{c.party}</p>
                </div>

                {c.logo && (
                  <img
                    src={getAssetUrl(c.logo)}
                    alt={`${c.name} logo`}
                    className="h-8 w-8 object-contain"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
