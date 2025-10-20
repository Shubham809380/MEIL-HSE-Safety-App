import React, { useState, useCallback, useEffect, useRef } from 'react';
import { generateHSEInsights } from '../services/geminiService';
import { AppData } from '../types';
import { Icon } from '../constants';

// Make SpeechRecognition types available on the window object
declare global {
    interface Window {
        SpeechRecognition: any;
        webkitSpeechRecognition: any;
        // FIX: Added 'readonly' to match the built-in 'speechSynthesis' type definition.
        readonly speechSynthesis: SpeechSynthesis;
    }
}

interface ActionableInsightsProps {
  data: AppData;
}

export const ActionableInsights: React.FC<ActionableInsightsProps> = ({ data }) => {
  const [insights, setInsights] = useState<string>('');
  const [loading, setLoading] = useState<false | 'generating'>(false);
  const [error, setError] = useState<string | null>(null);

  // State for voice assistant
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [voiceStatus, setVoiceStatus] = useState('');
  const speechRecognition = useRef<any>(null);

  const speakText = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) {
        setVoiceStatus("Sorry, your browser doesn't support text-to-speech.");
        return;
    }
    
    // Cancel any previous speech
    if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
    }
    
    // Sanitize text for better speech flow
    const textToSpeak = text
        .replace(/\*\*/g, '') // Remove bold markdown
        .replace(/#/g, '')   // Remove heading markdown
        .replace(/\* /g, 'Point: ') // Replace list bullets
        .replace(/^\d+\.\s/gm, (match) => `Point ${match.charAt(0)}: `);

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    
    utterance.onstart = () => {
        setIsSpeaking(true);
        setVoiceStatus('Speaking...');
    };
    
    utterance.onend = () => {
        setIsSpeaking(false);
        setVoiceStatus('Finished speaking.');
    };
    
    utterance.onerror = (event) => {
        console.error("Speech synthesis error", event);
        setIsSpeaking(false);
        setVoiceStatus("Sorry, I couldn't read the insights aloud.");
    };

    window.speechSynthesis.speak(utterance);
  }, []);


  const handleGenerateInsights = useCallback(async () => {
    setLoading('generating');
    setError(null);
    setInsights('');
    setVoiceStatus('');
    // Stop any speaking from previous actions
    if (window.speechSynthesis?.speaking) {
        window.speechSynthesis.cancel();
    }

    try {
      const result = await generateHSEInsights(data);
      setInsights(result);
      speakText(result); // Directly call speakText after getting the result
    } catch (err) {
      setError('Failed to generate insights. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [data, speakText]);

  // Effect for cleanup on unmount. This ensures speech stops if the component is removed.
  useEffect(() => {
    return () => {
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
        }
    }
  }, []);


  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        setVoiceStatus('Voice recognition not supported by this browser.');
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = true;

    recognition.onstart = () => {
        setIsListening(true);
        setVoiceStatus("Listening... Try saying 'Generate Insights'.");
        setTranscript('');
    };

    recognition.onresult = (event: any) => {
        const currentTranscript = Array.from(event.results)
            .map((result: any) => result[0])
            .map((result: any) => result.transcript)
            .join('');
        setTranscript(currentTranscript);

        if (event.results[0].isFinal) {
            const command = currentTranscript.toLowerCase().trim();
            if (command.includes('generate insights') || command.includes('analyze data') || command.includes('analyse data')) {
                setVoiceStatus('Command recognized. Generating insights...');
                handleGenerateInsights();
                recognition.stop();
            } else {
                setVoiceStatus(`Command not recognized. Please try saying 'Generate Insights'.`);
            }
        }
    };

    recognition.onerror = (event: any) => {
        let errorMessage = `Error: ${event.error}. Please try again.`;
        if (event.error === 'not-allowed') {
            errorMessage = "Microphone access denied. Please allow microphone permissions in your browser settings for this site.";
        } else if (event.error === 'no-speech') {
            errorMessage = "No speech was detected. Please ensure your microphone is working and try again.";
        } else if (event.error === 'network') {
            errorMessage = "A network error occurred. Please check your connection.";
        }
        setVoiceStatus(errorMessage);
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
    };

    recognition.onend = () => {
        setIsListening(false);
        // Don't clear status on natural end, so user can see the final result.
    };

    speechRecognition.current = recognition;

  }, [handleGenerateInsights]);

  const handleVoiceControlClick = () => {
      if (!speechRecognition.current) return;
      if (isListening) {
          speechRecognition.current.stop();
      } else {
          try {
            speechRecognition.current.start();
          } catch (e) {
            // FIX: Added curly braces to the catch block to fix a syntax error.
            console.error("Could not start recognition:", e);
            setVoiceStatus("Could not start listening. Please check browser permissions.");
          }
      }
  };
  
  const handleStopSpeaking = () => {
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }
  };


  const formattedInsights = insights.split('\n').map((line, index) => {
    if (line.startsWith('**') && line.endsWith('**')) {
      return <h3 key={index} className="text-lg font-semibold mt-4 mb-2 text-gray-800 dark:text-gray-200">{line.replace(/\*\*/g, '')}</h3>;
    }
    if (line.startsWith('* ') || line.match(/^\d+\.\s/)) {
        return <li key={index} className="ml-5 list-disc">{line.replace(/^\* |^\d+\.\s/, '')}</li>;
    }
    return <p key={index} className="mb-2">{line}</p>;
  });


  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mt-6">
      <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <span className="text-blue-600 mr-2"><Icon iconName="insights" /></span>
          Actionable Insights (Powered by Gemini)
        </h2>
        <div className="flex items-center gap-2">
           {isSpeaking ? (
                <button
                    onClick={handleStopSpeaking}
                    className="bg-yellow-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-yellow-600 transition-colors flex items-center"
                >
                    <Icon iconName="stop" className="h-5 w-5 mr-2" />
                    Stop Speaking
                </button>
            ) : (
                <>
                    <button
                      onClick={handleGenerateInsights}
                      disabled={!!loading || isListening}
                      className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors flex items-center"
                    >
                      {loading ? (
                         <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Generating...
                        </>
                      ) : 'Generate Insights'}
                    </button>
                    <button
                        onClick={handleVoiceControlClick}
                        disabled={!!loading || !speechRecognition.current}
                        title="Use Voice Command"
                        className={`p-2 rounded-full transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed ${
                            isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                        }`}
                    >
                        <Icon iconName="microphone" className="h-5 w-5" />
                    </button>
                </>
            )}
        </div>
      </div>
      
      {(isListening || voiceStatus) && (
        <div className="text-center py-2 text-sm text-gray-600 dark:text-gray-400 border-t border-b dark:border-gray-700 mb-4">
            <p className="font-semibold">{voiceStatus}</p>
            {transcript && isListening && <p className="italic mt-1">"{transcript}"</p>}
        </div>
      )}

      {error && <p className="text-red-500 bg-red-100 dark:bg-red-900/50 dark:text-red-300 p-3 rounded-md">{error}</p>}
      
      {insights ? (
        <div className="prose max-w-none text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
            {formattedInsights}
        </div>
      ) : (
         <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            {loading === 'generating' ? 'Analyzing data and generating insights...' : 'Click "Generate Insights" or use the voice assistant to get an AI-powered analysis.'}
         </div>
      )}
    </div>
  );
};