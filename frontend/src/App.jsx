/**
 * PawPass Pet Travel Planning App
 */
import { useState, useEffect } from 'react';
import './App.css';
import {
  Header,
  TabNavigation,
  DocumentChecklist,
  ProgressTracker,
  ResourcesTab,
  CenterDashboard,
  NextStepCard,
  AICopilot,
  TaskPanel,
} from './components';

const STORAGE_KEY = 'pet-travel-guide-data';

function App() {
  const [activeTab, setActiveTab] = useState('checklist');
  const [appData, setAppData] = useState(null);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [copilotQuestion, setCopilotQuestion] = useState('');

  // Load app data for AI context
  useEffect(() => {
    const loadAppData = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const data = JSON.parse(stored);
          setAppData(data);
        }
      } catch (error) {
        console.error('Error loading app data:', error);
      }
    };

    loadAppData();

    // Listen for storage changes
    const handleStorageChange = (e) => {
      if (e.key === STORAGE_KEY || e.key === null) {
        loadAppData();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Get app context for AI
  const getAppContext = () => {
    if (!appData) return {};

    const { checklistItems = {}, formData = {}, inCanada = true } = appData;

    // Calculate checklist completion
    const checkedItems = Object.values(checklistItems).filter(Boolean).length;
    const totalItems = Object.keys(checklistItems).length;
    const completionRate = totalItems > 0 ? Math.round((checkedItems / totalItems) * 100) : 0;

    // Get unchecked items
    const uncheckedItems = Object.entries(checklistItems)
      .filter(([_, checked]) => !checked)
      .map(([id, _]) => id);

    // Calculate progress based on departure date
    let progress = 0;
    let progressStage = '未开始';
    if (formData.date) {
      const departure = new Date(formData.date);
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const totalDays = 56;
      const daysUntilDeparture = Math.ceil((departure - today) / (1000 * 60 * 60 * 24));
      if (daysUntilDeparture > 0) {
        progress = Math.max(0, Math.min(100, ((totalDays - daysUntilDeparture) / totalDays) * 100));
      }

      if (progress < 25) progressStage = '规划阶段';
      else if (progress < 50) progressStage = '疫苗阶段';
      else if (progress < 75) progressStage = '认证阶段';
      else if (progress < 100) progressStage = '准备阶段';
      else progressStage = '准备就绪';
    }

    return {
      country: inCanada ? 'Canada' : 'US',
      checklistCompletion: completionRate,
      uncheckedItems,
      progressStage,
      progress,
      departureDate: formData.date || null,
      airline: formData.airline || null,
      dogWeight: formData.dogWeight || null,
    };
  };

  const handleAskAI = (question = '我下一步该做什么？') => {
    setCopilotQuestion(question);
    setCopilotOpen(true);
    // Clear after sending
    setTimeout(() => setCopilotQuestion(''), 100);
  };

  const handleTaskAction = (action) => {
    switch (action.type) {
      case 'complete':
        // Handle task completion
        console.log('Complete task:', action.taskId);
        break;
      case 'askAgent':
        // Ask the AI agent
        handleAskAI(action.prompt);
        break;
      default:
        console.log('Task action:', action);
    }
  };

  return (
    <div className="app">
      <Header />

      <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="main-content">
        {/* Dashboard Tab - 3 Column Layout */}
        <div className={`tab-panel ${activeTab === 'checklist' ? 'active' : ''}`}>
          <div className="dashboard-layout">
            {/* Left Column */}
            <div className="dashboard-column dashboard-left">
              <DocumentChecklist />
            </div>

            {/* Center Column */}
            <div className="dashboard-column dashboard-center">
              <NextStepCard onAskAI={handleAskAI} />
              <CenterDashboard />
            </div>

            {/* Right Column */}
            <div className="dashboard-column dashboard-right">
              <ProgressTracker />
            </div>
          </div>
        </div>

        {/* Planner Tab */}
        <div className={`tab-panel ${activeTab === 'planner' ? 'active' : ''}`}>
          <div className="dashboard-layout">
            <div className="dashboard-column dashboard-left">
              <DocumentChecklist />
            </div>
            <div className="dashboard-column dashboard-center">
              <NextStepCard onAskAI={handleAskAI} />
              <CenterDashboard />
            </div>
            <div className="dashboard-column dashboard-right">
              <ProgressTracker />
            </div>
          </div>
        </div>

        {/* Progress Tab */}
        <div className={`tab-panel ${activeTab === 'progress' ? 'active' : ''}`}>
          <div className="dashboard-layout">
            <div className="dashboard-column dashboard-left">
              <DocumentChecklist />
            </div>
            <div className="dashboard-column dashboard-center">
              <NextStepCard onAskAI={handleAskAI} />
              <CenterDashboard />
            </div>
            <div className="dashboard-column dashboard-right">
              <ProgressTracker />
            </div>
          </div>
        </div>

        {/* Resources Tab */}
        <div className={`tab-panel ${activeTab === 'resources' ? 'active' : ''}`}>
          <ResourcesTab />
        </div>

        {/* Tasks Tab */}
        <div className={`tab-panel ${activeTab === 'tasks' ? 'active' : ''}`}>
          <div className="tasks-layout">
            <TaskPanel onTaskAction={handleTaskAction} />
          </div>
        </div>
      </main>

      {/* AI Copilot */}
      <AICopilot
        isOpen={copilotOpen}
        onToggle={() => setCopilotOpen(true)}
        onClose={() => setCopilotOpen(false)}
        initialQuestion={copilotQuestion}
        appContext={getAppContext()}
      />
    </div>
  );
}

export default App;
