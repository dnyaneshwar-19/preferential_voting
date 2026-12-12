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
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  approveAllVoters,
  approveVoter,
  calculateResult,
  deleteElection,
  getAssetUrl,
  getElectionDetail,
  getResult,
  getVoters,
  rejectVoter,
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

const PUBLIC_ORIGIN =
  import.meta.env.VITE_VOTER_URL || window.location.origin;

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

  // Delete confirmation modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");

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

  // Auto-refresh pending approvals & turnout while election is ACTIVE
  useEffect(() => {
    if (detail?.election?.status !== "ACTIVE") return;
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [detail?.election?.status, load]);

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

  const handleApproveAll = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await approveAllVoters(id);
      setFeedback(`Approved ${res.approvedCount} pending voters.`);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleApproveVoter = async (voterId) => {
    setBusy(true);
    setError("");
    try {
      await approveVoter(id, voterId);
      setFeedback(`Approved voter ${voterId}.`);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleRejectVoter = async (voterId) => {
    setBusy(true);
    setError("");
    try {
      await rejectVoter(id, voterId);
      setFeedback(`Rejected voter ${voterId}.`);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDelete = async (e) => {
    e.preventDefault();
    setDeleteError("");
    setBusy(true);
    try {
      await deleteElection(id, deletePassword);
      navigate("/");
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const registerUrl = `${PUBLIC_ORIGIN}/register/${id}`;

  const votingUrl = election.votingToken
    ? `${PUBLIC_ORIGIN}/vote/${id}?token=${election.votingToken}`
    : `${PUBLIC_ORIGIN}/vote/${id}`;

  const resultUrl = `${PUBLIC_ORIGIN}/result/${id}`;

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
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <form
            onSubmit={handleConfirmDelete}
            className="bg-white p-6 rounded-2xl w-full max-w-md shadow-lg">
            <h2 className="text-lg font-semibold text-red-600">
              Delete Election
            </h2>
            <p className="text-xs text-gray-600 mt-1">
              This permanently deletes <b>{election.title}</b> and all its
              candidates, voters, ballots, and results. Enter your admin
              password to confirm:
            </p>
            <input
              type="password"
              required
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full mt-4 border rounded-xl p-2.5 text-sm"
            />
            {deleteError && (
              <div className="mt-3 p-2.5 rounded-xl bg-red-50 text-red-600 text-xs">
                {deleteError}
              </div>
            )}
            <div className="flex gap-2 mt-5">
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeletePassword("");
                  setDeleteError("");
                }}
                className="flex-1 border py-2 rounded-xl text-sm">
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="flex-1 bg-red-600 text-white py-2 rounded-xl text-sm font-medium hover:bg-red-700 disabled:opacity-50">
                {busy ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </form>
        </div>
      )}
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
        {/* BACK + DELETE */}
        <div className="flex justify-between items-center mb-4">
          <button
            onClick={() => navigate("/")}
            className="text-sm text-gray-600 hover:text-gray-900 font-medium">
            ← Back to Elections
          </button>
          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="text-xs px-3 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 flex items-center gap-1.5">
            <Trash2 size={14} />
            Delete Election
          </button>
        </div>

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

          {election.mode === "REAL" && (
            <div className="mt-4 pt-4 border-t space-y-3">
              <div>
                <div className="text-sm font-medium text-gray-700">
                  Voter Self-Registration Link
                </div>
                <div className="flex gap-2 mt-1.5">
                  <input
                    readOnly
                    value={registerUrl}
                    className="flex-1 border p-2 rounded-lg text-sm bg-gray-50"
                  />
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(registerUrl)}
                    className="px-3 py-2 border rounded-lg text-sm flex items-center gap-1.5 hover:bg-gray-50">
                    <Copy size={15} />
                    Copy
                  </button>
                </div>
              </div>

              {election.status === "ACTIVE" && (
                <div>
                  <div className="text-sm font-medium text-gray-700">
                    Voter Link
                  </div>
                  <div className="flex gap-2 mt-1.5">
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
          <div className="bg-white mt-6 p-6 rounded-2xl border shadow-sm space-y-5">
            <div>
              <h2 className="font-medium mb-1">
                Allowed Voters ({stats.votersRegistered} / {stats.maxVoters})
              </h2>
              <p className="text-xs text-gray-500 mb-2">
                Paste one voter per line (comma or tab-separated):{" "}
                <code className="bg-gray-100 px-1.5 py-0.5 rounded">
                  voterId, name, dob, photo, password
                  {(election.requiredVoterFields || []).length > 0
                    ? `, ${election.requiredVoterFields.join(", ")}`
                    : ""}
                </code>
              </p>
              <textarea
                rows={4}
                disabled={election.status === "ENDED"}
                value={voterIdsText}
                onChange={(e) => setVoterIdsText(e.target.value)}
                placeholder={`V101, Alice Smith, 2002-05-14, https://example.com/a.jpg, pass123${
                  (election.requiredVoterFields || []).length > 0
                    ? `, ${election.requiredVoterFields.map((f) => `<${f}>`).join(", ")}`
                    : ""
                }`}
                className="w-full border rounded-xl p-3 text-sm font-mono"
              />
              <button
                type="button"
                disabled={busy || election.status === "ENDED"}
                onClick={handleUploadVoters}
                className="mt-3 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm hover:bg-indigo-700 disabled:bg-gray-300">
                Upload Voters
              </button>
            </div>

            {/* PENDING ADMIN APPROVAL QUEUE */}
            {voterRegistry?.voters?.some(
              (v) => v.verificationStatus === "PENDING_APPROVAL",
            ) && (
              <div className="pt-4 border-t">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-amber-700">
                    Pending Verification Requests (
                    {voterRegistry.pendingApprovalCount})
                  </h3>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleApproveAll}
                    className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 flex items-center gap-1">
                    <Check size={14} /> Approve All
                  </button>
                </div>
                <div className="space-y-2.5">
                  {voterRegistry.voters
                    .filter((v) => v.verificationStatus === "PENDING_APPROVAL")
                    .map((v) => (
                      <div
                        key={v._id}
                        className="flex items-center justify-between flex-wrap gap-3 border border-amber-200 bg-amber-50/50 rounded-xl p-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={getAssetUrl(v.photo)}
                            alt={v.name}
                            className="w-10 h-10 rounded-full object-cover border"
                          />
                          <div className="text-xs">
                            <p className="font-semibold text-gray-900">
                              {v.name}{" "}
                              <span className="font-mono text-gray-500">
                                ({v.voterId})
                              </span>
                            </p>
                            <p className="text-gray-600">
                              DOB: {v.dob}
                              {Object.entries(v.customFields || {}).map(
                                ([k, val]) => ` • ${k}: ${val}`,
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleApproveVoter(v.voterId)}
                            className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 flex items-center gap-1">
                            <Check size={14} /> Approve
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleRejectVoter(v.voterId)}
                            className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-medium hover:bg-red-700 flex items-center gap-1">
                            <X size={14} /> Reject
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {voterRegistry?.voters?.length > 0 && (
              <div className="pt-4 border-t">
                <div className="text-xs font-medium text-gray-600 mb-2">
                  Registered Voters ({voterRegistry.votedCount} voted /{" "}
                  {voterRegistry.totalRegistered} registered)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                  {voterRegistry.voters.map((v) => (
                    <div
                      key={v._id}
                      className="flex items-center justify-between border rounded-lg px-2.5 py-1.5 text-xs">
                      <span className="font-mono text-gray-800 truncate">
                        {v.voterId} — {v.name}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium shrink-0 ${
                          v.hasVoted
                            ? "bg-green-100 text-green-700"
                            : v.verificationStatus === "APPROVED"
                              ? "bg-blue-100 text-blue-700"
                              : v.verificationStatus === "PENDING_APPROVAL"
                                ? "bg-amber-100 text-amber-700"
                                : v.verificationStatus === "REJECTED"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-gray-100 text-gray-500"
                        }`}>
                        {v.hasVoted
                          ? "Voted"
                          : v.verificationStatus === "APPROVED"
                            ? "Approved"
                            : v.verificationStatus === "PENDING_APPROVAL"
                              ? "Pending"
                              : v.verificationStatus === "REJECTED"
                                ? "Rejected"
                                : "Registered"}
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
