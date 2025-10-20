import React, { useState, useEffect, useCallback } from 'react';
import { ManagementView } from './components/dashboards/ManagementView';
import { ManagerView } from './components/dashboards/ManagerView';
import { SiteOfficerView } from './components/dashboards/SiteOfficerView';
import { AllReportsView } from './components/AllReportsView';
import { ReportForm } from './components/ReportForm';
import { AppData, Observation } from './types';
import { exportDataAsCsv } from './utils/export';
import { Login } from './components/Login';
import { SOSModal } from './components/SOSModal';
import { Icon } from './constants';
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini AI
const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  console.error("Gemini API key is not set. Real-time SOS feature will not work.");
}
const ai = new GoogleGenAI({ apiKey: API_KEY! });


// Mock data for demonstration including new types
const initialData: AppData = {
  observations: [
    { id: 'obs1', date: '2023-10-15T10:00:00Z', project: 'Project Alpha', location: 'Site A', type: 'Unsafe Act', description: 'Worker not wearing a helmet.', riskLevel: 'Medium', actionTaken: 'Work stopped, safety briefing conducted.', reportedBy: 'John Doe', status: 'Closed' },
    { id: 'obs2', date: '2023-10-20T14:30:00Z', project: 'Project Beta', location: 'Site B', type: 'Unsafe Condition', description: 'Exposed wiring near a walkway.', riskLevel: 'High', actionTaken: 'Area cordoned off, electrician called.', reportedBy: 'Jane Smith', status: 'Open' },
    { id: 'obs3', date: '2023-11-05T09:00:00Z', project: 'Project Alpha', location: 'Site C', type: 'Unsafe Condition', description: 'Slippery surface due to oil spill.', riskLevel: 'High', actionTaken: 'Area cleaned and warning signs posted.', reportedBy: 'John Doe', status: 'Closed' },
  ],
  nearMisses: [
    { id: 'nm1', date: '2023-10-25T11:00:00Z', project: 'Project Gamma', location: 'Warehouse', type: 'Near Miss Incident', description: 'A heavy box fell from a shelf, narrowly missing a worker.', potentialSeverity: 'High', actionTaken: 'Shelving units inspected and secured.', reportedBy: 'Peter Jones' },
     { id: 'nm2', date: '2023-11-10T15:00:00Z', project: 'Project Beta', location: 'Site B', type: 'Near Miss Incident', description: 'Scaffolding pipe slipped during dismantling, no one was underneath.', potentialSeverity: 'High', actionTaken: 'Review of dismantling procedure.', reportedBy: 'Jane Smith' },
  ],
  trainings: [
    { id: 'tr1', date: '2023-10-05T09:00:00Z', project: 'All Projects', trainingType: 'Special Technical Training', topic: 'Working at Heights', durationHours: 2, attendees: 50, conductedBy: 'Safety Corp' },
    { id: 'tr2', date: '2023-11-02T09:00:00Z', project: 'All Projects', trainingType: 'Induction Training', topic: 'New Employee Orientation', durationHours: 4, attendees: 15, conductedBy: 'HR Dept', contractor: 'New Hires Inc.' },
    { id: 'tr3', date: '2023-11-15T08:00:00Z', project: 'Project Alpha', trainingType: 'Daily Training Talk', topic: 'Toolbox Talk on PPE', durationHours: 0.25, attendees: 25, conductedBy: 'John Doe' },
    { id: 'tr4', date: '2023-11-20T08:30:00Z', project: 'Project Beta', trainingType: 'PEP Talk', topic: 'Pre-Job Briefing for Crane Operation', durationHours: 0.5, attendees: 8, conductedBy: 'Jane Smith' },
  ],
  firstAidCases: [
    { id: 'fa1', date: '2023-10-18T16:00:00Z', project: 'Project Alpha', personName: 'Worker A', description: 'Minor cut on hand from sharp edge.', treatment: 'Cleaned and bandaged on site.', reportedBy: 'John Doe' },
  ],
  safetyAdvisoryWarnings: [
    { id: 'saw1', date: '2023-10-22T13:00:00Z', project: 'Project Beta', location: 'Scaffolding Area', severity: 'Medium', description: 'Incomplete scaffolding inspection records.', correctiveActions: 'Complete inspection and update records.', issuedBy: 'Jane Smith' },
  ],
  stopWorkOrders: [
    { id: 'swo1', date: '2023-11-01T11:00:00Z', project: 'Project Gamma', location: 'Excavation Site', reason: 'Unsafe excavation slope, risk of collapse.', actionsRequired: 'Re-assess slope and install shoring.', issuedBy: 'Corporate Safety' },
  ],
  dangerousOccurrences: [
    { id: 'do1', date: '2023-11-12T10:00:00Z', project: 'Project Alpha', location: 'Crane Area', description: 'Crane load slipped but was caught by safety latches.', potentialConsequence: 'Catastrophic failure, multiple fatalities.', reportedBy: 'John Doe' },
  ],
  sicMeetings: [
    { id: 'sic1', date: '2023-11-08T14:00:00Z', project: 'Project Beta', attendees: 'Jane Smith (Site-In-Charge), Lead Engineers', discussionPoints: 'Review of recent near-miss incident, reinforcement of safety procedures.', actionItems: 'All engineers to re-brief their teams on dismantling protocol.' },
  ],
  goodPractices: [
    { id: 'gp1', date: '2023-10-28T15:00:00Z', project: 'Project Alpha', location: 'Fabrication Yard', description: 'Worker-designed tool holder that prevents dropped objects.', reportedBy: 'John Doe' },
  ],
};

