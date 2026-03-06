/**
 * NextStepCard Component
 * Shows current stage and next recommended actions
 */
import { useState, useEffect } from 'react';

const STORAGE_KEY = 'pet-travel-guide-data';

export function NextStepCard({ onAskAI }) {
  const [nextSteps, setNextSteps] = useState([]);
  const [currentStage, setCurrentStage] = useState('');

  useEffect(() => {
    const loadSteps = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return;

        const data = JSON.parse(stored);
        const { checklistItems = {}, formData = {} } = data;

        // Determine progress based on departure date
        let progress = 0;
        if (formData.date) {
          const departure = new Date(formData.date);
          const now = new Date();
          const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          const totalDays = 56;
          const daysUntilDeparture = Math.ceil((departure - today) / (1000 * 60 * 60 * 24));
          if (daysUntilDeparture > 0) {
            progress = Math.max(0, Math.min(100, ((totalDays - daysUntilDeparture) / totalDays) * 100));
          }
        }

        // Determine current stage
        if (progress < 25) {
          setCurrentStage('规划阶段');
        } else if (progress < 50) {
          setCurrentStage('疫苗阶段');
        } else if (progress < 75) {
          setCurrentStage('认证阶段');
        } else if (progress < 100) {
          setCurrentStage('准备阶段');
        } else {
          setCurrentStage('准备就绪');
        }

        // Get unchecked checklist items
        const uncheckedItems = Object.entries(checklistItems)
          .filter(([_, checked]) => !checked)
          .map(([id, _]) => id);

        // Generate next steps
        const steps = [];

        if (progress < 25 && !formData.date) {
          steps.push({ priority: 'high', text: '设置出发日期以追踪进度' });
        }

        if (progress < 50 && uncheckedItems.some(id => id.startsWith('e'))) {
          steps.push({ priority: 'high', text: '完成必备文件准备' });
        }

        if (progress >= 25 && progress < 50 && !formData.airline) {
          steps.push({ priority: 'medium', text: '预订机票并确认宠物政策' });
        }

        if (progress >= 50 && progress < 75) {
          steps.push({ priority: 'high', text: '预约兽医进行出境前健康检查' });
        }

        if (progress >= 50 && progress < 75 && uncheckedItems.some(id => id.startsWith('r'))) {
          steps.push({ priority: 'medium', text: '准备推荐文件备份' });
        }

        if (progress >= 75 && progress < 100) {
          steps.push({ priority: 'high', text: '购买并准备航空箱' });
          steps.push({ priority: 'medium', text: '准备喂食和遛狗计划' });
        }

        if (steps.length === 0) {
          if (progress < 50) {
            steps.push({ priority: 'medium', text: '查看详细时间线了解下一步' });
          } else if (progress < 100) {
            steps.push({ priority: 'medium', text: '准备出发前最后检查' });
          } else {
            steps.push({ priority: 'low', text: '所有准备已完成，祝旅途顺利！' });
          }
        }

        setNextSteps(steps.slice(0, 3));
      } catch (error) {
        console.error('Error loading next steps:', error);
      }
    };

    loadSteps();

    // Reload when storage changes
    const handleStorageChange = () => loadSteps();
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('localStorageUpdate', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('localStorageUpdate', handleStorageChange);
    };
  }, []);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'var(--color-error)';
      case 'medium': return 'var(--color-warning)';
      default: return 'var(--color-success)';
    }
  };

  return (
    <div className="next-step-card">
      <div className="next-step-header">
        <h3>Next Step</h3>
        <span className="current-stage">{currentStage}</span>
      </div>

      <div className="next-step-content">
        {nextSteps.length === 0 ? (
          <p className="next-step-empty">开始填写计划以获取建议...</p>
        ) : (
          <div className="next-step-list">
            {nextSteps.map((step, idx) => (
              <div key={idx} className="next-step-item">
                <span
                  className="priority-dot"
                  style={{ backgroundColor: getPriorityColor(step.priority) }}
                />
                <span className="step-text">{step.text}</span>
              </div>
            ))}
          </div>
        )}

        <button className="ask-ai-btn" onClick={onAskAI}>
          <span>🤖</span>
          <span>Ask AI</span>
        </button>
      </div>
    </div>
  );
}
