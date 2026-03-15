import { useState } from "react";
import VoteBar from "./VoteBar";
import CandidatePill from "./CandidatePill";
import { AlertTriangle, UserX, ArrowRightLeft } from "lucide-react";

export default function RoundCard({ round }) {
  const [showTie, setShowTie] = useState(false);
  const [showTiebreak, setShowTiebreak] = useState(false);
  const [showRedistribution, setShowRedistribution] = useState(false);

  if (!round) return null;

  const votes = Object.values(round.votes || {});
  const maxVotes = votes.length ? Math.max(...votes) : 0;

  return (
    <div className="bg-white p-6 rounded-xl shadow-md mb-6 border border-gray-200">
      {/* Round Title */}
      <h2 className="text-xl font-bold mb-4">Round {round.round}</h2>

      {/* Vote Bars */}
      {Object.entries(round.votes || {}).map(([c, v]) => (
        <VoteBar
          key={c}
          candidate={c}
          votes={v}
          maxVotes={maxVotes}
          color={candidateColors[c]}
        />
      ))}

      {/* Tie Detection */}
      {round.tie && round.tie.length > 0 && (
        <div className="mt-6">
          <button
            onClick={() => setShowTie(!showTie)}
            className="flex items-center gap-2 text-yellow-700 font-semibold">
            <AlertTriangle size={18} />
            Tie Detected
          </button>

          {showTie && (
            <div className="mt-3 flex gap-3 flex-wrap">
              {round.tie.map((c) => (
                <CandidatePill
                  key={c}
                  candidate={c}
                  color={candidateColors[c]}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tiebreak Results */}
      {round.tiebreak && round.tiebreak.length > 0 && (
        <div className="mt-6">
          <button
            onClick={() => setShowTiebreak(!showTiebreak)}
            className="text-amber-700 font-semibold">
            Tiebreak Result
          </button>

          {showTiebreak &&
            round.tiebreak.map((tb, i) => {
              const counts = tb.counts || {};
              const max = Math.max(...Object.values(counts));

              return (
                <div key={i} className="mt-4">
                  {/* Preference Label */}
                  <p className="text-sm text-gray-600 mb-2 font-medium">
                    Tiebreak by {tb.pref} preference
                  </p>

                  {/* Bars */}
                  {Object.entries(counts).map(([candidate, votes]) => (
                    <VoteBar
                      key={candidate}
                      candidate={candidate}
                      votes={votes}
                      maxVotes={max}
                      color={candidateColors[candidate]}
                    />
                  ))}
                </div>
              );
            })}
        </div>
      )}

      {/* Eliminated Candidate */}
      {round.eliminated && (
        <div className="mt-6 text-red-600 flex items-center gap-2 font-semibold">
          <UserX size={18} />
          Candidate Eliminated: {round.eliminated}
        </div>
      )}

      {/* Vote Redistribution */}
      {round.redistribution && (
        <div className="mt-6">
          <button
            onClick={() => setShowRedistribution(!showRedistribution)}
            className="flex items-center gap-2 text-blue-600 font-semibold">
            <ArrowRightLeft size={18} />
            Vote Redistribution
          </button>

          {showRedistribution && (
            <div className="mt-3 bg-blue-50 border border-blue-200 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">
                Votes from <b>{round.redistribution.from}</b> redistributed
              </p>

              {Object.entries(round.redistribution.to || {}).map(
                ([candidate, votes]) => (
                  <div
                    key={candidate}
                    className="flex items-center gap-3 text-sm mb-1">
                    <span className="font-semibold">
                      {round.redistribution.from}
                    </span>

                    <span>→</span>

                    <span
                      className="px-2 py-1 rounded-full text-white text-xs"
                      style={{ backgroundColor: candidateColors[candidate] }}>
                      {candidate}
                    </span>

                    <span className="text-green-600 font-semibold">
                      +{votes}
                    </span>
                  </div>
                ),
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const candidateColors = {
  A: "#3B82F6",
  B: "#A855F7",
  C: "#10B981",
  D: "#F97316",
  E: "#EC4899",
};