type View = 'management' | 'manager' | 'site-officer' | 'all-reports';
type UserRole = 'management' | 'manager' | 'site-officer';
type Theme = 'light' | 'dark';

const LOCAL_STORAGE_KEY = 'meilHseAppData';
const SYNC_QUEUE_KEY = 'meilHseSyncQueue';
const THEME_KEY = 'meilHseTheme';

const App: React.FC = () => {
    const [data, setData] = useState<AppData>(() => {
    let finalData: AppData = initialData;
    try {
      const savedData = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (savedData) {
        finalData = JSON.parse(savedData);
      }
    } catch (error) {
      console.error("Failed to parse data from localStorage", error);
    }
    
    // Merge offline queue into the main data on initial load
    try {
        const queue = JSON.parse(localStorage.getItem(SYNC_QUEUE_KEY) || '[]');
        if (queue.length > 0) {
            queue.forEach((item: { report: any, type: keyof AppData }) => {
                const currentReports = finalData[item.type] || [];
                // Avoid duplicates if app was closed mid-sync or data is already there
                if (!currentReports.some(r => r.id === item.report.id)) {
                     finalData[item.type] = [...currentReports, item.report];
                }
            });
        }
    } catch (error) {
        console.error("Failed to parse sync queue from localStorage", error);
    }

    return finalData;
  });

  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem(THEME_KEY) as Theme) || 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    // The standard way to implement Tailwind dark mode is to just add/remove the 'dark' class.
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const syncOfflineReports = useCallback(async () => {
    const queue = JSON.parse(localStorage.getItem(SYNC_QUEUE_KEY) || '[]');
    if (queue.length === 0) return;

    // In a real app, you would send each report to a server.
    // For this simulation, we just mark them as synced by removing the flag.
    console.log(`Syncing ${queue.length} offline reports...`);

    setData(prevData => {
        const newData = { ...prevData };
        const syncedReportIds = new Set(queue.map((item: any) => item.report.id));

        for (const key in newData) {
            const reportKey = key as keyof AppData;
            const reports = newData[reportKey];
            if (Array.isArray(reports)) {
                // @ts-ignore
                newData[reportKey] = reports.map(report => {
                    if (syncedReportIds.has(report.id)) {
                        const { isPendingSync, ...syncedReport } = report;
                        return syncedReport;
                    }
                    return report;
                });
            }
        }
        return newData;
    });

    localStorage.removeItem(SYNC_QUEUE_KEY);
    console.log('Sync complete.');
  }, []);

  useEffect(() => {
    const handleOnline = () => {
        console.log('App is online');
        setIsOnline(true);
        syncOfflineReports();
    };
    const handleOffline = () => {
        console.log('App is offline');
        setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    // Initial sync check on load
    if (navigator.onLine) {
        syncOfflineReports();
    }

    return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
    };
  }, [syncOfflineReports]);


  useEffect(() => {
    try {
       // Filter out pending reports before saving to main storage
      const dataToSave = { ...data };
      for (const key in dataToSave) {
          const reportKey = key as keyof AppData;
          const reports = dataToSave[reportKey];
          if (Array.isArray(reports)) {
              // @ts-ignore
              dataToSave[reportKey] = reports.filter(report => !report.isPendingSync);
          }
      }
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (error) {
      console.error("Failed to save data to localStorage", error);
    }
  }, [data]);

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUserRole, setCurrentUserRole] = useState<UserRole | null>(null);
  const [currentView, setCurrentView] = useState<View>('management');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSOSOpen, setIsSOSOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLoginSuccess = (role: UserRole) => {
    setIsAuthenticated(true);
    setCurrentUserRole(role);
    // Set a default view based on the user's role
    switch (role) {
        case 'management':
            setCurrentView('management');
            break;
        case 'manager':
            setCurrentView('manager');
            break;
        case 'site-officer':
            setCurrentView('site-officer');
            break;
        default:
            setCurrentView('management');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUserRole(null);
  };
  
  const handleSetView = (view: View) => {
      // Enforce access control for management role
      if (currentUserRole === 'management' && view !== 'management' && view !== 'all-reports') {
          alert("Access to this view is restricted for your role. You will be logged out.");
          handleLogout();
      } else {
          setCurrentView(view);
      }
  };


  const handleAddReport = (report: any, type: keyof AppData) => {
    const newReport = { ...report, id: new Date().toISOString() };
    
    if (!isOnline) {
        newReport.isPendingSync = true;
        const queue = JSON.parse(localStorage.getItem(SYNC_QUEUE_KEY) || '[]');
        queue.push({ report: newReport, type });
        localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(queue));
    }

    setData(prevData => {
        const currentReports = prevData[type] || [];
        return {
            ...prevData,
            [type]: [...currentReports, newReport],
        };
    });
    setIsFormOpen(false);
    setCurrentView('all-reports');
  };

  const handleBulkDelete = (idsToDelete: string[]) => {
    setData(prevData => {
        const newData = { ...prevData };
        const idSet = new Set(idsToDelete);

        for (const key in newData) {
            const reportKey = key as keyof AppData;
            const reports = newData[reportKey];
            if (Array.isArray(reports)) {
                // @ts-ignore
                newData[reportKey] = reports.filter(report => !idSet.has(report.id));
            }
        }
        return newData;
    });
  };

  const handleBulkUpdateStatus = (idsToUpdate: string[], status: 'Open' | 'Closed') => {
      setData(prevData => ({
          ...prevData,
          observations: prevData.observations.map(obs => 
              idsToUpdate.includes(obs.id) ? { ...obs, status } : obs
          ),
      }));
  };
  
  const handleSendSOS = async (sosData: {
    location: { latitude: number; longitude: number; } | null;
    emergencyType: string;
    details: string;
    manualLocation: { siteSector: string; nearbyLandmark: string; approxCoordinates: string; };
  }): Promise<string | null> => {
     if (!API_KEY) {
      console.error("SOS call failed: API Key not configured.");
      return "ERROR: API Key not configured. Please contact admin.";
    }

    const prompt = `
**URGENT - EMERGENCY ALERT DISPATCH**

You are an automated emergency dispatch system for MEIL infrastructure projects.
An SOS has been triggered from the official HSE Safety App. Your task is to generate a clear, concise, and formal alert message that can be broadcasted to the site's Emergency Response Team via SMS and radio.

**INCIDENT DETAILS:**
- **REPORTING USER ROLE:** ${currentUserRole || 'Unknown'}
- **TIME OF ALERT:** ${new Date().toUTCString()}
- **EMERGENCY TYPE:** ${sosData.emergencyType}
- **LOCATION (GPS):** ${sosData.location ? `Coordinates: ${sosData.location.latitude.toFixed(6)}, ${sosData.location.longitude.toFixed(6)}` : "GPS LOCATION NOT AVAILABLE."}
- **LOCATION (MANUAL):** ${sosData.manualLocation.siteSector || sosData.manualLocation.nearbyLandmark || sosData.manualLocation.approxCoordinates ? `Sector/Area: ${sosData.manualLocation.siteSector || 'Not provided'}. Landmark: ${sosData.manualLocation.nearbyLandmark || 'Not provided'}. Approx. Coords: ${sosData.manualLocation.approxCoordinates || 'Not provided'}` : "Not provided."}
- **ADDITIONAL DETAILS FROM USER:** ${sosData.details || "None provided."}

**INSTRUCTIONS:**
1. Start the message with "CRITICAL ALERT:".
2. Clearly state the type and location of the emergency, prioritizing manual location details if provided.
3. If GPS is unavailable and no manual location is given, emphasize this with "!! LOCATION UNCONFIRMED !!"
4. Include all provided details.
5. Conclude with "All designated personnel respond immediately according to protocol."

Generate the alert message now.
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });
      return response.text;
    } catch (error) {
      console.error("Error calling Gemini API for SOS:", error);
      return null;
    }
  };


  const renderView = () => {
    switch (currentView) {
      case 'management':
        return <ManagementView data={data} theme={theme} />;
      case 'manager':
        return <ManagerView data={data} theme={theme} />;
      case 'site-officer':
        return <SiteOfficerView data={data} />;
      case 'all-reports':
        return <AllReportsView 
            data={data} 
            onBulkDelete={handleBulkDelete}
            onBulkUpdateStatus={handleBulkUpdateStatus}
        />;
      default:
        return <ManagementView data={data} theme={theme} />;
    }
  };

  const allNavItems: {key: View, label: string}[] = [
      { key: 'management', label: 'Management View' },
      { key: 'manager', label: 'Manager View' },
      { key: 'site-officer', label: 'Site Officer View' },
      { key: 'all-reports', label: 'All Reports' },
  ];
  
  // Filter navigation items based on user role
  const navItems = currentUserRole === 'management'
    ? allNavItems.filter(item => item.key === 'management' || item.key === 'all-reports')
    : allNavItems;


  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen font-sans">
       {!isOnline && (
            <div className="bg-yellow-500 text-white text-center p-2 font-semibold sticky top-0 z-50">
                You are currently offline. Reports will be saved locally and synced when you reconnect.
            </div>
        )}
       <header className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-40">
        <nav className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex-shrink-0">
             <h1 className="text-xl font-bold text-gray-800 dark:text-white">MEIL HSE Dashboard</h1>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center flex-wrap gap-2">
            {navItems.map(item => (
                 <button 
                    key={item.key}
                    onClick={() => handleSetView(item.key)}
                    className={`px-3 py-2 rounded-md text-sm font-medium ${currentView === item.key ? 'bg-blue-600 text-white' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                 >
                    {item.label}
                 </button>
            ))}
             <button
              onClick={() => setIsFormOpen(true)}
              className="bg-green-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-600 transition-colors"
            >
              New Report
            </button>
            <button
              onClick={() => exportDataAsCsv(data)}
              className="bg-gray-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors"
            >
              Export CSV
            </button>
            <button
              onClick={handleLogout}
              className="bg-yellow-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-yellow-600 transition-colors"
            >
              Logout
            </button>
            <button
                onClick={toggleTheme}
                className="p-2 rounded-full text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                aria-label="Toggle dark mode"
              >
                <Icon iconName={theme === 'light' ? 'moon' : 'sun'} />
            </button>
            <button
              onClick={() => setIsSOSOpen(true)}
              className="bg-red-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-300 transition-all duration-300 animate-pulse flex items-center space-x-2"
              aria-label="Emergency SOS"
            >
              <Icon iconName="sos" className="h-5 w-5"/>
              <span>SOS</span>
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={() => setIsSOSOpen(true)}
              className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-300 animate-pulse"
              aria-label="Emergency SOS"
            >
              <Icon iconName="sos" className="h-6 w-6" />
            </button>
             <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
                aria-controls="mobile-menu"
                aria-expanded={isMenuOpen}
             >
                <span className="sr-only">Open main menu</span>
                <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                  {isMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
             </button>
          </div>
        </nav>

        {/* Mobile Dropdown Menu */}
        {isMenuOpen && (
            <div className="md:hidden" id="mobile-menu">
                <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                     {navItems.map(item => (
                        <button 
                            key={item.key}
                            onClick={() => { handleSetView(item.key); setIsMenuOpen(false); }}
                            className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium ${currentView === item.key ? 'bg-blue-600 text-white' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
                <div className="pt-4 pb-3 border-t border-gray-200 dark:border-gray-700">
                    <div className="px-2 space-y-2">
                        <button
                          onClick={() => { setIsFormOpen(true); setIsMenuOpen(false); }}
                          className="block w-full text-left bg-green-500 text-white font-bold py-2 px-3 rounded-md hover:bg-green-600 transition-colors"
                        >
                          New Report
                        </button>
                        <button
                          onClick={() => { exportDataAsCsv(data); setIsMenuOpen(false); }}
                          className="block w-full text-left bg-gray-600 text-white font-bold py-2 px-3 rounded-md hover:bg-gray-700 transition-colors"
                        >
                          Export CSV
                        </button>
                        <button
                          onClick={() => { handleLogout(); setIsMenuOpen(false); }}
                          className="block w-full text-left bg-yellow-500 text-white font-bold py-2 px-3 rounded-md hover:bg-yellow-600 transition-colors"
                        >
                          Logout
                        </button>
                        <button
                          onClick={() => { toggleTheme(); setIsMenuOpen(false); }}
                          className="block w-full text-left bg-gray-500 dark:bg-gray-600 text-white font-bold py-2 px-3 rounded-md hover:bg-gray-600 dark:hover:bg-gray-500 transition-colors"
                        >
                           Switch to {theme === 'light' ? 'Dark' : 'Light'} Mode
                        </button>
                    </div>
                </div>
            </div>
        )}
      </header>
      <main className="container mx-auto px-6 py-4">
        {renderView()}
      </main>
      <ReportForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleAddReport}
      />
      <SOSModal
        isOpen={isSOSOpen}
        onClose={() => setIsSOSOpen(false)}
        onSend={handleSendSOS}
      />
    </div>
  );
};

export default App;