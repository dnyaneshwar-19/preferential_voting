import { AlertTriangle, ArrowRight, UserX, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { VoteBar } from './VoteBar';
import { CandidatePill } from './CandidatePill';

interface Candidate {
  name: string;
  votes: number;
  color: string;
  eliminated?: boolean;
}

interface RoundCardProps {
  roundNumber: number;
  candidates: Candidate[];
  eliminated?: string;
  redistributions?: { from: string; to: string; votes: number }[];
  tie?: {
    candidates: string[];
    tiebreak: { candidate: string; secondPreference: number }[];
  };
  isWinningRound?: boolean;
  isExpanded?: boolean;
}

export function RoundCard({
  roundNumber,
  candidates,
  eliminated,
  redistributions,
  tie,
  isWinningRound,
  isExpanded = true
}: RoundCardProps) {
  const [showTieDetails, setShowTieDetails] = useState(false);
  const [showTiebreak, setShowTiebreak] = useState(false);
  const [showElimination, setShowElimination] = useState(false);
  const [showRedistribution, setShowRedistribution] = useState(false);

  const maxVotes = Math.max(...candidates.map((c) => c.votes));
  const candidateColors: Record<string, string> = {
    A: '#3B82F6',
    B: '#A855F7',
    C: '#10B981',
    D: '#F97316',
    E: '#EC4899'
  };

  return (
    <div className={`bg-white rounded-2xl shadow-md p-6 border-2 ${
      isWinningRound ? 'border-green-400' : 'border-gray-200'
    }`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-900">Round {roundNumber}</h3>
        {isWinningRound && (
          <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
            Winner Declared
          </span>
        )}
      </div>

      {/* Vote Distribution */}
      <div className="space-y-3 mb-6">
        {candidates.map((candidate) => (
          <VoteBar
            key={candidate.name}
            candidate={candidate.name}
            votes={candidate.votes}
            maxVotes={maxVotes}
            color={candidate.color}
            eliminated={candidate.eliminated}
          />
        ))}
      </div>

      {/* Tie Detection - Collapsible */}
      {tie && (
        <div className="mb-4">
          <button
            onClick={() => setShowTieDetails(!showTieDetails)}
            className="w-full flex items-center justify-between p-4 bg-gradient-to-br from-yellow-50 to-amber-50 border border-yellow-200 rounded-lg hover:from-yellow-100 hover:to-amber-100 transition-colors"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              <span className="font-semibold text-yellow-900">Tie Detected</span>
            </div>
            {showTieDetails ? (
              <ChevronUp className="w-5 h-5 text-yellow-700" />
            ) : (
              <ChevronDown className="w-5 h-5 text-yellow-700" />
            )}
          </button>
          
          {showTieDetails && (
            <div className="mt-2 bg-gradient-to-br from-yellow-50 to-amber-50 border border-yellow-200 rounded-lg p-4">
              <div className="mb-3">
                <div className="text-sm text-gray-600 mb-2">Candidates tied:</div>
                <div className="flex flex-wrap gap-2">
                  {tie.candidates.map((c) => (
                    <div key={c} className="flex items-center gap-2 px-3 py-1 bg-white rounded-full border border-yellow-300">
                      <div 
                        className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold"
                        style={{ backgroundColor: candidateColors[c] }}
                      >
                        {c}
                      </div>
                      <span className="text-sm font-medium">Candidate {c}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tiebreak - Collapsible */}
      {tie && (
        <div className="mb-4">
          <button
            onClick={() => setShowTiebreak(!showTiebreak)}
            className="w-full flex items-center justify-between p-4 bg-gradient-to-br from-yellow-50 to-amber-50 border border-yellow-200 rounded-lg hover:from-yellow-100 hover:to-amber-100 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="font-semibold text-yellow-900">Tiebreak Result</span>
            </div>
            {showTiebreak ? (
              <ChevronUp className="w-5 h-5 text-yellow-700" />
            ) : (
              <ChevronDown className="w-5 h-5 text-yellow-700" />
            )}
          </button>
          
          {showTiebreak && (
            <div className="mt-2 bg-white rounded-lg p-4 border border-yellow-200">
              <div className="text-sm font-semibold text-gray-700 mb-3">
                Tiebreak by 2nd preference
              </div>
              <div className="space-y-2">
                {tie.tiebreak.map((t) => {
                  const maxTiebreakVotes = Math.max(...tie.tiebreak.map(tb => tb.secondPreference));
                  const percentage = (t.secondPreference / maxTiebreakVotes) * 100;
                  return (
                    <div key={t.candidate} className="flex items-center gap-2">
                      <div 
                        className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                        style={{ backgroundColor: candidateColors[t.candidate] }}
                      >
                        {t.candidate}
                      </div>
                      <div className="flex-1 h-6 bg-gray-100 rounded overflow-hidden">
                        <div
                          className="h-full animate-fillBar"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: candidateColors[t.candidate],
                            animation: 'fillBar 600ms ease-out forwards'
                          }}
                        />
                      </div>
                      <span className="text-sm font-medium w-8 text-right">{t.secondPreference}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Elimination - Collapsible */}
      {eliminated && (
        <div className="mb-4">
          <button
            onClick={() => setShowElimination(!showElimination)}
            className="w-full flex items-center justify-between p-4 bg-gradient-to-br from-red-50 to-pink-50 border border-red-200 rounded-lg hover:from-red-100 hover:to-pink-100 transition-colors"
          >
            <div className="flex items-center gap-2">
              <UserX className="w-5 h-5 text-red-600" />
              <span className="font-semibold text-red-900">Candidate Eliminated</span>
            </div>
            {showElimination ? (
              <ChevronUp className="w-5 h-5 text-red-700" />
            ) : (
              <ChevronDown className="w-5 h-5 text-red-700" />
            )}
          </button>
          
          {showElimination && (
            <div className="mt-2 bg-gradient-to-br from-red-50 to-pink-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-full border border-red-300 inline-flex">
                <div 
                  className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold opacity-50"
                  style={{ backgroundColor: candidateColors[eliminated] }}
                >
                  {eliminated}
                </div>
                <span className="text-sm font-medium line-through opacity-60">Candidate {eliminated}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Vote Redistribution - Collapsible */}
      {redistributions && redistributions.length > 0 && (
        <div className="mb-4">
          <button
            onClick={() => setShowRedistribution(!showRedistribution)}
            className="w-full flex items-center justify-between p-4 bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200 rounded-lg hover:from-blue-100 hover:to-cyan-100 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-xl">🔄</span>
              <span className="font-semibold text-blue-900">Vote Redistribution</span>
            </div>
            {showRedistribution ? (
              <ChevronUp className="w-5 h-5 text-blue-700" />
            ) : (
              <ChevronDown className="w-5 h-5 text-blue-700" />
            )}
          </button>
          
          {showRedistribution && (
            <div className="mt-2 bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200 rounded-lg p-4">
              <div className="text-sm font-semibold text-gray-700 mb-4">
                Vote Redistribution Flow
              </div>
              
              {/* Visual Flow Diagram */}
              <div className="flex items-center justify-center">
                {/* From Candidate (Eliminated) */}
                <div className="flex flex-col items-center">
                  <div 
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold shadow-md"
                    style={{ backgroundColor: candidateColors[eliminated!], opacity: 0.6 }}
                  >
                    {eliminated}
                  </div>
                  <div className="text-xs text-gray-600 mt-1 font-medium">
                    {redistributions.reduce((sum, r) => sum + r.votes, 0)} votes
                  </div>
                </div>
                
                {/* Arrows */}
                <div className="flex-1 mx-4 relative">
                  <div className="flex flex-col gap-2">
                    {redistributions.map((r, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <svg width="60" height="24" className="flex-shrink-0">
                          <defs>
                            <marker
                              id={`arrowhead-${roundNumber}-${idx}`}
                              markerWidth="10"
                              markerHeight="10"
                              refX="9"
                              refY="3"
                              orient="auto"
                            >
                              <polygon
                                points="0 0, 10 3, 0 6"
                                fill={candidateColors[r.to]}
                              />
                            </marker>
                          </defs>
                          <path
                            d="M 0 12 Q 30 12, 60 12"
                            stroke={candidateColors[r.to]}
                            strokeWidth={r.votes * 2}
                            fill="none"
                            markerEnd={`url(#arrowhead-${roundNumber}-${idx})`}
                            opacity="0.7"
                          />
                        </svg>
                        
                        {/* To Candidate */}
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                            style={{ backgroundColor: candidateColors[r.to] }}
                          >
                            {r.to}
                          </div>
                          <span className="text-sm font-semibold text-green-600">
                            +{r.votes}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}