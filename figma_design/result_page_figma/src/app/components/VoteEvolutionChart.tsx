import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface VoteEvolutionChartProps {
  data: Array<{
    round: number;
    A?: number;
    B?: number;
    C?: number;
    D?: number;
    E?: number;
  }>;
}

export function VoteEvolutionChart({ data }: VoteEvolutionChartProps) {
  return (
    <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-200">
      <h3 className="text-xl font-bold text-gray-900 mb-6">
        Vote Evolution Across Rounds
      </h3>
      
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="round" 
            label={{ value: 'Round', position: 'insideBottom', offset: -5 }}
          />
          <YAxis 
            label={{ value: 'Votes', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="A" 
            stroke="#3B82F6" 
            strokeWidth={2}
            name="Candidate A"
            connectNulls
          />
          <Line 
            type="monotone" 
            dataKey="B" 
            stroke="#A855F7" 
            strokeWidth={2}
            name="Candidate B"
            connectNulls
          />
          <Line 
            type="monotone" 
            dataKey="C" 
            stroke="#10B981" 
            strokeWidth={2}
            name="Candidate C"
            connectNulls
          />
          <Line 
            type="monotone" 
            dataKey="D" 
            stroke="#F97316" 
            strokeWidth={2}
            name="Candidate D"
            connectNulls
          />
          <Line 
            type="monotone" 
            dataKey="E" 
            stroke="#EC4899" 
            strokeWidth={2}
            name="Candidate E"
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
