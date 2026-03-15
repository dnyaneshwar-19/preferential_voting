import { BarChart3 } from 'lucide-react';
import { useState } from 'react';
import { WinnerCard } from './components/WinnerCard';
import { RoundCard } from './components/RoundCard';

const candidateColors = {
  A: '#3B82F6',
  B: '#A855F7',
  C: '#10B981',
  D: '#F97316',
  E: '#EC4899'
};

const electionData = {
  totalBallots: 20,
  winner: 'C',
  winnerVotes: 13,
  totalRounds: 4,
  electionId: 'PREF-2026-001',
  rounds: [
    {
      roundNumber: 1,
      candidates: [
        { name: 'A', votes: 3, color: candidateColors.A },
        { name: 'B', votes: 3, color: candidateColors.B },
        { name: 'C', votes: 4, color: candidateColors.C },
        { name: 'D', votes: 3, color: candidateColors.D },
        { name: 'E', votes: 7, color: candidateColors.E }
      ],
      tie: {
        candidates: ['A', 'B', 'D'],
        tiebreak: [
          { candidate: 'A', secondPreference: 2 },
          { candidate: 'B', secondPreference: 1 },
          { candidate: 'D', secondPreference: 2 }
        ]
      },
      eliminated: 'B',
      redistributions: [
        { from: 'B', to: 'A', votes: 1 },
        { from: 'B', to: 'C', votes: 1 },
        { from: 'B', to: 'D', votes: 1 }
      ]
    },
    {
      roundNumber: 2,
      candidates: [
        { name: 'A', votes: 4, color: candidateColors.A },
        { name: 'B', votes: 0, color: candidateColors.B, eliminated: true },
        { name: 'C', votes: 5, color: candidateColors.C },
        { name: 'D', votes: 4, color: candidateColors.D },
        { name: 'E', votes: 7, color: candidateColors.E }
      ],
      tie: {
        candidates: ['A', 'D'],
        tiebreak: [
          { candidate: 'A', secondPreference: 2 },
          { candidate: 'D', secondPreference: 1 }
        ]
      },
      eliminated: 'D',
      redistributions: [
        { from: 'D', to: 'A', votes: 2 },
        { from: 'D', to: 'C', votes: 2 }
      ]
    },
    {
      roundNumber: 3,
      candidates: [
        { name: 'A', votes: 6, color: candidateColors.A },
        { name: 'B', votes: 0, color: candidateColors.B, eliminated: true },
        { name: 'C', votes: 7, color: candidateColors.C },
        { name: 'D', votes: 0, color: candidateColors.D, eliminated: true },
        { name: 'E', votes: 7, color: candidateColors.E }
      ],
      eliminated: 'A',
      redistributions: [
        { from: 'A', to: 'C', votes: 6 }
      ]
    },
    {
      roundNumber: 4,
      candidates: [
        { name: 'A', votes: 0, color: candidateColors.A, eliminated: true },
        { name: 'B', votes: 0, color: candidateColors.B, eliminated: true },
        { name: 'C', votes: 13, color: candidateColors.C },
        { name: 'D', votes: 0, color: candidateColors.D, eliminated: true },
        { name: 'E', votes: 7, color: candidateColors.E }
      ],
      isWinningRound: true
    }
  ]
};

const evolutionData = [
  { round: 1, A: 3, B: 3, C: 4, D: 3, E: 7 },
  { round: 2, A: 4, B: null, C: 5, D: 4, E: 7 },
  { round: 3, A: null, B: null, C: 7, D: 6, E: 7 },
  { round: 4, A: null, B: null, C: 13, D: null, E: 7 }
];

