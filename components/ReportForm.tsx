import React, { useState, useEffect } from 'react';
import { Modal } from './ui/Modal';
import { AppData, Training } from '../types';
import { analyzeRiskLevel } from '../services/geminiService';
import { Icon } from '../constants';

interface ReportFormProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (report: any, type: keyof AppData) => void;
}

type ReportType =
  | 'observations'
  | 'nearMisses'
  | 'trainings'
  | 'firstAidCases'
  | 'safetyAdvisoryWarnings'
  | 'stopWorkOrders'
  | 'dangerousOccurrences'
  | 'sicMeetings'
  | 'goodPractices';

const reportTypeOptions: { value: ReportType; label: string, category: string }[] = [
    { value: 'observations', label: 'Safety Observation', category: 'Incidents' },
    { value: 'nearMisses', label: 'Near Miss', category: 'Incidents' },
    { value: 'dangerousOccurrences', label: 'Dangerous Occurrence', category: 'Incidents' },
    { value: 'firstAidCases', label: 'First-Aid Case', category: 'Incidents' },
    { value: 'trainings', label: 'Training', category: 'Proactive Measures' },
    { value: 'safetyAdvisoryWarnings', label: 'Safety Advisory Warning (SAW)', category: 'Controls' },
    { value: 'stopWorkOrders', label: 'Stop Work Order (SWO)', category: 'Controls' },
    { value: 'sicMeetings', label: 'SIC Meeting', category: 'Communication' },
    { value: 'goodPractices', label: 'Good Practice', category: 'Proactive Measures' },
];

const initialFormState = {
    project: 'Project Alpha',
    location: '',
    description: '',
    riskLevel: 'Low',
    actionTaken: '',
    reportedBy: '',
    status: 'Open',
    potentialSeverity: 'Low',
    trainingType: 'Daily Training Talk',
    topic: '',
    durationHours: 1,
    attendees: 10,
    conductedBy: '',
    contractor: '',
    personName: '',
    treatment: '',
    severity: 'Low',
    correctiveActions: '',
    issuedBy: '',
    reason: '',
    actionsRequired: '',
    potentialConsequence: '',
    discussionPoints: '',
    actionItems: '',
};

const inputBaseClasses = "shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 dark:border-gray-600";
const labelBaseClasses = "block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2";

