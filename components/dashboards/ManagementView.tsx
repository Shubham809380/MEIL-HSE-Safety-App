


import React, { useMemo } from 'react';
import { AppData } from '../../types';
import { ActionableInsights } from '../ActionableInsights';
import { Card } from '../ui/Card';
import { Icon } from '../../constants';
import { ChartCard } from './Shared';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ManagementViewProps {
    data: AppData;
    theme: 'light' | 'dark';
}

export const ManagementView: React.FC<ManagementViewProps> = ({ data, theme }) => {
  // FIX: Explicitly type the accumulator ('sum') as a number to resolve the TypeScript error.
  const totalReports = Object.values(data).reduce((sum: number, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);
  const highRiskObservations = data.observations.filter(o => o.riskLevel === 'High').length;
  const totalTrainingHours = data.trainings.reduce((acc, t) => acc + (t.durationHours * t.attendees), 0);

  const safetyTrends = useMemo(() => {
    const trends: { [month: string]: { observations: number; nearMisses: number; dangerousOccurrences: number } } = {};
    
    const allIncidents = [...data.observations, ...data.nearMisses, ...data.dangerousOccurrences];

    allIncidents.forEach(report => {
        const month = new Date(report.date).toLocaleString('default', { month: 'short', year: 'numeric' });
        if (!trends[month]) {
            trends[month] = { observations: 0, nearMisses: 0, dangerousOccurrences: 0 };
        }
        if ('riskLevel' in report) { // It's an Observation
            trends[month].observations++;
        } else if ('potentialSeverity' in report) { // It's a NearMiss
            trends[month].nearMisses++;
        } else if ('potentialConsequence' in report) { // It's a Dangerous Occurrence
            trends[month].dangerousOccurrences++;
        }
    });
    
    // Sort months chronologically
    const sortedMonths = Object.keys(trends).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

    return sortedMonths.map(month => ({
        name: month,
        "Safety Observations": trends[month].observations,
        "Near Misses": trends[month].nearMisses,
        "Dangerous Occurrences": trends[month].dangerousOccurrences,
    }));
  }, [data]);

  const axisAndGridColor = theme === 'dark' ? '#4B5563' : '#D1D5DB';
  const textColor = theme === 'dark' ? '#E5E7EB' : '#374151';

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-6">Top Management Executive Dashboard</h1>
      
      {/* High-Level KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Card 
          title="Total Reports Filed" 
          value={totalReports} 
          icon={<Icon iconName="reports" />} 
          colorClass="bg-indigo-100 text-indigo-600"
        />
        <Card 
          title="High-Risk Observations" 
          value={highRiskObservations} 
          icon={<Icon iconName="training" />} 
          colorClass="bg-red-100 text-red-600"
        />
        <Card 
          title="Total Training Hours" 
          value={`${totalTrainingHours.toLocaleString()}`} 
          icon={<Icon iconName="observe" />} 
          colorClass="bg-teal-100 text-teal-600"
        />
      </div>

      <ChartCard title="Monthly Safety Trends">
          <ResponsiveContainer>
              <LineChart data={safetyTrends} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={axisAndGridColor} />
                  <XAxis dataKey="name" stroke={textColor} />
                  <YAxis stroke={textColor} />
                  <Tooltip contentStyle={{ backgroundColor: theme === 'dark' ? '#1F2937' : '#FFFFFF', border: `1px solid ${axisAndGridColor}` }} />
                  <Legend wrapperStyle={{ color: textColor }} />
                  <Line type="monotone" dataKey="Safety Observations" stroke="#3B82F6" strokeWidth={2} activeDot={{ r: 8 }} />
                  <Line type="monotone" dataKey="Near Misses" stroke="#F59E0B" strokeWidth={2} />
                   <Line type="monotone" dataKey="Dangerous Occurrences" stroke="#EF4444" strokeWidth={2} />
              </LineChart>
          </ResponsiveContainer>
      </ChartCard>
      
      {/* Actionable Insights Component */}
      <ActionableInsights data={data} />
    </div>
  );
};