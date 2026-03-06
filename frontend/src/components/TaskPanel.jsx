/**
 * TaskPanel Component
 * Displays active tasks from the AI Agent
 */
import { useState, useEffect } from 'react';

const TASKS_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/agent';
const TASKS_STATS_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/agent/tasks/stats';

const CATEGORY_ICONS = {
  vaccination: '💉',
  documentation: '📋',
  logistics: '📦',
  health: '🏥',
  booking: '✈️',
};

const CATEGORY_LABELS = {
  vaccination: '疫苗',
  documentation: '文件',
  logistics: '物流',
  health: '健康',
  booking: '预订',
};

const PRIORITY_LABELS = {
  high: '高',
  medium: '中',
  low: '低',
};

const PRIORITY_COLORS = {
  high: '#ef4444',
  medium: '#f59e0b',
  low: '#10b981',
};

export function TaskPanel({ onTaskAction }) {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchTasks();
    fetchStats();

    // Refresh every 30 seconds
    const interval = setInterval(fetchTasks, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await fetch(`${TASKS_API_URL}/tasks`);
      if (response.ok) {
        const data = await response.json();
        setTasks(data.tasks || []);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(`${TASKS_STATS_URL}/stats`);
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching task stats:', error);
    }
  };

  const handleCompleteTask = async (taskId) => {
    // This would normally call an API to complete the task
    // For now, we'll just notify the parent component
    if (onTaskAction) {
      onTaskAction({ type: 'complete', taskId });
    }
  };

  const filteredTasks = tasks.filter(task =>
    filter === 'all' || task.category === filter
  );

  return (
    <div className="task-panel">
      <div className="task-panel-header">
        <div>
          <h3>📋 AI 任务列表</h3>
          <p>智能助手为您创建的任务</p>
        </div>
        {stats && (
          <div className="task-stats">
            <div className="task-stat">
              <span className="task-stat-value">{stats.completionRate}%</span>
              <span className="task-stat-label">完成</span>
            </div>
            <div className="task-stat">
              <span className="task-stat-value">{stats.pending}</span>
              <span className="task-stat-label">待办</span>
            </div>
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="task-filters">
        <button
          className={`task-filter ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          全部
        </button>
        {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
          <button
            key={key}
            className={`task-filter ${filter === key ? 'active' : ''}`}
            onClick={() => setFilter(key)}
          >
            {CATEGORY_ICONS[key]} {label}
          </button>
        ))}
      </div>

      {/* Tasks List */}
      <div className="task-list">
        {isLoading ? (
          <div className="task-loading">
            <div className="task-loading-spinner"></div>
            <p>加载任务中...</p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="task-empty">
            <div className="task-empty-icon">✨</div>
            <h4>暂无任务</h4>
            <p>向AI助手提问，它会为您创建任务</p>
            <button
              className="task-empty-action"
              onClick={() => {
                if (onTaskAction) {
                  onTaskAction({ type: 'askAgent', prompt: '帮我创建任务清单' });
                }
              }}
            >
              让AI助手帮我
            </button>
          </div>
        ) : (
          filteredTasks.map(task => (
            <div key={task.id} className="task-card">
              <div className="task-card-header">
                <div className="task-card-title">
                  <span className="task-category-icon">
                    {CATEGORY_ICONS[task.category] || '📋'}
                  </span>
                  <h4>{task.title}</h4>
                </div>
                <span
                  className="task-priority"
                  style={{ backgroundColor: PRIORITY_COLORS[task.priority] }}
                >
                  {PRIORITY_LABELS[task.priority]}
                </span>
              </div>

              <p className="task-card-description">{task.description}</p>

              <div className="task-card-footer">
                {task.dueDate && (
                  <span className="task-due-date">
                    📅 {new Date(task.dueDate).toLocaleDateString('zh-CN')}
                  </span>
                )}
                <button
                  className="task-complete-btn"
                  onClick={() => handleCompleteTask(task.id)}
                >
                  ✓ 完成
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