export const ReportForm: React.FC<ReportFormProps> = ({ isOpen, onClose, onSubmit }) => {
    const [reportType, setReportType] = useState<ReportType>('observations');
    const [formData, setFormData] = useState(initialFormState);
    const [isAnalyzingRisk, setIsAnalyzingRisk] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<{ justification: string } | null>(null);


    useEffect(() => {
        // Reset form when modal is opened or type changes
        setFormData(initialFormState);
        setAnalysisResult(null);
    }, [isOpen, reportType]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (name === 'description') {
            setAnalysisResult(null); // Clear previous analysis if description changes
        }
    };

    const handleAnalyzeRisk = async () => {
        if (!formData.description.trim()) {
            alert("Please enter a description first.");
            return;
        }
        setIsAnalyzingRisk(true);
        setAnalysisResult(null);
        const result = await analyzeRiskLevel(formData.description);
        if (result) {
            setFormData(prev => ({ ...prev, riskLevel: result.suggestedRiskLevel }));
            setAnalysisResult({ justification: result.justification });
        } else {
            alert("AI risk analysis failed. Please select a risk level manually.");
        }
        setIsAnalyzingRisk(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const commonData = {
            id: new Date().toISOString(),
            date: new Date().toISOString(),
            project: formData.project,
        };

        let reportData;
        switch (reportType) {
            case 'observations':
                reportData = { ...commonData, location: formData.location, type: 'Safety Observation', description: formData.description, riskLevel: formData.riskLevel, actionTaken: formData.actionTaken, reportedBy: formData.reportedBy, status: formData.status };
                break;
            case 'nearMisses':
                 reportData = { ...commonData, location: formData.location, type: 'Near Miss Incident', description: formData.description, potentialSeverity: formData.potentialSeverity, actionTaken: formData.actionTaken, reportedBy: formData.reportedBy };
                break;
            case 'trainings':
                 reportData = { ...commonData, trainingType: formData.trainingType, topic: formData.topic, durationHours: Number(formData.durationHours), attendees: Number(formData.attendees), conductedBy: formData.conductedBy, ...(formData.trainingType === 'Induction Training' && { contractor: formData.contractor }) };
                break;
            case 'firstAidCases':
                reportData = { ...commonData, personName: formData.personName, description: formData.description, treatment: formData.treatment, reportedBy: formData.reportedBy };
                break;
            case 'safetyAdvisoryWarnings':
                reportData = { ...commonData, location: formData.location, severity: formData.severity, description: formData.description, correctiveActions: formData.correctiveActions, issuedBy: formData.issuedBy };
                break;
            case 'stopWorkOrders':
                reportData = { ...commonData, location: formData.location, reason: formData.reason, actionsRequired: formData.actionsRequired, issuedBy: formData.issuedBy };
                break;
            case 'dangerousOccurrences':
                reportData = { ...commonData, location: formData.location, description: formData.description, potentialConsequence: formData.potentialConsequence, reportedBy: formData.reportedBy };
                break;
            case 'sicMeetings':
                reportData = { ...commonData, attendees: formData.attendees, discussionPoints: formData.discussionPoints, actionItems: formData.actionItems };
                break;
            case 'goodPractices':
                reportData = { ...commonData, location: formData.location, description: formData.description, reportedBy: formData.reportedBy };
                break;
            default:
                console.error("Unknown report type");
                return;
        }
        
        onSubmit(reportData, reportType);
    };
    
    const renderFields = () => {
        const commonFields = (
            <>
                <div className="mb-4">
                    <label className={labelBaseClasses}>Project</label>
                    <input type="text" name="project" value={formData.project} onChange={handleInputChange} className={inputBaseClasses} />
                </div>
            </>
        );

        switch (reportType) {
            case 'observations': return <>
                {commonFields}
                <InputField label="Location" name="location" value={formData.location} onChange={handleInputChange} />
                <TextAreaField label="Description" name="description" value={formData.description} onChange={handleInputChange} />
                
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                     <label className={labelBaseClasses}>Risk Level</label>
                     <button
                        type="button"
                        onClick={handleAnalyzeRisk}
                        disabled={!formData.description.trim() || isAnalyzingRisk}
                        className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 disabled:text-gray-400 disabled:cursor-not-allowed flex items-center"
                    >
                         {isAnalyzingRisk ? (
                             <>
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                Analyzing...
                             </>
                         ) : (
                             '✨ Analyze Risk with AI'
                         )}
                     </button>
                  </div>
                  <select name="riskLevel" value={formData.riskLevel} onChange={handleInputChange} className={inputBaseClasses}>
                     {['Low', 'Medium', 'High'].map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                   {analysisResult && (
                        <div className="mt-2 text-sm text-blue-800 bg-blue-100 dark:text-blue-200 dark:bg-blue-900/50 border-l-4 border-blue-500 p-3 rounded-md">
                            <span className="font-semibold">Justification:</span> {analysisResult.justification}
                        </div>
                    )}
                </div>

                <InputField label="Action Taken" name="actionTaken" value={formData.actionTaken} onChange={handleInputChange} />
                <InputField label="Reported By" name="reportedBy" value={formData.reportedBy} onChange={handleInputChange} />
                <SelectField label="Status" name="status" value={formData.status} onChange={handleInputChange} options={['Open', 'Closed']} />
            </>;
            case 'nearMisses': return <>
                {commonFields}
                <InputField label="Location" name="location" value={formData.location} onChange={handleInputChange} />
                <TextAreaField label="Description" name="description" value={formData.description} onChange={handleInputChange} />
                <SelectField label="Potential Severity" name="potentialSeverity" value={formData.potentialSeverity} onChange={handleInputChange} options={['Low', 'Medium', 'High']} />
                <InputField label="Action Taken" name="actionTaken" value={formData.actionTaken} onChange={handleInputChange} />
                <InputField label="Reported By" name="reportedBy" value={formData.reportedBy} onChange={handleInputChange} />
            </>;
            case 'trainings': return <>
                {commonFields}
                <SelectField label="Training Type" name="trainingType" value={formData.trainingType} onChange={handleInputChange} options={['Induction Training', 'Daily Training Talk', 'PEP Talk', 'Special Technical Training']} />
                {formData.trainingType === 'Induction Training' && <InputField label="Contractor" name="contractor" value={formData.contractor} onChange={handleInputChange} />}
                <InputField label="Topic" name="topic" value={formData.topic} onChange={handleInputChange} />
                <InputField label="Duration (Hours)" name="durationHours" type="number" value={formData.durationHours} onChange={handleInputChange} />
                <InputField label="Attendees" name="attendees" type="number" value={formData.attendees} onChange={handleInputChange} />
                <InputField label="Conducted By" name="conductedBy" value={formData.conductedBy} onChange={handleInputChange} />
            </>;
            case 'firstAidCases': return <>
                {commonFields}
                <InputField label="Person's Name" name="personName" value={formData.personName} onChange={handleInputChange} />
                <TextAreaField label="Description of Injury" name="description" value={formData.description} onChange={handleInputChange} />
                <TextAreaField label="Treatment Given" name="treatment" value={formData.treatment} onChange={handleInputChange} />
                <InputField label="Reported By" name="reportedBy" value={formData.reportedBy} onChange={handleInputChange} />
            </>;
             case 'safetyAdvisoryWarnings': return <>
                {commonFields}
                <InputField label="Location" name="location" value={formData.location} onChange={handleInputChange} />
                <SelectField label="Severity" name="severity" value={formData.severity} onChange={handleInputChange} options={['Low', 'Medium', 'High']} />
                <TextAreaField label="Description" name="description" value={formData.description} onChange={handleInputChange} />
                <TextAreaField label="Corrective Actions" name="correctiveActions" value={formData.correctiveActions} onChange={handleInputChange} />
                <InputField label="Issued By" name="issuedBy" value={formData.issuedBy} onChange={handleInputChange} />
            </>;
            case 'stopWorkOrders': return <>
                {commonFields}
                <InputField label="Location" name="location" value={formData.location} onChange={handleInputChange} />
                <TextAreaField label="Reason for Stoppage" name="reason" value={formData.reason} onChange={handleInputChange} />
                <TextAreaField label="Actions Required to Resume" name="actionsRequired" value={formData.actionsRequired} onChange={handleInputChange} />
                <InputField label="Issued By" name="issuedBy" value={formData.issuedBy} onChange={handleInputChange} />
            </>;
            case 'dangerousOccurrences': return <>
                {commonFields}
                <InputField label="Location" name="location" value={formData.location} onChange={handleInputChange} />
                <TextAreaField label="Description of Occurrence" name="description" value={formData.description} onChange={handleInputChange} />
                <TextAreaField label="Potential Consequence" name="potentialConsequence" value={formData.potentialConsequence} onChange={handleInputChange} />
                <InputField label="Reported By" name="reportedBy" value={formData.reportedBy} onChange={handleInputChange} />
            </>;
            case 'sicMeetings': return <>
                {commonFields}
                <InputField label="Attendees" name="attendees" value={formData.attendees} onChange={handleInputChange} />
                <TextAreaField label="Discussion Points" name="discussionPoints" value={formData.discussionPoints} onChange={handleInputChange} />
                <TextAreaField label="Action Items" name="actionItems" value={formData.actionItems} onChange={handleInputChange} />
            </>;
            case 'goodPractices': return <>
                {commonFields}
                <InputField label="Location" name="location" value={formData.location} onChange={handleInputChange} />
                <TextAreaField label="Description of Good Practice" name="description" value={formData.description} onChange={handleInputChange} />
                <InputField label="Reported By" name="reportedBy" value={formData.reportedBy} onChange={handleInputChange} />
            </>;
            default: return null;
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Submit New HSE Report">
            <form onSubmit={handleSubmit}>
                <div className="mb-4">
                    <label className={labelBaseClasses}>Report Type</label>
                    <select
                        value={reportType}
                        onChange={(e) => setReportType(e.target.value as ReportType)}
                        className={inputBaseClasses}
                    >
                       {Object.entries(reportTypeOptions.reduce((acc, item) => {
                           acc[item.category] = [...(acc[item.category] || []), item];
                           return acc;
                       }, {} as {[key: string]: typeof reportTypeOptions})).map(([category, items]) => (
                           <optgroup label={category} key={category}>
                               {items.map(option => (
                                    <option key={option.value} value={option.value}>{option.label}</option>
                               ))}
                           </optgroup>
                       ))}
                    </select>
                </div>
                {renderFields()}
                <div className="flex items-center justify-end mt-6 pt-4 border-t dark:border-gray-700">
                    <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-gray-200 font-bold py-2 px-4 rounded-lg mr-2 hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
                    <button type="submit" className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700">Submit</button>
                </div>
            </form>
        </Modal>
    );
};

// Helper components for form fields
const InputField = ({ label, ...props }) => (
    <div className="mb-4">
        <label className={labelBaseClasses}>{label}</label>
        <input {...props} className={inputBaseClasses} />
    </div>
);
const TextAreaField = ({ label, ...props }) => (
    <div className="mb-4">
        <label className={labelBaseClasses}>{label}</label>
        <textarea {...props} rows={3} className={inputBaseClasses} />
    </div>
);
const SelectField = ({ label, options, ...props }) => (
    <div className="mb-4">
        <label className={labelBaseClasses}>{label}</label>
        <select {...props} className={inputBaseClasses}>
            {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
    </div>
);