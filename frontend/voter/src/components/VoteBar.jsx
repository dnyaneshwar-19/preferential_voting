import { useEffect, useState } from "react";

export default function VoteBar({
  candidate,
  votes,
  maxVotes,
  color,
  eliminated,
  photoUrl,
}) {
  const [width, setWidth] = useState(0);

  const percentage = maxVotes ? (votes / maxVotes) * 100 : 0;

  useEffect(() => {
    const timer = setTimeout(() => {
      setWidth(percentage);
    }, 100);
    return () => clearTimeout(timer);
  }, [percentage]);

  return (
    <div className="flex items-center gap-3 my-2.5">
      {photoUrl ? (
        <img
          src={photoUrl}
          alt={candidate}
          className="w-8 h-8 rounded-full object-cover shrink-0 border"
          style={{ borderColor: color }}
        />
      ) : (
        <div
          className="w-8 h-8 rounded-full text-white flex items-center justify-center font-bold shrink-0"
          style={{ backgroundColor: color }}>
          {candidate?.[0]?.toUpperCase() || "?"}
        </div>
      )}

      <div className="w-28 sm:w-36 shrink-0 text-sm font-medium text-gray-800 truncate">
        {candidate}
      </div>

      <div className="flex-1 bg-gray-200 h-5 rounded-lg overflow-hidden">
        <div
          className="h-full rounded-lg transition-all duration-700 ease-out"
          style={{
            width: `${width}%`,
            backgroundColor: color,
            opacity: eliminated ? 0.4 : 1,
          }}
        />
      </div>

      <span className="font-semibold w-10 text-right text-sm text-gray-800">
        {votes}
      </span>
    </div>
  );
}
