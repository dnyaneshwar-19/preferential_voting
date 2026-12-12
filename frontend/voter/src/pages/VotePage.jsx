import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { io } from "socket.io-client";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  ShieldCheck,
  Vote,
  X,
} from "lucide-react";
import {
  API_BASE,
  getAssetUrl,
  getPublicElection,
  submitBallot,
  verifyVoter,
} from "../api/voterApi";
import { getCandidateColor } from "../utils/getCandidateColor";

function ordinal(n) {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export default function VotePage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";

  const sliderRef = useRef(null);

  // Election loading & public metadata
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [election, setElection] = useState(null);
  const [candidates, setCandidates] = useState([]);

  // Step 1: Voter verification
  const [voterId, setVoterId] = useState("");
  const [voterPassword, setVoterPassword] = useState("");
  const [voterName, setVoterName] = useState("");
  const [voterDob, setVoterDob] = useState("");
  const [customFields, setCustomFields] = useState({});
  const [verificationStatus, setVerificationStatus] = useState(""); // "" | "PENDING_APPROVAL" | "APPROVED" | "REJECTED"
  const [verifiedVoterId, setVerifiedVoterId] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState("");

  // Step 2: Ranked preferences (array of candidate _id strings or "")
  const [preferences, setPreferences] = useState([]);
  const [confirmedRanks, setConfirmedRanks] = useState({});

  // Step 3: Confirmation modal & submission receipt
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");

    getPublicElection(id, token)
      .then((data) => {
        if (!active) return;
        setElection(data.election);
        const list = data.candidates || [];
        setCandidates(list);
        setPreferences(Array(list.length).fill(""));
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, token]);

  const indexMap = useMemo(() => {
    const map = {};
    candidates.forEach((c, idx) => {
      map[c._id] = idx;
    });
    return map;
  }, [candidates]);

  const candidateById = useMemo(() => {
    const map = {};
    candidates.forEach((c) => {
      map[c._id] = c;
    });
    return map;
  }, [candidates]);

  const rankByCandidateId = useMemo(() => {
    const map = {};
    preferences.forEach((candId, idx) => {
      if (candId) map[candId] = idx + 1;
    });
    return map;
  }, [preferences]);

  const selectedSet = useMemo(
    () => new Set(preferences.filter(Boolean)),
    [preferences],
  );

  const allRanksSelected =
    candidates.length > 0 &&
    preferences.length === candidates.length &&
    preferences.every(Boolean);

  const handleVerify = async (e) => {
    e.preventDefault();
    setVerifyError("");
    const trimmed = voterId.trim();
    if (!trimmed || !voterPassword || !voterName.trim() || !voterDob) {
      setVerifyError("Please fill in Voter ID, Password, Name, and DOB.");
      return;
    }

    setVerifying(true);
    try {
      const res = await verifyVoter(id, {
        voterId: trimmed,
        password: voterPassword,
        name: voterName.trim(),
        dob: voterDob,
        customFields,
        token,
      });
      setVerifiedVoterId(res.voterId);
      setVerificationStatus(res.status || "APPROVED");
      const list = res.candidates || candidates;
      setCandidates(list);
      setPreferences(Array(list.length).fill(""));
      setConfirmedRanks({});
    } catch (err) {
      setVerifyError(err.message);
    } finally {
      setVerifying(false);
    }
  };

  useEffect(() => {
    if (verificationStatus !== "PENDING_APPROVAL" || !verifiedVoterId) return;

    const socket = io(API_BASE, { transports: ["websocket", "polling"] });
    socket.emit("join_election", id);
    socket.on("voter_verification_updated", (payload) => {
      if (
        String(payload?.electionId) === String(id) &&
        payload?.voterId === verifiedVoterId
      ) {
        setVerificationStatus(payload.status);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [id, verificationStatus, verifiedVoterId]);

  const handleSelectRank = (rankIndex, candidateId) => {
    setPreferences((prev) => {
      const next = [...prev];
      next[rankIndex] = candidateId;
      return next;
    });
    setConfirmedRanks((prev) => ({ ...prev, [rankIndex]: false }));
  };

  const handleClearRank = (rankIndex) => {
    setPreferences((prev) => {
      const next = [...prev];
      next[rankIndex] = "";
      return next;
    });
    setConfirmedRanks((prev) => ({ ...prev, [rankIndex]: false }));
  };

  const handleConfirmRank = (rankIndex) => {
    if (!preferences[rankIndex]) return;
    setConfirmedRanks((prev) => ({ ...prev, [rankIndex]: true }));
  };

  const scrollSlider = (direction) => {
    if (!sliderRef.current) return;
    sliderRef.current.scrollBy({
      left: direction * 280,
      behavior: "smooth",
    });
  };

  const handleFinalSubmit = async () => {
    setSubmitError("");
    setSubmitting(true);
    try {
      const res = await submitBallot(id, verifiedVoterId, preferences, token);
      setReceipt(res);
      setShowConfirmModal(false);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      {/* CORE THEME HEADER */}
      <header className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <Vote className="w-8 h-8" />
                <h1 className="text-2xl sm:text-3xl font-bold">
                  {election?.title || "Cast Your Vote"}
                </h1>
              </div>
              <p className="text-blue-100 text-sm">
                Preferential Voting / Ranked Choice Ballot
              </p>
            </div>

            {election && (
              <div className="flex gap-6 text-sm">
                <div>
                  <div className="text-blue-200 text-xs uppercase tracking-wide mb-1">
                    Candidates
                  </div>
                  <div className="text-xl font-bold">{candidates.length}</div>
                </div>
                <div>
                  <div className="text-blue-200 text-xs uppercase tracking-wide mb-1">
                    Status
                  </div>
                  <div className="text-xl font-bold">{election.status}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-6 py-8">
        {/* LOADING */}
        {loading && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-10 text-center text-gray-500">
            Loading election details...
          </div>
        )}

        {/* INVALID / LOAD ERROR */}
        {!loading && loadError && (
          <div className="bg-white rounded-2xl shadow-sm border border-red-200 p-8 text-center">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
            <h2 className="text-xl font-semibold text-gray-900">
              Unable to Open Ballot
            </h2>
            <p className="text-sm text-red-600 mt-2">{loadError}</p>
          </div>
        )}

        {/* GATE STATES (DEMO / CREATED / ENDED) */}
        {!loading && !loadError && election && election.mode === "DEMO" && (
          <div className="bg-white rounded-2xl shadow-sm border border-purple-200 p-8 text-center">
            <Lock className="w-10 h-10 text-purple-600 mx-auto mb-3" />
            <h2 className="text-xl font-semibold text-gray-900">
              Simulated Demo Election
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              This election is in <b>DEMO</b> mode. Ballots are provided
              directly by the administrator rather than cast via the voter
              portal.
            </p>
            {election.status === "ENDED" && (
              <button
                onClick={() => navigate(`/result/${id}`)}
                className="mt-5 px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition">
                View Results
              </button>
            )}
          </div>
        )}

        {!loading &&
          !loadError &&
          election &&
          election.mode === "REAL" &&
          election.status === "CREATED" && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
              <Lock className="w-10 h-10 text-gray-400 mx-auto mb-3" />
              <h2 className="text-xl font-semibold text-gray-900">
                Election Has Not Started Yet
              </h2>
              <p className="text-sm text-gray-500 mt-2">
                Please check back once the administrator opens voting.
              </p>
            </div>
          )}

        {!loading &&
          !loadError &&
          election &&
          election.mode === "REAL" &&
          election.status === "ENDED" && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
              <CheckCircle2 className="w-10 h-10 text-indigo-600 mx-auto mb-3" />
              <h2 className="text-xl font-semibold text-gray-900">
                Voting Has Ended
              </h2>
              <p className="text-sm text-gray-500 mt-2">
                This election is closed and no longer accepting ballots.
              </p>
              <button
                onClick={() => navigate(`/result/${id}`)}
                className="mt-5 px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold shadow hover:bg-indigo-700 transition">
                View Election Results
              </button>
            </div>
          )}

        {/* SCREEN D2: RECEIPT AFTER SUBMISSION */}
        {!loading && !loadError && receipt && (
          <div className="bg-white border-2 border-green-400 p-10 rounded-2xl text-center shadow-lg">
            <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto" />
            <h2 className="text-2xl font-bold text-green-700 mt-3">
              Vote Recorded Successfully
            </h2>
            <p className="text-gray-600 text-sm mt-2">
              Thank you for participating in <b>{election?.title}</b>.
            </p>
            <div className="mt-6 inline-block text-left bg-gray-50 border border-gray-200 rounded-xl px-5 py-3 text-sm text-gray-700 space-y-1">
              <div>
                <span className="text-gray-500">Voter ID:</span>{" "}
                <b>{receipt.voterId}</b>
              </div>
              {receipt.submittedAt && (
                <div>
                  <span className="text-gray-500">Submitted:</span>{" "}
                  <b>{new Date(receipt.submittedAt).toLocaleString()}</b>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SCREEN B: VOTER VERIFICATION */}
        {!loading &&
          !loadError &&
          !receipt &&
          election?.mode === "REAL" &&
          election?.status === "ACTIVE" &&
          !verifiedVoterId && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8 max-w-lg mx-auto">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Verify Your Voter ID
                  </h2>
                  <p className="text-xs text-gray-500">
                    Enter your assigned ID to unlock your ranked ballot
                  </p>
                </div>
              </div>

              <form onSubmit={handleVerify} className="mt-5 space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Voter ID
                  </label>
                  <input
                    type="text"
                    value={voterId}
                    onChange={(e) => setVoterId(e.target.value)}
                    placeholder="e.g. V101"
                    className="w-full mt-1.5 border border-gray-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Voter Password
                  </label>
                  <input
                    type="password"
                    value={voterPassword}
                    onChange={(e) => setVoterPassword(e.target.value)}
                    placeholder="Enter your voter password"
                    className="w-full mt-1.5 border border-gray-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={voterName}
                    onChange={(e) => setVoterName(e.target.value)}
                    placeholder="As registered by admin"
                    className="w-full mt-1.5 border border-gray-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={voterDob}
                    onChange={(e) => setVoterDob(e.target.value)}
                    className="w-full mt-1.5 border border-gray-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {(election?.requiredVoterFields || []).map((field) => (
                  <div key={field}>
                    <label className="text-sm font-medium text-gray-700">
                      {field}
                    </label>
                    <input
                      type="text"
                      value={customFields[field] || ""}
                      onChange={(e) =>
                        setCustomFields((prev) => ({
                          ...prev,
                          [field]: e.target.value,
                        }))
                      }
                      placeholder={`Enter ${field}`}
                      className="w-full mt-1.5 border border-gray-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                ))}

                {verifyError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{verifyError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={verifying}
                  className="w-full py-2.5 bg-indigo-600 text-white rounded-xl font-semibold shadow hover:bg-indigo-700 transition disabled:opacity-50">
                  {verifying ? "Verifying..." : "Verify & Request Approval"}
                </button>
              </form>
            </div>
          )}

        {/* WAITING FOR ADMIN APPROVAL */}
        {!loading &&
          !loadError &&
          !receipt &&
          election?.mode === "REAL" &&
          election?.status === "ACTIVE" &&
          verifiedVoterId &&
          verificationStatus === "PENDING_APPROVAL" && (
            <div className="bg-white rounded-2xl shadow-sm border border-amber-200 p-8 max-w-lg mx-auto text-center">
              <Clock className="w-10 h-10 text-amber-500 mx-auto mb-3 animate-pulse" />
              <h2 className="text-xl font-semibold text-gray-900">
                Waiting for Admin Approval
              </h2>
              <p className="text-sm text-gray-600 mt-2">
                Your details for <b>{verifiedVoterId}</b> matched. Please wait
                while the administrator approves your verification request.
              </p>
              <p className="text-xs text-gray-400 mt-3">
                Your ballot will unlock automatically once approved.
              </p>
            </div>
          )}

        {/* REJECTED BY ADMIN */}
        {!loading &&
          !loadError &&
          !receipt &&
          election?.mode === "REAL" &&
          election?.status === "ACTIVE" &&
          verifiedVoterId &&
          verificationStatus === "REJECTED" && (
            <div className="bg-white rounded-2xl shadow-sm border border-red-200 p-8 max-w-lg mx-auto text-center">
              <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
              <h2 className="text-xl font-semibold text-gray-900">
                Verification Rejected
              </h2>
              <p className="text-sm text-red-600 mt-2">
                The administrator rejected your verification request.
              </p>
              <button
                type="button"
                onClick={() => {
                  setVerifiedVoterId("");
                  setVerificationStatus("");
                }}
                className="mt-5 px-5 py-2 border rounded-xl text-sm font-medium hover:bg-gray-50">
                Try Again
              </button>
            </div>
          )}

        {/* SCREEN C: SLIDING CANDIDATE CARDS + RANKED PREFERENCE BOXES */}
        {!loading &&
          !loadError &&
          !receipt &&
          election?.mode === "REAL" &&
          election?.status === "ACTIVE" &&
          verifiedVoterId &&
          verificationStatus === "APPROVED" && (
            <div className="space-y-6">
              {/* Verified Banner */}
              <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-2xl px-5 py-3.5 flex items-center justify-between flex-wrap gap-2 text-sm">
                <span>
                  Verified Voter: <b>{verifiedVoterId}</b>
                </span>
                <span className="text-xs text-blue-700">
                  Rank all {candidates.length} candidates from 1st to{" "}
                  {ordinal(candidates.length)} preference
                </span>
              </div>

              {/* Horizontal Sliding Candidate Cards */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      Candidates
                    </h2>
                    <p className="text-xs text-gray-500">
                      Review candidate profiles before ranking
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => scrollSlider(-1)}
                      aria-label="Scroll candidates left"
                      className="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600">
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollSlider(1)}
                      aria-label="Scroll candidates right"
                      className="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div
                  ref={sliderRef}
                  className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory">
                  {candidates.map((c) => {
                    const color = getCandidateColor(c._id, indexMap);
                    const assignedRank = rankByCandidateId[c._id];

                    return (
                      <div
                        key={c._id}
                        className={`min-w-[210px] max-w-[210px] snap-start rounded-2xl border p-4 flex flex-col items-center text-center transition ${
                          assignedRank
                            ? "border-indigo-400 bg-indigo-50/40"
                            : "border-gray-200 bg-white"
                        }`}>
                        <div className="w-full flex justify-between items-start mb-2">
                          {c.logo ? (
                            <img
                              src={getAssetUrl(c.logo)}
                              alt={`${c.name} logo`}
                              className="w-7 h-7 object-contain rounded"
                            />
                          ) : (
                            <span className="w-7 h-7" />
                          )}

                          {assignedRank && (
                            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-indigo-600 text-white">
                              #{assignedRank}
                            </span>
                          )}
                        </div>

                        {c.photo ? (
                          <img
                            src={getAssetUrl(c.photo)}
                            alt={c.name}
                            className="w-16 h-16 rounded-full object-cover border-2"
                            style={{ borderColor: color }}
                          />
                        ) : (
                          <div
                            className="w-16 h-16 rounded-full text-white flex items-center justify-center text-xl font-bold"
                            style={{ backgroundColor: color }}>
                            {c.name[0]?.toUpperCase()}
                          </div>
                        )}

                        <h3 className="font-semibold text-gray-900 mt-3 text-sm">
                          {c.name}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {c.party || "Independent"}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Ranked Preference Boxes */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-1">
                  Your Ranked Preferences
                </h2>
                <p className="text-xs text-gray-500 mb-4">
                  Each candidate can only be selected once. Use ✓ to confirm or
                  ✕ to clear a row.
                </p>

                <div className="space-y-3">
                  {preferences.map((selectedId, rankIdx) => {
                    const isConfirmed = Boolean(confirmedRanks[rankIdx]);
                    const availableOptions = candidates.filter(
                      (c) => c._id === selectedId || !selectedSet.has(c._id),
                    );

                    return (
                      <div
                        key={rankIdx}
                        className={`flex items-center gap-3 p-3 rounded-xl border transition ${
                          isConfirmed
                            ? "border-green-300 bg-green-50/40"
                            : "border-gray-200 bg-white"
                        }`}>
                        <div className="w-24 shrink-0 text-sm font-semibold text-gray-700">
                          {ordinal(rankIdx + 1)} Choice
                        </div>

                        <select
                          value={selectedId}
                          disabled={isConfirmed}
                          onChange={(e) =>
                            handleSelectRank(rankIdx, e.target.value)
                          }
                          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white disabled:bg-gray-100">
                          <option value="">Select candidate...</option>
                          {availableOptions.map((c) => (
                            <option key={c._id} value={c._id}>
                              {c.name}
                              {c.party ? ` (${c.party})` : ""}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          disabled={!selectedId || isConfirmed}
                          onClick={() => handleConfirmRank(rankIdx)}
                          title="Confirm preference"
                          className={`p-2 rounded-lg border transition ${
                            isConfirmed
                              ? "bg-green-600 border-green-600 text-white"
                              : selectedId
                                ? "border-green-500 text-green-600 hover:bg-green-50"
                                : "border-gray-200 text-gray-300 cursor-not-allowed"
                          }`}>
                          <Check className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          disabled={!selectedId}
                          onClick={() => handleClearRank(rankIdx)}
                          title="Clear preference"
                          className={`p-2 rounded-lg border transition ${
                            selectedId
                              ? "border-red-300 text-red-600 hover:bg-red-50"
                              : "border-gray-200 text-gray-300 cursor-not-allowed"
                          }`}>
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    disabled={!allRanksSelected}
                    onClick={() => {
                      setSubmitError("");
                      setShowConfirmModal(true);
                    }}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold shadow hover:bg-indigo-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed">
                    Review & Submit Ballot
                  </button>
                </div>
              </div>
            </div>
          )}
      </main>

      {/* SCREEN D1: CONFIRMATION MODAL */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900">
              Confirm Your Ballot
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Once submitted, your vote cannot be changed.
            </p>

            <div className="mt-4 space-y-2 max-h-72 overflow-y-auto">
              {preferences.map((candId, idx) => {
                const cand = candidateById[candId];
                return (
                  <div
                    key={candId}
                    className="flex items-center justify-between border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm">
                    <span className="font-semibold text-indigo-600">
                      #{idx + 1}
                    </span>
                    <span className="font-medium text-gray-900">
                      {cand?.name}
                    </span>
                    <span className="text-xs text-gray-500">
                      {cand?.party || "Independent"}
                    </span>
                  </div>
                );
              })}
            </div>

            {submitError && (
              <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">
                {submitError}
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-2.5 border border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-50">
                Edit Choices
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleFinalSubmit}
                className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50">
                {submitting ? "Submitting..." : "Confirm & Submit"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="max-w-5xl w-full mx-auto px-6 py-6 border-t border-gray-200 text-center text-xs text-gray-500">
        {election && <p>Election ID: {election._id}</p>}
        <p className="mt-1">Preferential Voting / Ranked Choice Voting System</p>
      </footer>
    </div>
  );
}
