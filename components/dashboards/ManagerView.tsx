import React from 'react';
import { AppData } from '../../types';
import { ChartCard, SimpleBarChart } from './Shared';
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts';

interface ManagerViewProps {
    data: AppData;
    theme: 'light' | 'dark';
}

export const ManagerView: React.FC<ManagerViewProps> = ({ data, theme }) => {
    const observationsByProject = data.observations.reduce((acc, obs) => {
        acc[obs.project] = (acc[obs.project] || 0) + 1;
        return acc;
    }, {} as {[key: string]: number});

    const observationsChartData = Object.keys(observationsByProject).map(project => ({
        name: project,
        observations: observationsByProject[project],
    }));

    const trainingsByType = data.trainings.reduce((acc, training) => {
        acc[training.trainingType] = (acc[training.trainingType] || 0) + 1;
        return acc;
    }, {} as {[key: string]: number});

    const trainingChartData = Object.keys(trainingsByType).map(type => ({
        name: type,
        value: trainingsByType[type],
    }));

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];
    
    const textColor = theme === 'dark' ? '#E5E7EB' : '#374151';
    const axisAndGridColor = theme === 'dark' ? '#4B5563' : '#D1D5DB';

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-6">Project Manager Dashboard</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
       <ChartCard title="Observations per Project">
            <ResponsiveContainer>
                <SimpleBarChart data={observationsChartData} xAxisKey="name" barKey="observations" fill="#8884d8" />
            </ResponsiveContainer>
       </ChartCard>
       <ChartCard title="Training Types Distribution">
            <ResponsiveContainer>
                <PieChart>
                    <Pie
                        data={trainingChartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        nameKey="name"
                        // Fix: The 'percent' prop from recharts can be undefined. This logic safely calculates the percentage.
                        label={({ name, percent }) => {
                            const percentage = typeof percent === 'number' ? (percent * 100).toFixed(0) : '0';
                            return `${name} ${percentage}%`;
                        }}
                    >
                        {trainingChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: theme === 'dark' ? '#1F2937' : '#FFFFFF', border: `1px solid ${axisAndGridColor}` }} />
                    <Legend wrapperStyle={{ color: textColor }} />
                </PieChart>
            </ResponsiveContainer>
       </ChartCard>
      </div>
    </div>
  );
};