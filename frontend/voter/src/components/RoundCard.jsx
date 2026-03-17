import { useState } from "react";
import { getCandidateColor } from "../utils/getCandidateColor";
import VoteBar from "./VoteBar";
import CandidatePill from "./CandidatePill";
import { AlertTriangle, UserX, ArrowRightLeft } from "lucide-react";

export default function RoundCard({ round }) {
  const [showTie, setShowTie] = useState(false);
  const [showTiebreak, setShowTiebreak] = useState(false);
  const [showRedistribution, setShowRedistribution] = useState(false);

  if (!round) return null;

  const candidates = Object.keys(round.votes || {});
  const indexMap = {};
  candidates.forEach((c, i) => (indexMap[c] = i));

  const votes = Object.values(round.votes || {});
  const maxVotes = votes.length ? Math.max(...votes) : 1;

  return (
    <div className="bg-white p-6 rounded-xl shadow-md mb-6 border border-gray-200">
      <h2 className="text-xl font-bold mb-4">Round {round.round}</h2>

      {/* Vote Bars */}
      {Object.entries(round.votes || {}).map(([c, v]) => (
        <VoteBar
          key={c + v}
          candidate={c}
          votes={v}
          maxVotes={maxVotes}
          color={getCandidateColor(c, indexMap)}
        />
      ))}

      {/* Tie */}
      {round.tie?.length > 0 && (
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
                  color={getCandidateColor(c, indexMap)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tiebreak */}
      {round.tiebreak?.length > 0 && (
        <div className="mt-6">
          <button
            onClick={() => setShowTiebreak(!showTiebreak)}
            className="text-amber-700 font-semibold">
            Tiebreak Result
          </button>

          {showTiebreak &&
            round.tiebreak.map((tb, i) => {
              const counts = tb.counts || {};
              const max = Math.max(...Object.values(counts), 1);

              return (
                <div key={i} className="mt-4">
                  <p className="text-sm text-gray-600 mb-2 font-medium">
                    Tiebreak by {tb.pref} preference
                  </p>

                  {Object.entries(counts).map(([candidate, votes]) => (
                    <VoteBar
                      key={candidate + votes}
                      candidate={candidate}
                      votes={votes}
                      maxVotes={max}
                      color={getCandidateColor(candidate, indexMap)}
                    />
                  ))}
                </div>
              );
            })}
        </div>
      )}

      {/* Eliminated */}
      {round.eliminated && (
        <div className="mt-6 text-red-600 flex items-center gap-2 font-semibold">
          <UserX size={18} />
          Candidate Eliminated: {round.eliminated}
        </div>
      )}

      {/* Redistribution */}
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
                      style={{
                        backgroundColor: getCandidateColor(candidate, indexMap),
                      }}>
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
