
import React from 'react';
// Fix: Import `Variants` type from framer-motion to resolve type error.
import { motion, type Variants } from 'framer-motion';
import { Calendar, Pill, Utensils, Bed } from 'lucide-react';
import { type TreatmentDay } from '../types';

interface TreatmentTimelineProps {
  plan: TreatmentDay[];
}

const TreatmentTimeline: React.FC<TreatmentTimelineProps> = ({ plan }) => {
  // Fix: Explicitly type `itemVariants` with `Variants` to fix type inference issue, especially for `transition.type`.
  const itemVariants: Variants = {
    hidden: { x: -20, opacity: 0 },
    visible: (i: number) => ({
      x: 0,
      opacity: 1,
      transition: {
        delay: i * 0.2,
        type: 'spring',
        stiffness: 120,
      },
    }),
  };

  return (
    <div className="relative">
      <div className="absolute left-6 md:left-1/2 top-0 h-full w-0.5 bg-gray-200 dark:bg-gray-700" aria-hidden="true" />
      <div className="space-y-8">
        {plan.map((day, index) => (
          <motion.div
            key={day.day}
            custom={index}
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="relative flex items-center"
          >
            <div className={`flex items-center w-full ${index % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>
              <div className="hidden md:flex flex-col items-center w-1/2"></div>
              <div className="w-full md:w-1/2">
                <div className="relative p-4 md:p-6 bg-gray-50 dark:bg-gray-900 rounded-xl shadow-md border border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-bold text-primary mb-3 flex items-center">
                    <Calendar className="mr-2" size={20} /> Day {day.day}
                  </h3>
                  <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <li className="flex items-start">
                      <Pill className="w-4 h-4 mr-2 mt-0.5 text-cyan-500 flex-shrink-0" />
                      <span><strong>Medicine:</strong> {day.medicine}</span>
                    </li>
                    <li className="flex items-start">
                      <Utensils className="w-4 h-4 mr-2 mt-0.5 text-cyan-500 flex-shrink-0" />
                      <span><strong>Diet:</strong> {day.diet}</span>
                    </li>
                    <li className="flex items-start">
                      <Bed className="w-4 h-4 mr-2 mt-0.5 text-cyan-500 flex-shrink-0" />
                      <span><strong>Rest:</strong> {day.rest}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="absolute left-6 md:left-1/2 top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-bold">
              {day.day}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default TreatmentTimeline;
