import Header from "../components/Header";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { addCandidate, createElection } from "../api/electionApi";

const emptyCandidate = () => ({
  name: "",
  party: "",
  logo: null,
  photo: null,
  logoFile: null,
  photoFile: null,
});

export default function CreateElection() {
  const [mode, setMode] = useState("REAL");
  const [candidates, setCandidates] = useState([
    emptyCandidate(),
    emptyCandidate(),
  ]);
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [voters, setVoters] = useState("");
  const [category, setCategory] = useState("");
  const [customFieldInput, setCustomFieldInput] = useState("");
  const [requiredVoterFields, setRequiredVoterFields] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const addCustomField = () => {
    const trimmed = customFieldInput.trim();
    if (!trimmed || requiredVoterFields.includes(trimmed)) return;
    setRequiredVoterFields([...requiredVoterFields, trimmed]);
    setCustomFieldInput("");
  };

  const removeCustomField = (field) => {
    setRequiredVoterFields(requiredVoterFields.filter((f) => f !== field));
  };

  // Add Candidate
  const addCandidateRow = () => {
    setCandidates([...candidates, emptyCandidate()]);
  };

  // Remove Candidate
  const removeCandidate = (index) => {
    if (candidates.length === 1) return;
    setCandidates(candidates.filter((_, i) => i !== index));
  };

  // Update Candidate Fields
  const updateCandidate = (index, field, value) => {
    const updated = [...candidates];
    updated[index][field] = value;
    setCandidates(updated);
  };

  // Image Upload Preview + retain File for multipart upload
  const handleImageUpload = (index, field, file) => {
    if (!file) return;
    const updated = [...candidates];
    updated[index][field] = URL.createObjectURL(file);
    updated[index][`${field}File`] = file;
    setCandidates(updated);
  };

  // Submit Handler
  const handleSubmit = async () => {
    setError("");
    if (!name.trim()) {
      setError("Election name is required");
      return;
    }

    const maxVoters = Number(voters);
    if (!Number.isInteger(maxVoters) || maxVoters < 1) {
      setError("Number of voters must be a positive integer");
      return;
    }

    const validCandidates = candidates.filter((c) => c.name.trim());
    if (validCandidates.length < 2) {
      setError("At least 2 named candidates are required");
      return;
    }

    setSubmitting(true);
    try {
      const created = await createElection({
        title: name.trim(),
        mode,
        maxVoters,
        category: category.trim(),
        requiredVoterFields: mode === "REAL" ? requiredVoterFields : [],
      });

      for (const candidate of validCandidates) {
        await addCandidate(created._id, candidate);
      }

      navigate(`/election/${created._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Header />

      <div className="p-6 max-w-3xl mx-auto">
        {/* HEADER */}
        <h1 className="text-2xl font-semibold">Create New Election</h1>
        <p className="text-gray-500 text-sm">
          Set up a new preferential voting election
        </p>

        {/* FORM */}
        <div className="bg-white mt-6 p-6 rounded-2xl shadow-sm space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-600 text-sm">
              {error}
            </div>
          )}

          {/* Election Name */}
          <div>
            <label className="text-sm font-medium">Election Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter election name"
              className="w-full mt-2 border rounded-xl p-2"
            />
          </div>

          {/* MODE */}
          <div>
            <label className="text-sm font-medium">Mode Selection</label>

            <div className="flex gap-4 mt-2">
              <button
                type="button"
                onClick={() => setMode("REAL")}
                className={`flex-1 p-4 rounded-xl border ${
                  mode === "REAL" ? "border-indigo-600 bg-indigo-50" : ""
                }`}>
                <p className="font-medium">Real</p>
                <p className="text-xs text-gray-500">Live voting</p>
              </button>

              <button
                type="button"
                onClick={() => setMode("DEMO")}
                className={`flex-1 p-4 rounded-xl border ${
                  mode === "DEMO" ? "border-indigo-600 bg-indigo-50" : ""
                }`}>
                <p className="font-medium">Demo</p>
                <p className="text-xs text-gray-500">Simulated voting</p>
              </button>
            </div>
          </div>

          {/* VOTERS */}
          <div>
            <label className="text-sm font-medium">Number of Voters</label>
            <input
              type="number"
              min="1"
              value={voters}
              onChange={(e) => setVoters(e.target.value)}
              placeholder="Enter number of voters"
              className="w-full mt-2 border rounded-xl p-2"
            />
          </div>

          {/* ELECTION CATEGORY & DYNAMIC VOTER FIELDS (REAL MODE) */}
          {mode === "REAL" && (
            <div className="border rounded-xl p-4 space-y-3 bg-gray-50/60">
              <div>
                <label className="text-sm font-medium">
                  Election Category (optional)
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. College Council, Political, Society..."
                  className="w-full mt-1.5 border rounded-xl p-2 bg-white text-sm"
                />
              </div>

              <div>
                <label className="text-sm font-medium">
                  Custom Required Voter Fields
                </label>
                <p className="text-xs text-gray-500 mt-0.5">
                  Compulsory fields: <b>voterId, name, dob, photo, password</b>.
                  Add any extra fields required for this election:
                </p>

                <div className="flex gap-2 mt-2">
                  <input
                    type="text"
                    value={customFieldInput}
                    onChange={(e) => setCustomFieldInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomField();
                      }
                    }}
                    placeholder="e.g. studentId or aadhaarNumber"
                    className="flex-1 border rounded-xl p-2 bg-white text-sm"
                  />
                  <button
                    type="button"
                    onClick={addCustomField}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm hover:bg-indigo-700">
                    + Add Field
                  </button>
                </div>

                {requiredVoterFields.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {requiredVoterFields.map((field) => (
                      <span
                        key={field}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">
                        {field}
                        <button
                          type="button"
                          onClick={() => removeCustomField(field)}
                          className="text-indigo-500 hover:text-indigo-900">
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* CANDIDATES */}
          <div>
            <h2 className="font-medium">Candidates</h2>

            {candidates.map((c, i) => (
              <div
                key={i}
                className="border p-4 mt-3 rounded-xl space-y-3 relative">
                {/* REMOVE BUTTON */}
                {candidates.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeCandidate(i)}
                    className="absolute top-2 right-2 text-red-500 text-sm">
                    ✕
                  </button>
                )}

                {/* NAME */}
                <input
                  placeholder="Candidate Name"
                  value={c.name}
                  onChange={(e) => updateCandidate(i, "name", e.target.value)}
                  className="w-full border p-2 rounded-lg"
                />

                {/* PARTY */}
                <input
                  placeholder="Party Name (optional)"
                  value={c.party}
                  onChange={(e) => updateCandidate(i, "party", e.target.value)}
                  className="w-full border p-2 rounded-lg"
                />

                {/* UPLOADS */}
                <div className="flex gap-4">
                  {/* LOGO */}
                  <label className="flex-1 border-dashed border p-4 text-center text-sm text-gray-400 rounded-xl cursor-pointer">
                    {c.logo ? (
                      <img src={c.logo} alt="logo" className="h-16 mx-auto" />
                    ) : (
                      "Upload Logo"
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload(i, "logo", e.target.files[0])
                      }
                    />
                  </label>

                  {/* PHOTO */}
                  <label className="flex-1 border-dashed border p-4 text-center text-sm text-gray-400 rounded-xl cursor-pointer">
                    {c.photo ? (
                      <img
                        src={c.photo}
                        alt="photo"
                        className="h-16 mx-auto rounded-full object-cover"
                      />
                    ) : (
                      "Upload Photo"
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload(i, "photo", e.target.files[0])
                      }
                    />
                  </label>
                </div>
              </div>
            ))}

            {/* ADD BUTTON */}
            <button
              type="button"
              onClick={addCandidateRow}
              className="w-full mt-3 border-dashed border py-2 rounded-xl hover:bg-gray-50">
              + Add Candidate
            </button>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="px-4 py-2 border rounded-xl">
              Cancel
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50">
              {submitting ? "Creating..." : "Create Election"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
