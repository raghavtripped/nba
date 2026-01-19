import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { SimulationResult } from '../types';

interface Props {
  result: SimulationResult;
}

const SimulationChart: React.FC<Props> = ({ result }) => {
  const data = [
    { name: 'Normal Win', value: result.normalWins, color: '#3b82f6' }, // Blue
    { name: 'Loss', value: result.losses, color: '#ef4444' }, // Red
    { name: 'PROMO EDGE', value: result.promoWins, color: '#16a34a' }, // Green-600 (Darker for white bg)
  ];

  return (
    <div className="h-64 w-full bg-slate-50 rounded-lg p-4 border border-slate-200">
      <h3 className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">
        Monte Carlo Distribution (n={result.totalIterations})
      </h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical">
          <XAxis type="number" hide />
          <YAxis 
            dataKey="name" 
            type="category" 
            width={100} 
            tick={{fill: '#475569', fontSize: 12}} // Slate 600
            axisLine={false}
            tickLine={false}
          />
          <Tooltip 
            cursor={{fill: 'transparent'}}
            contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={32}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SimulationChart;