import { useEffect, useState } from "react";

export default function VoteBar({
  candidate,
  votes,
  maxVotes,
  color,
  eliminated,
}) {
  const [width, setWidth] = useState(0);

  const percentage = maxVotes ? (votes / maxVotes) * 100 : 0;

  useEffect(() => {
    setTimeout(() => {
      setWidth(percentage);
    }, 100); // delay triggers animation
  }, [percentage]);

  return (
    <div className="flex items-center gap-3 my-2">
      <div
        className="w-8 h-8 rounded-full text-white flex items-center justify-center font-bold"
        style={{ backgroundColor: color }}>
        {candidate[0]}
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

      <span className="font-semibold">{votes}</span>
    </div>
  );
}
