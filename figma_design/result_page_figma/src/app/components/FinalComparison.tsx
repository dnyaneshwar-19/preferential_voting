import { Trophy } from 'lucide-react';

interface FinalComparisonProps {
  candidates: Array<{
    name: string;
    votes: number;
    color: string;
    isWinner: boolean;
  }>;
}

export function FinalComparison({ candidates }: FinalComparisonProps) {
  return (
    <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-200">
      <h3 className="text-xl font-bold text-gray-900 mb-6">
        Final Round Results
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {candidates.map((candidate) => (
          <div
            key={candidate.name}
            className={`relative p-6 rounded-xl border-2 ${
              candidate.isWinner
                ? 'border-green-400 bg-gradient-to-br from-green-50 to-emerald-50'
                : 'border-gray-200 bg-gray-50'
            }`}
          >
            {candidate.isWinner && (
              <div className="absolute -top-3 -right-3">
                <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
              </div>
            )}
            
            <div className="text-center">
              <div 
                className="text-4xl font-bold mb-2"
                style={{ color: candidate.color }}
              >
                {candidate.name}
              </div>
              <div className="text-3xl font-semibold text-gray-800 mb-1">
                {candidate.votes} votes
              </div>
              {candidate.isWinner && (
                <div className="text-sm font-semibold text-green-600 uppercase tracking-wide">
                  Winner
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
