
import React from 'react';
import { motion, type Variants } from 'framer-motion';
import { Pill, Droplets, Bed, BarChart4, Home, UserCircle, ShieldAlert, Stethoscope } from 'lucide-react';
import { type DashboardData } from '../types';
import DiseaseChart from './DiseaseChart';
import TreatmentTimeline from './TreatmentTimeline';

interface DashboardProps {
  data: DashboardData;
  onStartNewDiagnosis: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ data, onStartNewDiagnosis }) => {

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 100 },
    },
  };

  const getSeverityStyles = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'severe':
        return 'bg-red-100 dark:bg-red-900/50 border-red-500 text-red-700 dark:text-red-300';
      case 'moderate':
        return 'bg-yellow-100 dark:bg-yellow-900/50 border-yellow-500 text-yellow-700 dark:text-yellow-300';
      case 'mild':
        return 'bg-green-100 dark:bg-green-900/50 border-green-500 text-green-700 dark:text-green-300';
      default:
        return 'bg-gray-100 dark:bg-gray-700/50 border-gray-500 text-gray-700 dark:text-gray-300';
    }
  };

  const healthRecoveryProgress = data.treatmentPlan.plan.length > 0 ? 100 / data.treatmentPlan.duration_days : 0;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-7xl mx-auto p-4 md:p-8 relative"
    >
      <motion.button
        variants={itemVariants}
        onClick={onStartNewDiagnosis}
        className="absolute top-4 right-4 z-10 p-3 rounded-full bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm shadow-md hover:scale-110 transition-transform"
        aria-label="Start New Diagnosis"
      >
        <Home className="text-gray-800 dark:text-gray-200" />
      </motion.button>
      
      <motion.div variants={itemVariants} className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">Your Personal Health Plan</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 mt-2">
          Based on your symptoms, here is your AI-generated recovery guide for <span className="font-semibold text-primary">{data.treatmentPlan.disease}</span>.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={itemVariants} className="lg:col-span-1 p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
          <h2 className="text-xl font-bold mb-4 flex items-center"><BarChart4 className="mr-2 text-primary"/>Predicted Diseases</h2>
          <DiseaseChart data={data.predictedDiseases} />
        </motion.div>

        <motion.div variants={itemVariants} className="lg:col-span-2 p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
           <h2 className="text-xl font-bold mb-4">Health Recovery Progress</h2>
           <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 mb-4">
              <motion.div
                className="bg-gradient-to-r from-green-400 to-blue-500 h-4 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${healthRecoveryProgress}%` }}
                transition={{ duration: 1, delay: 0.5, ease: "easeInOut" }}
              />
           </div>
           <p className="text-sm text-gray-500 dark:text-gray-400 text-center">Day 1 of {data.treatmentPlan.duration_days} Complete</p>
        </motion.div>
      </div>

       <motion.div variants={containerVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <motion.div variants={itemVariants} className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
              <h3 className="text-lg font-semibold mb-2 flex items-center"><UserCircle className="mr-2 text-primary"/>Patient Details</h3>
              <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                <li><strong>Age:</strong> {data.userDetails.age}</li>
                <li><strong>Weight:</strong> {data.userDetails.weight}</li>
                <li><strong>Blood Pressure:</strong> {data.userDetails.bloodPressure}</li>
              </ul>
          </motion.div>
           <motion.div variants={itemVariants} className={`p-6 rounded-2xl shadow-lg border-l-4 ${getSeverityStyles(data.treatmentPlan.severity)}`}>
              <h3 className="text-lg font-semibold mb-2 flex items-center"><ShieldAlert className="mr-2"/>Assessed Severity</h3>
              <p className="font-bold text-xl">{data.treatmentPlan.severity}</p>
          </motion.div>
           <motion.div variants={itemVariants} className={`p-6 rounded-2xl shadow-lg border-l-4 ${getSeverityStyles(data.treatmentPlan.severity)}`}>
              <h3 className="text-lg font-semibold mb-2 flex items-center"><Stethoscope className="mr-2"/>Doctor's Advice</h3>
              <p className="text-gray-600 dark:text-gray-300">{data.treatmentPlan.consultancy}</p>
          </motion.div>
      </motion.div>

      <motion.div variants={itemVariants} className="mt-6 p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
        <h2 className="text-2xl font-bold mb-4">5-Day Treatment Plan</h2>
        <TreatmentTimeline plan={data.treatmentPlan.plan} />
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;
