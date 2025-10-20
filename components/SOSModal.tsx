import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Modal } from './ui/Modal';
import { Icon } from '../constants';

interface SOSModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (sosData: {
    location: { latitude: number; longitude: number; } | null;
    emergencyType: string;
    details: string;
    manualLocation: { siteSector: string; nearbyLandmark: string; approxCoordinates: string; };
  }) => Promise<string | null>;
}

const emergencyTypes = [
    'Medical Emergency',
    'Fire',
    'Structural Collapse',
    'Hazardous Material Spill',
    'Worker Trapped/Entangled',
    'Other',
];

export const SOSModal: React.FC<SOSModalProps> = ({ isOpen, onClose, onSend }) => {
    // State for form fields
    const [emergencyType, setEmergencyType] = useState(emergencyTypes[0]);
    const [details, setDetails] = useState('');
    const [siteSector, setSiteSector] = useState('');
    const [nearbyLandmark, setNearbyLandmark] = useState('');
    const [approxCoordinates, setApproxCoordinates] = useState('');

    // State for location
    const [location, setLocation] = useState<{ latitude: number; longitude: number; } | null>(null);
    const [locationStatus, setLocationStatus] = useState<'idle' | 'fetching' | 'success' | 'error'>('idle');

    // State for submission
    const [submissionState, setSubmissionState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
    const [responseMessage, setResponseMessage] = useState<string | null>(null);

    // State and refs for alarm
    const [isAlarmActive, setIsAlarmActive] = useState(false);
    const alarmRef = useRef<{ context: AudioContext | null; oscillator: OscillatorNode | null; gain: GainNode | null }>({ context: null, oscillator: null, gain: null });
    const vibrationIntervalRef = useRef<number | null>(null);
    
    const stopAlarm = useCallback(() => {
        if (alarmRef.current.oscillator) {
            alarmRef.current.oscillator.stop();
        }
        if (alarmRef.current.context && alarmRef.current.context.state !== 'closed') {
            alarmRef.current.context.close();
        }
        if (vibrationIntervalRef.current) {
            clearInterval(vibrationIntervalRef.current);
        }
        if (navigator.vibrate) {
            navigator.vibrate(0);
        }
        alarmRef.current = { context: null, oscillator: null, gain: null };
        vibrationIntervalRef.current = null;
        setIsAlarmActive(false);
    }, []);

    const startAlarm = useCallback(() => {
        if (alarmRef.current.context) return;
        try {
            const context = new (window.AudioContext || (window as any).webkitAudioContext)();
            const oscillator = context.createOscillator();
            const gain = context.createGain();

            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(1000, context.currentTime);
            gain.gain.setValueAtTime(0.5, context.currentTime);

            oscillator.connect(gain);
            gain.connect(context.destination);
            oscillator.start();

            if (navigator.vibrate) {
                vibrationIntervalRef.current = window.setInterval(() => navigator.vibrate(200), 500);
            }

            alarmRef.current = { context, oscillator, gain };
            setIsAlarmActive(true);
        } catch (error) {
            console.error("Could not start alarm:", error);
        }
    }, []);
    
    const handleClose = () => {
        if (submissionState === 'sending') return;
        stopAlarm();
        onClose();
    };


    useEffect(() => {
        if (isOpen) {
            setEmergencyType(emergencyTypes[0]);
            setDetails('');
            setSiteSector('');
            setNearbyLandmark('');
            setApproxCoordinates('');
            setLocation(null);
            setLocationStatus('idle');
            setSubmissionState('idle');
            setResponseMessage(null);
            setIsAlarmActive(false);
        } else {
            stopAlarm();
        }
    }, [isOpen, stopAlarm]);
    
    useEffect(() => {
        if (submissionState === 'success') {
            startAlarm();
        }
    }, [submissionState, startAlarm]);

    // Cleanup effect for when the component unmounts
    useEffect(() => {
        return () => {
            stopAlarm();
        };
    }, [stopAlarm]);

    const handleGetLocation = () => {
        setLocationStatus('fetching');
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude });
                setLocationStatus('success');
            },
            () => setLocationStatus('error')
        );
    };

    const handleSubmit = async () => {
        setSubmissionState('sending');
        setResponseMessage(null);
        const result = await onSend({ location, emergencyType, details, manualLocation: { siteSector, nearbyLandmark, approxCoordinates } });
        if (result) {
            setSubmissionState('success');
            setResponseMessage(result);
        } else {
            setSubmissionState('error');
            setResponseMessage('Failed to send SOS. Please check your connection and try again.');
        }
    };

    const isSendDisabled = submissionState === 'sending' || (!siteSector && !nearbyLandmark && !approxCoordinates && !location);
    const labelClasses = "block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2";
    const inputClasses = "shadow border rounded w-full py-2 px-3 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 dark:border-gray-600";
    const inputClassesSm = `${inputClasses} text-sm`;
    const emergencyNumber = "8917329037";
    const emergencyNumberWhatsapp = "918917329037"; // With country code for WhatsApp

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Emergency SOS Alert">
            {submissionState === 'idle' || submissionState === 'sending' ? (
                <div>
                    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6" role="alert">
                        <p className="font-bold">This is for REAL emergencies only.</p>
                        <p>Misuse of this system will result in disciplinary action.</p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className={labelClasses}>Type of Emergency</label>
                            <select value={emergencyType} onChange={(e) => setEmergencyType(e.target.value)} className={inputClasses} disabled={submissionState === 'sending'}>
                                {emergencyTypes.map(type => <option key={type} value={type}>{type}</option>)}
                            </select>
                        </div>
                        
                        <div>
                             <label className={labelClasses}>Location Information (Crucial)</label>
                             <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-md border dark:border-gray-600">
                                <button onClick={handleGetLocation} disabled={locationStatus === 'fetching'} className="w-full bg-blue-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-600 disabled:bg-blue-300 transition-colors flex items-center justify-center mb-2">
                                    {locationStatus === 'fetching' && <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="http://www.w3.org/2000/svg"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 * 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
                                    {locationStatus === 'idle' && 'Attempt to Get GPS Location'}
                                    {locationStatus === 'fetching' && 'Getting Location...'}
                                    {locationStatus === 'success' && 'GPS Location Acquired!'}
                                    {locationStatus === 'error' && 'GPS Failed. Use Manual Entry.'}
                                </button>
                                {locationStatus === 'success' && location && <p className="text-xs text-green-600 dark:text-green-400 text-center">Lat: {location.latitude.toFixed(5)}, Lon: {location.longitude.toFixed(5)}</p>}
                                {locationStatus === 'error' && <p className="text-xs text-red-600 dark:text-red-400 text-center">Could not get location. Please allow permissions or enter manually below.</p>}

                                <p className="text-center text-sm font-semibold my-2 text-gray-600 dark:text-gray-400">OR</p>

                                <label className="block text-gray-700 dark:text-gray-400 text-xs font-bold mb-1">Manual Location</label>
                                <input type="text" placeholder="Site Sector / Area (e.g., Zone C)" value={siteSector} onChange={e => setSiteSector(e.target.value)} className={`${inputClassesSm} mb-2`} disabled={submissionState === 'sending'} />
                                <input type="text" placeholder="Nearby Landmark (e.g., Near Crane #3)" value={nearbyLandmark} onChange={e => setNearbyLandmark(e.target.value)} className={`${inputClassesSm} mb-2`} disabled={submissionState === 'sending'} />
                                <input type="text" placeholder="Approximate Coordinates (if known)" value={approxCoordinates} onChange={e => setApproxCoordinates(e.target.value)} className={inputClassesSm} disabled={submissionState === 'sending'} />
                             </div>
                        </div>

                        <div>
                            <label className={labelClasses}>Additional Details (Optional)</label>
                            <textarea value={details} onChange={(e) => setDetails(e.target.value)} rows={3} className={inputClasses} placeholder="E.g., Number of injured, specific hazards..." disabled={submissionState === 'sending'} />
                        </div>
                    </div>

                    <div className="flex items-center justify-end mt-6 pt-4 border-t dark:border-gray-700">
                        <button type="button" onClick={handleClose} className="bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-gray-200 font-bold py-2 px-4 rounded-lg mr-2 hover:bg-gray-300 dark:hover:bg-gray-500" disabled={submissionState === 'sending'}>Cancel</button>
                        <button type="button" onClick={handleSubmit} disabled={isSendDisabled} className="bg-red-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-700 disabled:bg-red-300 disabled:cursor-not-allowed flex items-center justify-center transition-all duration-300 animate-pulse">
                            {submissionState === 'sending' ? (
                                <><svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="http://www.w3.org/2000/svg"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>SENDING...</>
                            ) : (
                                <><Icon iconName="sos" className="h-5 w-5 mr-2"/>SEND SOS ALERT</>
                            )}
                        </button>
                    </div>
                     {isSendDisabled && submissionState !== 'sending' && <p className="text-xs text-red-500 text-right mt-1">Please provide a location (GPS or manual) to enable sending.</p>}
                </div>
            ) : (
                 <div className="text-center py-4">
                    {submissionState === 'success' && (
                        <>
                            <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-gray-100">Alert Ready to Send!</h3>
                            <div className="mt-2 px-2">
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {isAlarmActive ? 'ALARM ACTIVATED! ' : ''}The emergency message is generated. Please take immediate action below.
                                </p>
                            </div>
                            <div className="mt-4 px-4 py-3">
                               <pre className="bg-gray-100 dark:bg-gray-900/50 p-4 rounded-md text-left text-sm whitespace-pre-wrap max-h-32 overflow-auto text-gray-800 dark:text-gray-200">{responseMessage}</pre>
                            </div>
                            
                            <div className="mt-6 px-4 space-y-3">
                                {isAlarmActive && (
                                    <div>
                                        <button
                                            onClick={stopAlarm}
                                            className="w-full inline-flex justify-center items-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-yellow-500 text-base font-medium text-white hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
                                        >
                                            <Icon iconName="stop" className="h-5 w-5 mr-3" />
                                            Silence Alarm
                                        </button>
                                    </div>
                                )}
                                <div>
                                    <a href={`tel:${emergencyNumber}`} className="w-full inline-flex justify-center items-center rounded-md border border-transparent shadow-sm px-4 py-3 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
                                        <Icon iconName="phone" className="h-5 w-5 mr-3" />
                                        Call Emergency Number
                                    </a>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Opens your phone's default dialer app.</p>
                                </div>
                                <div>
                                    <a href={`sms:${emergencyNumber}?body=${encodeURIComponent(responseMessage || '')}`} className="w-full inline-flex justify-center items-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                                        <Icon iconName="message" className="h-5 w-5 mr-3" />
                                        Send via SMS
                                    </a>
                                     <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Opens your phone's default messaging app.</p>
                                </div>
                                <div>
                                     <a href={`https://wa.me/${emergencyNumberWhatsapp}?text=${encodeURIComponent(responseMessage || '')}`} className="w-full inline-flex justify-center items-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-teal-500 text-base font-medium text-white hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500">
                                        <Icon iconName="whatsapp" className="h-5 w-5 mr-3" />
                                        Send via WhatsApp
                                    </a>
                                     <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Opens WhatsApp if installed.</p>
                                </div>
                            </div>
                        </>
                    )}
                     {submissionState === 'error' && (
                        <>
                            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                               <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                            </div>
                            <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-gray-100">SOS Failed to Send</h3>
                            <div className="mt-2 px-7 py-3">
                                <p className="text-sm text-gray-500 dark:text-gray-400">{responseMessage}</p>
                            </div>
                        </>
                    )}
                    <div className="mt-6 px-4">
                        <button type="button" onClick={handleClose} className="w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-700 text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:text-sm">
                            Close
                        </button>
                    </div>
                </div>
            )}
        </Modal>
    );
};