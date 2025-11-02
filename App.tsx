import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, LogOut } from 'lucide-react';
import Dashboard from './components/Dashboard';
import ChatbotToggle from './components/ChatbotToggle';
import ChatbotPage from './components/ChatbotPage';
import LoginPage from './components/LoginPage';
import LoadingSpinner from './components/LoadingSpinner';
import { type DashboardData } from './types';
import { onAuthStateChanged, signOutUser } from './services/firebaseService';
import firebase from 'firebase/compat/app';

const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [page, setPage] = useState<'welcome' | 'chat' | 'dashboard'>('welcome');
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);

  // Auth state
  const [user, setUser] = useState<firebase.User | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  // Auth observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged((user) => {
      setUser(user);
      setIsLoadingAuth(false);
    });
    return () => unsubscribe(); // Cleanup subscription
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };
  
  const handleLogout = async () => {
    await signOutUser();
    // Reset state on logout
    setPage('welcome');
    setDashboardData(null);
  };

  const handleDiagnosisComplete = (data: DashboardData) => {
    setDashboardData(data);
    setPage('dashboard');
  };

  const handleExitChat = () => {
    setPage(dashboardData ? 'dashboard' : 'welcome');
  };
  
  const handleStartNewDiagnosis = () => {
    setDashboardData(null);
    setPage('welcome');
  };

  const ThemeToggle = () => (
    <button
      onClick={toggleTheme}
      className="fixed top-4 left-4 z-50 p-3 rounded-full bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm shadow-md hover:scale-110 transition-transform"
    >
      {theme === 'light' ? <Moon className="text-gray-800" /> : <Sun className="text-yellow-400" />}
    </button>
  );

  const LogoutButton = () => (
    <button
      onClick={handleLogout}
      className="fixed top-4 right-4 z-50 p-3 rounded-full bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm shadow-md hover:scale-110 transition-transform"
      aria-label="Logout"
    >
      <LogOut className="text-red-500" />
    </button>
  );

  // Loading state
  if (isLoadingAuth) {
    return <LoadingSpinner />;
  }
  
  // Not logged in
  if (!user) {
    return (
        <div className="min-h-screen text-gray-800 dark:text-gray-200 transition-colors duration-300 font-sans">
            <ThemeToggle />
            <LoginPage />
        </div>
    );
  }

  // Logged in
  return (
    <div className="min-h-screen text-gray-800 dark:text-gray-200 transition-colors duration-300 font-sans">
      <ThemeToggle />
      <LogoutButton />
      
      <AnimatePresence mode="wait">
        {page === 'welcome' && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center justify-center min-h-screen p-4 text-center"
          >
            <motion.div 
              initial={{ scale: 0.8, opacity: 0}}
              animate={{ scale: 1, opacity: 1}}
              transition={{ delay: 0.2, type: 'spring', stiffness: 100 }}
              className="w-24 h-24 mb-4 bg-gradient-to-br from-primary to-cyan-400 rounded-full flex items-center justify-center shadow-lg"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 10 10c0-4.42-2.87-8.17-6.84-9.5c-.5-.1-.96-.6-.96-1.12V2Z"></path><path d="M12 18a6 6 0 1 0 0-12v12Z"></path></svg>
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white">Welcome, {user.displayName || user.email}!</h1>
            <p className="mt-4 max-w-2xl text-lg text-gray-600 dark:text-gray-400">
              Your personal AI health assistant. Click the chat icon to start your diagnosis.
            </p>
          </motion.div>
        )}
        {page === 'dashboard' && dashboardData && (
          <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Dashboard data={dashboardData} onStartNewDiagnosis={handleStartNewDiagnosis} />
          </motion.div>
        )}
      </AnimatePresence>
      
      <AnimatePresence>
        {page === 'chat' && (
          <ChatbotPage
            onExit={handleExitChat}
            onDiagnosisComplete={handleDiagnosisComplete}
            user={user}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {(page === 'welcome' || page === 'dashboard') && (
           <ChatbotToggle onClick={() => setPage('chat')} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
