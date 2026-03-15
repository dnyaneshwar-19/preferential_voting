interface VoteBarProps {
  candidate: string;
  votes: number;
  maxVotes: number;
  color: string;
  eliminated?: boolean;
}

export function VoteBar({ candidate, votes, maxVotes, color, eliminated }: VoteBarProps) {
  const percentage = (votes / maxVotes) * 100;

  return (
    <div className={`flex items-center gap-3 ${eliminated ? 'opacity-40' : ''}`}>
      {/* Candidate Avatar */}
      <div 
        className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
        style={{ backgroundColor: color }}
      >
        {candidate}
      </div>
      
      <div className="flex-1 h-8 bg-gray-100 rounded-lg overflow-hidden">
        <div
          className="h-full rounded-lg animate-fillBar"
          style={{
            width: `${percentage}%`,
            backgroundColor: color,
            opacity: eliminated ? 0.5 : 1,
            animation: 'fillBar 800ms ease-out forwards'
          }}
        />
      </div>
      <div className="w-12 text-right font-medium text-gray-700">
        {votes}
      </div>
    </div>
  );
}