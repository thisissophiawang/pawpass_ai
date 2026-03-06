/**
 * DocumentChecklist Component
 * Checklist for required travel documents
 */
import { useState } from 'react';

const checklistItems = [
  { id: 'rabies', label: 'Rabies vaccination certificate' },
  { id: 'health', label: 'Veterinary health certificate' },
  { id: 'microchip', label: 'Microchip registration details' },
  { id: 'carrier', label: 'Approved airline pet carrier' },
];

export function DocumentChecklist() {
  const [checkedItems, setCheckedItems] = useState(() => {
    const saved = localStorage.getItem('checklist-items');
    return saved ? JSON.parse(saved) : {};
  });

  const handleToggle = (id) => {
    setCheckedItems((prev) => {
      const updated = { ...prev, [id]: !prev[id] };
      localStorage.setItem('checklist-items', JSON.stringify(updated));
      return updated;
    });
  };

  const completedCount = Object.values(checkedItems).filter(Boolean).length;
  const progress = Math.round((completedCount / checklistItems.length) * 100);

  return (
    <div className="checklist-card">
      <div className="checklist-header">
        <h2>Document Checklist</h2>
        <span className="checklist-progress">{completedCount}/{checklistItems.length} completed</span>
      </div>

      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="checklist-items">
        {checklistItems.map((item) => (
          <label key={item.id} className="checklist-item">
            <div className="checkbox-wrapper">
              <input
                type="checkbox"
                checked={checkedItems[item.id] || false}
                onChange={() => handleToggle(item.id)}
              />
              <span className="checkbox-custom">
                {checkedItems[item.id] && (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M3 8l3 3 6-6" stroke="white" strokeWidth="2" fill="none" />
                  </svg>
                )}
              </span>
            </div>
            <span className="checklist-label">{item.label}</span>
          </label>
        ))}
      </div>

      <p className="checklist-helper">
        Checklist progress is saved automatically in local storage
      </p>
    </div>
  );
}
