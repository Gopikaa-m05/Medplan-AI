import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Send, Mic, BotMessageSquare, Loader2, User } from 'lucide-react';
import { type ChatMessage, type DashboardData, type UserDetails, type Disease, type TreatmentPlan } from '../types';
import { predictDiseases, generatePlan } from '../services/geminiService';
import { saveDiagnosis } from '../services/firebaseService';
import firebase from 'firebase/compat/app';

interface ChatbotProps {
  onDiagnosisComplete: (data: DashboardData) => void;
  user: firebase.User;
}

const Chatbot: React.FC<ChatbotProps> = ({ onDiagnosisComplete, user }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [userDetails, setUserDetails] = useState<Partial<UserDetails>>({});
  
  const [stage, setStage] = useState<'greeting' | 'symptom_collection' | 'vitals_collection' | 'confirmation' | 'processing' | 'done'>('greeting');
  const [vitalsStage, setVitalsStage] = useState<'age' | 'weight' | 'bloodPressure' | 'done'>('age');


  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  const addAiMessage = useCallback((text: string) => {
    setMessages(prev => [...prev, { id: Date.now().toString() + Math.random(), sender: 'ai', text }]);
  }, []);

  const startGreeting = useCallback(() => {
      addAiMessage("Hello! I'm Dr. MedPlan, your AI health assistant. Please tell me about the main symptom you're experiencing.");
      setStage('symptom_collection');
  },[addAiMessage]);

  useEffect(() => {
    if (messages.length === 0) {
      startGreeting();
    }
  }, [messages.length, startGreeting]);
  
  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window)) {
        const recognition = new (window as any).webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setInput(transcript);
            setIsListening(false);
        };
        recognition.onerror = (event: any) => {
            console.error('Speech recognition error:', event.error);
            setError('Sorry, I couldn\'t understand that. Please try again.');
            setIsListening(false);
        };
        recognition.onend = () => {
            setIsListening(false);
        };
        recognitionRef.current = recognition;
    }
  }, []);

  const handleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      if (recognitionRef.current) {
        setInput('');
        recognitionRef.current.start();
        setIsListening(true);
        setError(null);
      } else {
        setError('Speech recognition is not supported in your browser.');
      }
    }
  };


  const processUserInput = async (userInput: string) => {
    if (stage === 'symptom_collection') {
        const newSymptoms = [...symptoms, userInput];
        setSymptoms(newSymptoms);
        if (newSymptoms.length < 3) {
            addAiMessage("Thank you. Any other symptoms?");
        } else {
            addAiMessage("Thank you. To provide a more accurate plan, I need a few more details.");
            setStage('vitals_collection');
            addAiMessage("What is your age?");
        }
    } else if (stage === 'vitals_collection') {
        switch(vitalsStage) {
            case 'age':
                setUserDetails(prev => ({ ...prev, age: userInput }));
                setVitalsStage('weight');
                addAiMessage("What is your current weight (e.g., 70kg or 150lbs)?");
                break;
            case 'weight':
                setUserDetails(prev => ({ ...prev, weight: userInput }));
                setVitalsStage('bloodPressure');
                addAiMessage("What is your recent blood pressure reading, if you know it (e.g., 120/80 mmHg)? You can say 'skip' if you don't know.");
                break;
            case 'bloodPressure':
                setUserDetails(prev => ({ ...prev, bloodPressure: userInput }));
                setVitalsStage('done');
                setStage('confirmation');
                addAiMessage("Thank you for the information. I will now analyze everything to generate your health plan. Is that okay?");
                break;
        }
    } else if (stage === 'confirmation') {
        if (userInput.toLowerCase().includes('yes') || userInput.toLowerCase().includes('ok')) {
            addAiMessage("Great! I'm analyzing your symptoms to find the most likely causes. This should be quick.");
            setStage('processing');
            setIsTyping(true);
            try {
                // Step 1: Get disease predictions first for quick feedback
                const predictedDiseases: Disease[] = await predictDiseases(symptoms.join(', '), userDetails as UserDetails);

                if (!predictedDiseases || predictedDiseases.length === 0) {
                    throw new Error("AI did not return any disease predictions.");
                }

                const diseaseList = predictedDiseases.map(d => `${d.name} (${d.probability.toFixed(0)}%)`).join(', ');
                addAiMessage(`Based on your information, the most likely possibilities are: ${diseaseList}.`);
                addAiMessage(`I will now generate a detailed treatment plan for ${predictedDiseases[0].name}, as it is the most likely. Please wait a moment.`);

                // Step 2: Generate the full plan
                const treatmentPlan: TreatmentPlan = await generatePlan(predictedDiseases[0].name, userDetails as UserDetails);

                // Mock symptom severity data for the graph
                const symptomSeverity = Array.from({ length: 5 }, (_, i) => ({
                    day: `Day ${i + 1}`,
                    severity: Math.max(1, 10 - i * 2 - Math.floor(Math.random() * 3)),
                }));

                const result: DashboardData = {
                    predictedDiseases,
                    treatmentPlan,
                    symptomSeverity,
                    userDetails: userDetails as UserDetails,
                };
                
                const finalUserMessage: ChatMessage = { id: Date.now().toString(), sender: 'user', text: userInput };
                const finalMessages = [...messages, finalUserMessage];
                await saveDiagnosis(finalMessages, result, user.uid);

                onDiagnosisComplete(result);
                setStage('done');

            } catch (err) {
                console.error(err);
                const errorMessage = "I'm sorry, I encountered an error while analyzing your information. Please try again later.";
                addAiMessage(errorMessage);
                setError(errorMessage);
                setStage('symptom_collection'); 
            } finally {
                setIsTyping(false);
            }
        } else {
            addAiMessage("No problem. Let's start over. Please describe your symptoms again.");
            setSymptoms([]);
            setUserDetails({});
            setVitalsStage('age');
            setStage('symptom_collection');
        }
    }
  }


  const handleSend = async () => {
    if (input.trim() === '' || isTyping || stage === 'processing') return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: input.trim(),
    };
    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input;
    setInput('');

    await processUserInput(currentInput);
  };

  const TypingIndicator = () => (
    <div className="flex items-center space-x-1 p-2">
      <motion.div
        className="w-2 h-2 bg-gray-500 rounded-full"
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="w-2 h-2 bg-gray-500 rounded-full"
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 0.8, delay: 0.1, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="w-2 h-2 bg-gray-500 rounded-full"
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 0.8, delay: 0.2, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );

  return (
    <div
      className="h-full flex flex-col bg-transparent"
    >
      <div className="flex-1 p-4 overflow-y-auto">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex items-start gap-3 my-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'ai' && (
              <div className="w-8 h-8 rounded-full bg-primary flex-shrink-0 flex items-center justify-center">
                <BotMessageSquare size={20} className="text-white" />
              </div>
            )}
            <div className={`max-w-xs md:max-w-sm px-4 py-2 rounded-2xl ${msg.sender === 'user' ? 'bg-primary text-white rounded-br-lg' : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-lg'}`}>
              {msg.text}
            </div>
            {msg.sender === 'user' && (
                <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex-shrink-0 flex items-center justify-center">
                    <User size={20} />
                </div>
            )}
          </motion.div>
        ))}
        {isTyping && (
            <div className="flex items-start gap-3 my-3 justify-start">
                  <div className="w-8 h-8 rounded-full bg-primary flex-shrink-0 flex items-center justify-center">
                    <BotMessageSquare size={20} className="text-white" />
                </div>
                <div className="px-4 py-2 rounded-2xl bg-gray-200 dark:bg-gray-700">
                      <TypingIndicator />
                </div>
            </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {error && <p className="text-red-500 text-sm px-4 pb-2">{error}</p>}
      
      <div className="p-4 border-t border-white/20 dark:border-gray-700/50 bg-white/50 dark:bg-gray-900/50">
        <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-full px-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your response..."
            className="flex-1 bg-transparent p-3 focus:outline-none"
            disabled={isTyping || stage === 'processing'}
          />
          <button onClick={handleVoiceInput} className={`p-2 rounded-full transition-colors ${isListening ? 'bg-red-500 text-white animate-pulse' : 'hover:bg-gray-200 dark:hover:bg-gray-600'}`}>
            <Mic size={20} />
          </button>
          <button onClick={handleSend} disabled={isTyping || stage === 'processing'} className="p-2 ml-1 rounded-full bg-primary text-white hover:bg-primary-dark disabled:bg-gray-400 disabled:cursor-not-allowed">
            {isTyping || stage === 'processing' ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
