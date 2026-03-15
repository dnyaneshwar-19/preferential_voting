import { Lock } from 'lucide-react';

interface Round {
  roundNumber: number;
  candidates: any[];
  eliminated?: string;
  redistributions?: any[];
  tie?: any;
  isWinningRound?: boolean;
}

interface VerticalTimelineProps {
  rounds: Round[];
  expandedRounds: number[];
  onRoundClick: (roundNumber: number) => void;
  isRoundUnlocked: (roundNumber: number) => boolean;
}

export function VerticalTimeline({
  rounds,
  expandedRounds,
  onRoundClick,
  isRoundUnlocked
}: VerticalTimelineProps) {
  return (
    <div className="flex flex-col gap-6 min-w-[180px]">
      {rounds.map((round, index) => {
        const isExpanded = expandedRounds.includes(round.roundNumber);
        const isUnlocked = isRoundUnlocked(round.roundNumber);
        const isCompleted = expandedRounds.includes(round.roundNumber);
        
        return (
          <div key={round.roundNumber} className="relative flex items-start gap-4">
            {/* Vertical Line */}
            {index < rounds.length - 1 && (
              <div
                className={`absolute left-5 top-12 w-0.5 h-12 transition-colors ${
                  isCompleted ? 'bg-indigo-600' : 'bg-gray-300'
                }`}
              />
            )}
            
            {/* Round Node */}
            <div className="flex flex-col items-center">
              <button
                onClick={() => isUnlocked && onRoundClick(round.roundNumber)}
                disabled={!isUnlocked}
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all shadow-md relative z-10 ${
                  isExpanded
                    ? 'bg-indigo-600 text-white scale-110'
                    : isUnlocked
                    ? 'bg-white text-indigo-600 border-2 border-indigo-600 hover:bg-indigo-50 cursor-pointer'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                {isUnlocked ? round.roundNumber : <Lock className="w-4 h-4" />}
              </button>
            </div>

            {/* Round Label */}
            <div className="pt-2">
              <div className={`font-semibold ${isUnlocked ? 'text-gray-900' : 'text-gray-400'}`}>
                Round {round.roundNumber}
              </div>
              {round.isWinningRound && isUnlocked && (
                <div className="text-xs text-green-600 font-medium">Final Round</div>
              )}
              {round.eliminated && isUnlocked && (
                <div className="text-xs text-gray-600 mt-1">
                  Eliminated: {round.eliminated}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
