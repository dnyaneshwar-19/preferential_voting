export default function VoteBar({
  candidate,
  votes,
  maxVotes,
  color,
  eliminated,
}) {
  const percentage = (votes / maxVotes) * 100;

  return (
    <div className="flex items-center gap-3 my-2">
      <div
        className="w-8 h-8 rounded-full text-white flex items-center justify-center font-bold"
        style={{ backgroundColor: color }}>
        {candidate}
      </div>

      <div className="flex-1 bg-gray-200 h-5 rounded-lg">
        <div
          className="h-full rounded-lg animate-fillBar"
          style={{
            width: `${percentage}%`,
            backgroundColor: color,
            opacity: eliminated ? 0.5 : 1,
          }}
        />
      </div>

      <span className="font-semibold">{votes}</span>
    </div>
  );
}
