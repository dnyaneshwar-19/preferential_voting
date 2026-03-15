import { Trophy, X } from 'lucide-react';

interface WinnerCardProps {
  candidate: string;
  votes: number;
  round: number;
  color: string;
  onClose?: () => void;
}

export function WinnerCard({ candidate, votes, round, color, onClose }: WinnerCardProps) {
  return (
    <div className="relative bg-white rounded-3xl shadow-lg p-8 border-2 border-green-400">
      {/* Close Button */}
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Close"
        >
          <X className="w-6 h-6 text-gray-600" />
        </button>
      )}
      
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 border border-green-300 rounded-full mb-4">
          <Trophy className="w-5 h-5 text-green-600" />
          <span className="text-sm font-semibold text-green-800">Majority Winner</span>
        </div>
        
        <h2 className="text-5xl font-bold mb-4" style={{ color }}>
          🏆 Candidate {candidate}
        </h2>
        
        <div className="text-3xl font-semibold text-gray-800 mb-2">
          {votes} votes
        </div>
        
        <div className="text-lg text-gray-600">
          Majority achieved in Round {round}
        </div>
      </div>
    </div>
  );
}