import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Lock,
  Upload,
  UserPlus,
} from "lucide-react";
import { getPublicElection, registerVoter } from "../api/voterApi";

export default function RegisterPage() {
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [election, setElection] = useState(null);

  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [customFields, setCustomFields] = useState({});

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [receipt, setReceipt] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    getPublicElection(id)
      .then((data) => {
        if (active) setElection(data.election);
      })
      .catch((err) => {
        if (active) setLoadError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handlePhotoChange = (file) => {
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (!name.trim() || !dob || !photoFile || !password) {
      setSubmitError("Name, Date of Birth, Photo, and Password are required.");
      return;
    }

    if (password.length < 4) {
      setSubmitError("Password must be at least 4 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setSubmitError("Passwords do not match.");
      return;
    }

    for (const field of election?.requiredVoterFields || []) {
      if (!String(customFields[field] || "").trim()) {
        setSubmitError(`Please fill in "${field}".`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await registerVoter(id, {
        name,
        dob,
        password,
        photoFile,
        customFields,
      });
      setReceipt(res);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyId = async () => {
    if (!receipt?.voterId) return;
    try {
      await navigator.clipboard.writeText(receipt.voterId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      <header className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <div className="flex items-center gap-3 mb-1">
            <UserPlus className="w-8 h-8" />
            <h1 className="text-2xl sm:text-3xl font-bold">
              {election?.title || "Voter Registration"}
            </h1>
          </div>
          <p className="text-blue-100 text-sm">
            {election?.category
              ? `${election.category} • Voter Self-Registration`
              : "Preferential Voting System • Voter Self-Registration"}
          </p>
        </div>
      </header>

      <main className="flex-1 w-full max-w-lg mx-auto px-6 py-8">
        {loading && (
          <div className="bg-white rounded-2xl shadow-sm border p-8 text-center text-gray-500">
            Loading registration form...
          </div>
        )}

        {!loading && loadError && (
          <div className="bg-white rounded-2xl shadow-sm border border-red-200 p-8 text-center">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
            <p className="text-sm text-red-600">{loadError}</p>
          </div>
        )}

        {!loading && !loadError && election && election.mode === "DEMO" && (
          <div className="bg-white rounded-2xl shadow-sm border border-purple-200 p-8 text-center">
            <Lock className="w-10 h-10 text-purple-600 mx-auto mb-3" />
            <h2 className="text-lg font-semibold">Demo Election</h2>
            <p className="text-sm text-gray-600 mt-2">
              Voter registration is disabled for DEMO elections.
            </p>
          </div>
        )}

        {!loading && !loadError && election && election.status === "ENDED" && (
          <div className="bg-white rounded-2xl shadow-sm border p-8 text-center">
            <Lock className="w-10 h-10 text-gray-400 mx-auto mb-3" />
            <h2 className="text-lg font-semibold">Registration Closed</h2>
            <p className="text-sm text-gray-500 mt-2">
              This election has already ended.
            </p>
          </div>
        )}

        {!loading && !loadError && receipt && (
          <div className="bg-white border-2 border-green-400 p-8 rounded-2xl text-center shadow-lg">
            <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto" />
            <h2 className="text-2xl font-bold text-green-700 mt-3">
              Registration Complete
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Save your auto-generated Voter ID below. You will need it along
              with your chosen password when voting.
            </p>

            <div className="mt-5 bg-gray-50 border rounded-xl p-4 flex items-center justify-between gap-2">
              <div className="text-left">
                <div className="text-xs text-gray-500">Your Voter ID</div>
                <div className="text-xl font-bold font-mono text-indigo-700">
                  {receipt.voterId}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyId}
                className="px-3 py-2 border rounded-xl text-xs font-medium bg-white hover:bg-gray-50 flex items-center gap-1.5">
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3 mt-4">
              Status: <b>Pending Admin Approval</b>. Once the admin approves your
              registration, you can cast your vote using the election voting
              link.
            </p>
          </div>
        )}

        {!loading &&
          !loadError &&
          !receipt &&
          election?.mode === "REAL" &&
          election?.status !== "ENDED" && (
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl shadow-sm border p-6 sm:p-8 space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Enter Your Details
              </h2>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full mt-1.5 border rounded-xl px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  required
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full mt-1.5 border rounded-xl px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Photo (JPEG, PNG, WebP) *
                </label>
                <label className="mt-1.5 flex items-center justify-center gap-3 border-dashed border-2 rounded-xl p-4 cursor-pointer hover:bg-gray-50 text-sm text-gray-500">
                  {photoPreview ? (
                    <img
                      src={photoPreview}
                      alt="Preview"
                      className="w-16 h-16 rounded-full object-cover border"
                    />
                  ) : (
                    <>
                      <Upload size={18} />
                      <span>Upload Your Photo</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handlePhotoChange(e.target.files[0])}
                  />
                </label>
              </div>

              {(election.requiredVoterFields || []).map((field) => (
                <div key={field}>
                  <label className="text-sm font-medium text-gray-700">
                    {field} *
                  </label>
                  <input
                    type="text"
                    required
                    value={customFields[field] || ""}
                    onChange={(e) =>
                      setCustomFields((prev) => ({
                        ...prev,
                        [field]: e.target.value,
                      }))
                    }
                    placeholder={`Enter ${field}`}
                    className="w-full mt-1.5 border rounded-xl px-3.5 py-2 text-sm"
                  />
                </div>
              ))}

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Choose Your Voting Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 4 characters"
                  className="w-full mt-1.5 border rounded-xl px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full mt-1.5 border rounded-xl px-3.5 py-2 text-sm"
                />
              </div>

              {submitError && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-indigo-600 text-white rounded-xl font-semibold shadow hover:bg-indigo-700 transition disabled:opacity-50">
                {submitting ? "Registering..." : "Register & Get Voter ID"}
              </button>
            </form>
          )}
      </main>
    </div>
  );
}
