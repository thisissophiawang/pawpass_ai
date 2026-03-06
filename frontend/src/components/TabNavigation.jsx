/**
 * TabNavigation Component
 * Main tab navigation for switching between sections
 */
export function TabNavigation({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'checklist', label: 'Checklist' },
    { id: 'planner', label: 'Planner' },
    { id: 'progress', label: 'Progress' },
    { id: 'tasks', label: 'Tasks' },
    { id: 'resources', label: 'Resources' },
  ];

  return (
    <nav className="tab-navigation">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
          onClick={() => onTabChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
