interface RoundTimelineProps {
  totalRounds: number;
  currentRound?: number;
}

export function RoundTimeline({ totalRounds, currentRound }: RoundTimelineProps) {
  return (
    <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-200">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Round Timeline</h3>
      
      <div className="flex items-center justify-between">
        {Array.from({ length: totalRounds }, (_, i) => i + 1).map((round, index) => (
          <div key={round} className="flex items-center flex-1">
            {/* Round Node */}
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                  currentRound && round <= currentRound
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {round}
              </div>
              <div className="mt-2 text-xs font-medium text-gray-600">
                Round {round}
              </div>
            </div>
            
            {/* Connector Line */}
            {index < totalRounds - 1 && (
              <div className="flex-1 h-1 mx-2 bg-gray-200 relative top-[-14px]">
                <div
                  className={`h-full transition-all ${
                    currentRound && round < currentRound
                      ? 'bg-indigo-600'
                      : 'bg-gray-200'
                  }`}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
