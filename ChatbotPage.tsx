import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import Chatbot from './Chatbot';
import { type DashboardData } from '../types';
import firebase from 'firebase/compat/app';

interface ChatbotPageProps {
  onExit: () => void;
  onDiagnosisComplete: (data: DashboardData) => void;
  user: firebase.User;
}

const ChatbotPage: React.FC<ChatbotPageProps> = ({ onExit, onDiagnosisComplete, user }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: '100vw' }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: '-50vw' }}
      transition={{ type: 'spring', stiffness: 120, damping: 20 }}
      className="fixed inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg z-50 flex flex-col"
    >
      <header className="flex items-center p-4 bg-white/50 dark:bg-gray-800/50 shadow-md flex-shrink-0">
        <button onClick={onExit} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 mr-4" aria-label="Exit Chat">
          <ArrowLeft />
        </button>
        <h1 className="text-xl font-bold">Dr. MedPlan</h1>
      </header>
      <main className="flex-1 overflow-hidden">
        <Chatbot onDiagnosisComplete={onDiagnosisComplete} user={user} />
      </main>
    </motion.div>
  );
};

export default ChatbotPage;
