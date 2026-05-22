import Header from "../components/Header";
import { useState } from "react";
import { saveElection } from "../utils/storage";
import { useNavigate } from "react-router-dom";

export default function CreateElection() {
  const [mode, setMode] = useState("real");
  const [candidates, setCandidates] = useState([
    { name: "", party: "", logo: null, photo: null },
  ]);
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [voters, setVoters] = useState("");
  // ➕ Add Candidate
  const addCandidate = () => {
    setCandidates([
      ...candidates,
      { name: "", party: "", logo: null, photo: null },
    ]);
  };

  // ❌ Remove Candidate
  const removeCandidate = (index) => {
    if (candidates.length === 1) return;
    const updated = candidates.filter((_, i) => i !== index);
    setCandidates(updated);
  };

  // ✏️ Update Candidate Fields
  const updateCandidate = (index, field, value) => {
    const updated = [...candidates];
    updated[index][field] = value;
    setCandidates(updated);
  };

  // 🖼 Image Upload Preview
  const handleImageUpload = (index, field, file) => {
    if (!file) return;
    const updated = [...candidates];
    updated[index][field] = URL.createObjectURL(file);
    setCandidates(updated);
  };

  // ✅ Submit Handler
  const handleSubmit = () => {
    if (!name) {
      alert("Election name is required");
      return;
    }
    if (!candidates[0].name) {
      alert("At least one candidate is required");
      return;
    }

    const newElection = {
      id: Date.now().toString(),
      name, // (we'll fix input later)
      mode,
      status: "not_started",
      votersCompleted: 0,
      numberOfVoters: Number(voters),
      createdAt: new Date().toISOString(),
      candidates,
    };

    saveElection(newElection);

    alert("Election Created ✅");

    navigate("/"); // go back to dashboard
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
                onClick={() => setMode("real")}
                className={`flex-1 p-4 rounded-xl border ${
                  mode === "real" ? "border-indigo-600 bg-indigo-50" : ""
                }`}>
                <p className="font-medium">Real</p>
                <p className="text-xs text-gray-500">Live voting</p>
              </button>

              <button
                type="button"
                onClick={() => setMode("demo")}
                className={`flex-1 p-4 rounded-xl border ${
                  mode === "demo" ? "border-indigo-600 bg-indigo-50" : ""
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
              value={voters}
              onChange={(e) => setVoters(e.target.value)}
              placeholder="Enter number of voters"
              className="w-full mt-2 border rounded-xl p-2"
            />
          </div>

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
                      <img src={c.logo} className="h-16 mx-auto" />
                    ) : (
                      "Upload Logo"
                    )}
                    <input
                      type="file"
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
                        className="h-16 mx-auto rounded-full"
                      />
                    ) : (
                      "Upload Photo"
                    )}
                    <input
                      type="file"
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
              onClick={addCandidate}
              className="w-full mt-3 border-dashed border py-2 rounded-xl hover:bg-gray-50">
              + Add Candidate
            </button>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex justify-end gap-3">
            <button className="px-4 py-2 border rounded-xl">Cancel</button>
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700">
              Create Election
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
