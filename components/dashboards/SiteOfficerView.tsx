import React from 'react';
import { AppData } from '../../types';

export const SiteOfficerView: React.FC<{ data: AppData }> = ({ data }) => {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-6">Site Officer Dashboard</h1>
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-bold text-gray-700 dark:text-gray-200 mb-4">My Reports</h2>
        <p className="text-gray-600 dark:text-gray-400">This view would typically show reports relevant to the logged-in Site Officer.</p>
        <div className="mt-4 text-gray-800 dark:text-gray-200">
            <p>Total Observations: {data.observations.length}</p>
            <p>Total Near Misses: {data.nearMisses.length}</p>
        </div>
      </div>
    </div>
  );
};