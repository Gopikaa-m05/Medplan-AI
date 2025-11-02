import React from 'react';
import { motion } from 'framer-motion';
import { Hospital } from 'lucide-react';

const LoadingSpinner: React.FC = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
             <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                    scale: {
                        repeat: Infinity,
                        repeatType: 'reverse',
                        duration: 1.2,
                        ease: 'easeInOut'
                    },
                    opacity: {
                         repeat: Infinity,
                        repeatType: 'reverse',
                        duration: 1.2,
                        ease: 'easeInOut'
                    }
                }}
                className="w-24 h-24 mb-6 bg-gradient-to-br from-primary to-cyan-400 rounded-full flex items-center justify-center shadow-lg"
            >
                <Hospital size={48} className="text-white" />
            </motion.div>
            <p className="text-lg text-gray-600 dark:text-gray-400">Loading your health dashboard...</p>
        </div>
    );
};

export default LoadingSpinner;
