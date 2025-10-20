import React, { useState, useMemo, useEffect, useRef } from 'react';
import { AppData } from '../types';
import { Icon } from '../constants';

const reportTitles: { [K in keyof AppData]: string } = {
    observations: 'Safety Observation',
    nearMisses: 'Near Miss Incident',
    trainings: 'Training Session',
    firstAidCases: 'First-Aid Case',
    safetyAdvisoryWarnings: 'Safety Advisory Warning',
    stopWorkOrders: 'Stop Work Order',
    dangerousOccurrences: 'Dangerous Occurrence',
    sicMeetings: 'SIC Meeting',
    goodPractices: 'Good Practice',
};

const initialFilters = {
    types: [] as string[],
    project: 'all',
    startDate: '',
    endDate: '',
};

type SortConfig = { key: string; direction: 'ascending' | 'descending' };

interface AllReportsViewProps {
    data: AppData;
    onBulkDelete: (ids: string[]) => void;
    onBulkUpdateStatus: (ids: string[], status: 'Open' | 'Closed') => void;
}

export const AllReportsView: React.FC<AllReportsViewProps> = ({ data, onBulkDelete, onBulkUpdateStatus }) => {
    const [filters, setFilters] = useState(initialFilters);
    const [sortConfig, setSortConfig] = useState<SortConfig | null>({ key: 'date', direction: 'descending' });
    const [selectedReportIds, setSelectedReportIds] = useState<string[]>([]);
    const [isBulkActionsOpen, setIsBulkActionsOpen] = useState(false);
    const [isTypeFilterOpen, setIsTypeFilterOpen] = useState(false);
    const typeFilterRef = useRef<HTMLDivElement>(null);

    const allReports = useMemo(() => {
        return (Object.keys(data) as Array<keyof AppData>).flatMap(key => 
            data[key].map(report => ({
                ...report,
                reportType: reportTitles[key],
            }))
        );
    }, [data]);
    
    // Close dropdown if clicked outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (typeFilterRef.current && !typeFilterRef.current.contains(event.target as Node)) {
                setIsTypeFilterOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const projects = useMemo(() => ['all', ...Array.from(new Set(allReports.map(r => r.project)))], [allReports]);

    const filteredAndSortedReports = useMemo(() => {
        let filtered = [...allReports];

        if (filters.types.length > 0) {
            filtered = filtered.filter(report => filters.types.includes(report.reportType));
        }
        if (filters.project !== 'all') {
            filtered = filtered.filter(report => report.project === filters.project);
        }
        if (filters.startDate) {
            filtered = filtered.filter(report => new Date(report.date) >= new Date(filters.startDate));
        }
        if (filters.endDate) {
            const endDate = new Date(filters.endDate);
            endDate.setHours(23, 59, 59, 999); // Include the whole day
            filtered = filtered.filter(report => new Date(report.date) <= endDate);
        }

        if (sortConfig !== null) {
            filtered.sort((a, b) => {
                const aValue = a[sortConfig.key];
                const bValue = b[sortConfig.key];
                if (aValue < bValue) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return filtered;
    }, [allReports, filters, sortConfig]);

    useEffect(() => {
        // Clear selection when filters change to avoid confusion
        setSelectedReportIds([]);
    }, [filters]);
    
    const handleSelectOne = (id: string) => {
        setSelectedReportIds(prev =>
            prev.includes(id) ? prev.filter(selectedId => selectedId !== id) : [...prev, id]
        );
    };

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedReportIds(filteredAndSortedReports.map(r => r.id));
        } else {
            setSelectedReportIds([]);
        }
    };
    
    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };
    
    const handleTypeFilterChange = (type: string) => {
        setFilters(prev => ({
            ...prev,
            types: prev.types.includes(type)
                ? prev.types.filter(t => t !== type)
                : [...prev.types, type]
        }));
    };

    const handleBulkDeleteClick = () => {
        if (window.confirm(`Are you sure you want to delete ${selectedReportIds.length} report(s)? This action cannot be undone.`)) {
            onBulkDelete(selectedReportIds);
            setSelectedReportIds([]);
        }
        setIsBulkActionsOpen(false);
    };

    const handleBulkMarkClosedClick = () => {
        const observationIdsToClose = selectedReportIds.filter(id => {
            const report = allReports.find(r => r.id === id);
            return report?.reportType === reportTitles.observations;
        });
        if (observationIdsToClose.length > 0) {
            onBulkUpdateStatus(observationIdsToClose, 'Closed');
            setSelectedReportIds([]);
        } else {
            alert("No Safety Observations selected to mark as closed.");
        }
        setIsBulkActionsOpen(false);
    };


    const requestSort = (key: string) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig?.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key: string) => {
        if (!sortConfig || sortConfig.key !== key) return <Icon iconName="sort-neutral" />;
        return sortConfig.direction === 'ascending' ? <Icon iconName="sort-asc" /> : <Icon iconName="sort-desc" />;
    };
    
    const getReportDetails = (report: any): string => {
      switch (report.reportType) {
        case reportTitles.observations:
          return `Risk: ${report.riskLevel} - ${report.description}`;
        case reportTitles.nearMisses:
          return `Potential Severity: ${report.potentialSeverity} - ${report.description}`;
        case reportTitles.trainings:
          return `Topic: ${report.topic} (${report.attendees} attendees)`;
        case reportTitles.firstAidCases:
          return `Injury: ${report.description} (Person: ${report.personName})`;
        case reportTitles.safetyAdvisoryWarnings:
          return `Severity: ${report.severity} - ${report.description}`;
        case reportTitles.stopWorkOrders:
          return `Reason: ${report.reason}`;
        case reportTitles.dangerousOccurrences:
          return `Potential Consequence: ${report.potentialConsequence}`;
        case reportTitles.sicMeetings:
          return `Discussion: ${report.discussionPoints}`;
        case reportTitles.goodPractices:
          return `Practice: ${report.description}`;
        default:
          return report.description || report.reason || report.discussionPoints || 'No details available.';
      }
    };

    const isAnyObservationSelected = useMemo(() => {
        return selectedReportIds.some(id => allReports.find(r => r.id === id)?.reportType === reportTitles.observations);
    }, [selectedReportIds, allReports]);

    const filterInputClasses = "mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white";
    const filterLabelClasses = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";

    return (
        <div className="p-4 sm:p-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">All Reports</h1>
                 {/* Bulk Actions Dropdown */}
                <div className="relative">
                    <button 
                        onClick={() => setIsBulkActionsOpen(prev => !prev)}
                        disabled={selectedReportIds.length === 0}
                        className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center"
                    >
                        Bulk Actions ({selectedReportIds.length})
                        <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </button>
                    {isBulkActionsOpen && selectedReportIds.length > 0 && (
                         <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white dark:bg-gray-700 ring-1 ring-black ring-opacity-5 z-10">
                            <div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
                                <button
                                    onClick={handleBulkMarkClosedClick}
                                    disabled={!isAnyObservationSelected}
                                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 disabled:text-gray-400 disabled:cursor-not-allowed"
                                    role="menuitem"
                                >
                                    Mark as Closed
                                </button>
                                <button
                                    onClick={handleBulkDeleteClick}
                                    className="block w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-600"
                                    role="menuitem"
                                >
                                    Delete Selected
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
                    {/* Report Type Filter */}
                    <div className="relative" ref={typeFilterRef}>
                        <label className={filterLabelClasses}>Report Type</label>
                        <button onClick={() => setIsTypeFilterOpen(prev => !prev)} className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm px-4 py-2 text-left text-sm text-gray-900 dark:text-white">
                            {filters.types.length > 0 ? `${filters.types.length} selected` : 'All Types'}
                        </button>
                        {isTypeFilterOpen && (
                            <div className="absolute z-10 mt-1 w-full bg-white dark:bg-gray-700 shadow-lg rounded-md border dark:border-gray-600 max-h-60 overflow-auto">
                                {Object.values(reportTitles).map(type => (
                                    <label key={type} className="flex items-center px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-600">
                                        <input type="checkbox" className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600" checked={filters.types.includes(type)} onChange={() => handleTypeFilterChange(type)} />
                                        <span className="ml-3 text-gray-700 dark:text-gray-300">{type}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>
                    {/* Project Filter */}
                    <div>
                        <label htmlFor="project" className={filterLabelClasses}>Project</label>
                        <select id="project" name="project" value={filters.project} onChange={handleFilterChange} className={filterInputClasses}>
                            {projects.map(p => <option key={p} value={p}>{p === 'all' ? 'All Projects' : p}</option>)}
                        </select>
                    </div>
                    {/* Date Filters */}
                    <div>
                        <label htmlFor="startDate" className={filterLabelClasses}>From</label>
                        <input type="date" name="startDate" id="startDate" value={filters.startDate} onChange={handleFilterChange} className={filterInputClasses}/>
                    </div>
                    <div>
                        <label htmlFor="endDate" className={filterLabelClasses}>To</label>
                        <input type="date" name="endDate" id="endDate" value={filters.endDate} onChange={handleFilterChange} className={filterInputClasses}/>
                    </div>
                    {/* Reset Button */}
                    <div>
                        <button onClick={() => setFilters(initialFilters)} className="w-full bg-gray-200 text-gray-700 dark:bg-gray-600 dark:text-gray-200 font-bold py-2 px-4 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">
                            Reset Filters
                        </button>
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th scope="col" className="px-6 py-3">
                                    <input 
                                        type="checkbox"
                                        className="rounded text-blue-600 focus:ring-blue-500 dark:bg-gray-900 dark:border-gray-600"
                                        checked={filteredAndSortedReports.length > 0 && selectedReportIds.length === filteredAndSortedReports.length}
                                        onChange={handleSelectAll}
                                        ref={input => { if (input) input.indeterminate = selectedReportIds.length > 0 && selectedReportIds.length < filteredAndSortedReports.length; }}
                                    />
                                </th>
                                {['date', 'project', 'reportType', 'details'].map(key => (
                                    <th key={key} scope="col" onClick={() => requestSort(key)} className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600">
                                        <div className="flex items-center">
                                           <span>{key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase())}</span>
                                           <span className="ml-2">{getSortIcon(key)}</span>
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
                            {filteredAndSortedReports.map((report) => (
                                <tr key={report.id} className={`hover:bg-gray-50 dark:hover:bg-gray-700 ${selectedReportIds.includes(report.id) ? 'bg-blue-50 dark:bg-blue-900/50' : ''}`}>
                                    <td className="px-6 py-4">
                                        <input 
                                            type="checkbox"
                                            className="rounded text-blue-600 focus:ring-blue-500 dark:bg-gray-900 dark:border-gray-600"
                                            checked={selectedReportIds.includes(report.id)}
                                            onChange={() => handleSelectOne(report.id)}
                                        />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">{new Date(report.date).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-100 font-medium">{report.project}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">{report.reportType}</td>
                                    <td className="px-6 py-4 whitespace-normal text-sm text-gray-600 dark:text-gray-400 max-w-md">
                                      <div className="flex items-center">
                                        {report.isPendingSync && <Icon iconName="sync-pending" className="h-5 w-5 mr-2 text-gray-400 dark:text-gray-500 flex-shrink-0" title="Pending sync" />}
                                        <span className="truncate">{getReportDetails(report)}</span>
                                      </div>
                                    </td>
                                </tr>
                            ))}
                              {filteredAndSortedReports.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="text-center py-10 text-gray-500 dark:text-gray-400">No reports match the current filters.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                 <div className="px-6 py-4 border-t dark:border-gray-700 text-sm text-gray-600 dark:text-gray-400">
                    Showing <span className="font-bold text-gray-800 dark:text-gray-200">{filteredAndSortedReports.length}</span> of <span className="font-bold text-gray-800 dark:text-gray-200">{allReports.length}</span> total reports.
                    {selectedReportIds.length > 0 && <span className="ml-2 font-bold text-blue-600 dark:text-blue-400">{selectedReportIds.length} selected.</span>}
                </div>
            </div>
        </div>
    );
};