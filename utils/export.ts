import { AppData } from '../types';

const convertToCSV = (arr: any[]): string => {
  if (!arr || arr.length === 0) {
    return '';
  }
  const array = [Object.keys(arr[0])].concat(arr);

  return array.map(it => {
    return Object.values(it).map(value => {
        const val = String(value ?? '');
        if (val.includes(',') || val.includes('"')) {
            return `"${val.replace(/"/g, '""')}"`;
        }
        return val;
    }).join(',');
  }).join('\n');
};

const downloadCSV = (csvContent: string, fileName: string) => {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

export const exportDataAsCsv = (data: AppData) => {
  const reportTypes = Object.keys(data) as Array<keyof AppData>;
  reportTypes.forEach(reportType => {
    const reports = data[reportType];
    if (Array.isArray(reports) && reports.length > 0) {
      const csv = convertToCSV(reports);
      // Fix for: Implicit conversion of a 'symbol' to a 'string'
      downloadCSV(csv, `meil_hse_${String(reportType)}_${new Date().toISOString().split('T')[0]}.csv`);
    }
  });
};
