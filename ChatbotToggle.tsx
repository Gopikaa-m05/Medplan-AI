import React from 'react';
import { motion } from 'framer-motion';
import { MessageSquarePlus } from 'lucide-react';

interface ChatbotToggleProps {
  onClick: () => void;
}

const ChatbotToggle: React.FC<ChatbotToggleProps> = ({ onClick }) => {
  return (
    <motion.button
      onClick={onClick}
      initial={{ opacity: 0, scale: 0.5, y: 50 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.5, y: 50 }}
      whileHover={{ scale: 1.1, rotate: 5 }}
      whileTap={{ scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      className="fixed bottom-8 right-8 z-40 w-16 h-16 bg-gradient-to-br from-primary to-cyan-400 text-white rounded-full shadow-2xl flex items-center justify-center"
      aria-label="Open Chatbot"
    >
      <MessageSquarePlus size={32} />
    </motion.button>
  );
};

export default ChatbotToggle;
