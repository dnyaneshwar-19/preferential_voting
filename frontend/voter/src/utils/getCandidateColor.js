const palette = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
  "#06B6D4",
  "#F97316",
];

export function getCandidateColor(name, indexMap) {
  const index = indexMap[name] ?? 0;
  return palette[index % palette.length];
}