export default function App() {
  const [visibleRounds, setVisibleRounds] = useState<number>(0);
  const [showWinner, setShowWinner] = useState(false);
  const [mode, setMode] = useState<'initial' | 'roundwise' | 'winner'>('initial');

  const handleShowWinner = () => {
    setMode('winner');
    setShowWinner(true);
  };

  const handleSeeRoundWise = () => {
    setMode('roundwise');
    setVisibleRounds(1);
  };

  const handleNextRound = () => {
    if (visibleRounds < electionData.totalRounds) {
      setVisibleRounds(visibleRounds + 1);
    }
  };

  const handleReset = () => {
    setMode('initial');
    setVisibleRounds(0);
    setShowWinner(false);
  };

  const totalCandidates = 5; // A, B, C, D, E

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <BarChart3 className="w-8 h-8" />
                <h1 className="text-3xl font-bold">Election Results</h1>
              </div>
              <p className="text-blue-100">Preferential Voting System</p>
            </div>
            
            <div className="flex gap-8 text-sm">
              <div>
                <div className="text-blue-200 text-xs uppercase tracking-wide mb-1">
                  Total Ballots
                </div>
                <div className="text-2xl font-bold">{electionData.totalBallots}</div>
              </div>
              <div>
                <div className="text-blue-200 text-xs uppercase tracking-wide mb-1">
                  Candidates
                </div>
                <div className="text-2xl font-bold">{totalCandidates}</div>
              </div>
              <div>
                <div className="text-blue-200 text-xs uppercase tracking-wide mb-1">
                  Rounds
                </div>
                <div className="text-2xl font-bold">{electionData.totalRounds}</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Initial State - Show Action Buttons */}
        {mode === 'initial' && (
          <div className="flex flex-col items-center justify-center min-h-[400px] gap-6">
            <div className="text-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                View Election Results
              </h2>
              <p className="text-gray-600">
                Choose how you'd like to explore the voting results
              </p>
            </div>
            
            <div className="flex gap-4">
              <button
                onClick={handleShowWinner}
                className="px-8 py-4 bg-indigo-600 text-white rounded-lg font-semibold shadow-lg hover:bg-indigo-700 transition-all hover:shadow-xl"
              >
                Show Winner
              </button>
              <button
                onClick={handleSeeRoundWise}
                className="px-8 py-4 bg-white text-indigo-600 border-2 border-indigo-600 rounded-lg font-semibold shadow-lg hover:bg-indigo-50 transition-all hover:shadow-xl"
              >
                See Round-Wise Decision
              </button>
            </div>
          </div>
        )}

        {/* Round-Wise Mode */}
        {mode === 'roundwise' && (
          <div className="space-y-6">
            {/* Render visible rounds */}
            {electionData.rounds.slice(0, visibleRounds).map((round) => (
              <div key={round.roundNumber}>
                <RoundCard
                  roundNumber={round.roundNumber}
                  candidates={round.candidates}
                  eliminated={round.eliminated}
                  redistributions={round.redistributions}
                  tie={round.tie}
                  isWinningRound={round.isWinningRound}
                />
                
                {/* Next Round Button */}
                {round.roundNumber === visibleRounds && visibleRounds < electionData.totalRounds && (
                  <div className="flex justify-center mt-6">
                    <button
                      onClick={handleNextRound}
                      className="px-8 py-3 bg-indigo-600 text-white rounded-lg font-semibold shadow-lg hover:bg-indigo-700 transition-all hover:shadow-xl flex items-center gap-2"
                    >
                      Next Round
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            ))}

            {/* Winner Card - appears after final round */}
            {visibleRounds >= electionData.totalRounds && (
              <>
                <WinnerCard
                  candidate={electionData.winner}
                  votes={electionData.winnerVotes}
                  round={electionData.totalRounds}
                  color={candidateColors[electionData.winner as keyof typeof candidateColors]}
                />
                
                {/* Close Button after Winner Card in round-wise mode */}
                <div className="flex justify-center mt-6">
                  <button
                    onClick={handleReset}
                    className="px-8 py-3 bg-gray-600 text-white rounded-lg font-semibold shadow-lg hover:bg-gray-700 transition-all hover:shadow-xl"
                  >
                    Close
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Winner Mode - Direct Winner Display */}
        {mode === 'winner' && (
          <div className="space-y-6">
            <WinnerCard
              candidate={electionData.winner}
              votes={electionData.winnerVotes}
              round={electionData.totalRounds}
              color={candidateColors[electionData.winner as keyof typeof candidateColors]}
              onClose={handleReset}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-8 mt-12 border-t border-gray-300">
        <div className="text-center text-gray-600 text-sm">
          <p>Election ID: {electionData.electionId}</p>
          <p className="mt-1">Preferential Voting / Ranked Choice Voting System</p>
        </div>
      </footer>
    </div>
  );
}