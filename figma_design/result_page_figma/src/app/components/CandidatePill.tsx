interface CandidatePillProps {
  candidate: string;
  color: string;
  eliminated?: boolean;
}

export function CandidatePill({ candidate, color, eliminated }: CandidatePillProps) {
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
        eliminated ? 'opacity-40 line-through' : ''
      }`}
      style={{ 
        backgroundColor: `${color}20`,
        color: color,
        border: `1px solid ${color}40`
      }}
    >
      Candidate {candidate}
    </span>
  );
}
