/**
 * ProgressTracker Component
 * Timeline showing preparation progress
 */
const timelineSteps = [
  {
    id: 't8',
    period: 'T-8 Weeks',
    title: 'Vet visit & rabies shot',
    status: 'completed',
  },
  {
    id: 't6',
    period: 'T-6 Weeks',
    title: 'Start paperwork',
    status: 'completed',
  },
  {
    id: 't2',
    period: 'T-2 Weeks',
    title: 'Buy airline carrier, vet checkup',
    status: 'in-progress',
  },
  {
    id: 't48',
    period: 'T-48 Hours',
    title: 'Final documents',
    status: 'pending',
  },
];

export function ProgressTracker() {
  return (
    <div className="progress-tracker-card">
      <h2>Progress Tracker</h2>

      <div className="timeline">
        {timelineSteps.map((step, index) => (
          <div key={step.id} className="timeline-item">
            <div className={`timeline-dot ${step.status}`}>
              {step.status === 'completed' && (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                  <path d="M2 6l2.5 2.5L10 3" stroke="white" strokeWidth="2" fill="none" />
                </svg>
              )}
            </div>
            <div className="timeline-content">
              <span className="timeline-period">{step.period}</span>
              <h3 className="timeline-title">{step.title}</h3>
            </div>
            {index < timelineSteps.length - 1 && (
              <div className={`timeline-line ${step.status === 'completed' ? 'completed' : ''}`} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
