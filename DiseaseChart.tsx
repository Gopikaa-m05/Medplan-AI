
import React, { useMemo } from 'react';
import { RadialBarChart, RadialBar, Legend, Tooltip, ResponsiveContainer, PolarAngleAxis } from 'recharts';
import { type Disease } from '../types';

interface DiseaseChartProps {
  data: Disease[];
}

const DiseaseChart: React.FC<DiseaseChartProps> = ({ data }) => {
  const chartData = useMemo(() => {
    return data.map((d, i) => ({
      name: d.name,
      uv: d.probability,
      fill: ['#00BCD4', '#00838F', '#4DD0E1'][i % 3],
    }));
  }, [data]);

  return (
    <div style={{ width: '100%', height: 250 }}>
      <ResponsiveContainer>
        <RadialBarChart
          innerRadius="10%"
          outerRadius="80%"
          data={chartData}
          startAngle={180}
          endAngle={0}
          barSize={15}
        >
          <PolarAngleAxis
            type="number"
            domain={[0, 100]}
            angleAxisId={0}
            tick={false}
          />
          <RadialBar
            background
            dataKey="uv"
            angleAxisId={0}
          />
          <Legend
            iconSize={10}
            layout="vertical"
            verticalAlign="middle"
            align="right"
            formatter={(value) => <span className="text-gray-700 dark:text-gray-300">{value}</span>}
          />
          <Tooltip
             formatter={(value: number) => [`${value}%`, "Probability"]}
             contentStyle={{ 
                 background: 'rgba(255, 255, 255, 0.8)', 
                 backdropFilter: 'blur(5px)',
                 border: '1px solid rgba(0, 0, 0, 0.1)',
                 borderRadius: '10px',
                 color: '#333'
             }}
          />
        </RadialBarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DiseaseChart;
