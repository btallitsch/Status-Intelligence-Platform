import { IntelligenceReport } from '../types';

interface IntelligencePanelProps {
  report: IntelligenceReport;
  onFocusItem?: (itemId: string) => void;
}

function HealthRing({ score }: { score: number }) {
  const radius = 40;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score / 100) * circ;
  const color =
    score >= 80 ? 'var(--good)' :
    score >= 50 ? 'var(--warn)' :
    'var(--danger)';

  return (
    <div className="health-ring-wrap">
      <svg width="96" height="96" viewBox="0 0 96 96">
        {/* Track */}
        <circle cx="48" cy="48" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
        {/* Score arc */}
        <circle
          cx="48" cy="48" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 48 48)"
          style={{ transition: 'stroke-dashoffset 0.6s ease, stroke 0.3s ease' }}
        />
        {/* Score text */}
        <text x="48" y="45" textAnchor="middle" fill={color} fontFamily="IBM Plex Mono, monospace" fontSize="20" fontWeight="600">
          {score}
        </text>
        <text x="48" y="60" textAnchor="middle" fill="var(--text-muted)" fontFamily="Manrope, sans-serif" fontSize="9" fontWeight="700" letterSpacing="1">
          / 100
        </text>
      </svg>
      <div className="health-ring-label">Health Score</div>
    </div>
  );
}

export function IntelligencePanel({ report, onFocusItem }: IntelligencePanelProps) {
  const urgencyOrder = { now: 0, today: 1, this_week: 2 };
  const sortedSuggestions = [...report.suggestions].sort(
    (a, b) => urgencyOrder[a.urgency] - urgencyOrder[b.urgency]
  );

  return (
    <div>
      <div className="intel-header">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
        </svg>
        <span className="intel-title">Live Intelligence</span>
        <span
          className={`intel-score ${report.healthScore >= 80 ? 'good' : report.healthScore >= 50 ? 'warn' : 'danger'}`}
        >
          {report.healthScore}
        </span>
      </div>

      {/* Health ring */}
      <HealthRing score={report.healthScore} />

      {/* Alerts */}
      {report.alerts.length > 0 ? (
        <>
          <div className="section-label" style={{ marginTop: 12 }}>
            {report.alerts.length} Alert{report.alerts.length !== 1 ? 's' : ''} Detected
          </div>
          {report.alerts.map(alert => (
            <div
              key={alert.id}
              className={`alert-item severity-${alert.severity}`}
              onClick={() => {
                if (alert.itemId && onFocusItem) onFocusItem(alert.itemId);
              }}
              style={{ cursor: alert.itemId ? 'pointer' : 'default' }}
            >
              <div className="alert-dot" />
              <div>
                <div className="alert-title">{alert.title}</div>
                <div className="alert-desc">{alert.description}</div>
              </div>
            </div>
          ))}
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)', fontSize: 12 }}>
          <div style={{ fontSize: 28, marginBottom: 6 }}>✅</div>
          No alerts — all items on track
        </div>
      )}

      {/* Suggestions */}
      {sortedSuggestions.length > 0 && (
        <>
          <div className="section-label" style={{ marginTop: 8 }}>
            Suggested Actions
          </div>
          {sortedSuggestions.map(sug => (
            <div key={sug.id} className="suggestion-item">
              <div className="suggestion-icon">{sug.icon}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                  <span className="suggestion-title">{sug.title}</span>
                  <span className={`urgency-badge urgency-${sug.urgency}`}>
                    {sug.urgency === 'this_week' ? 'This week' : sug.urgency.charAt(0).toUpperCase() + sug.urgency.slice(1)}
                  </span>
                </div>
                <div className="suggestion-desc">{sug.description}</div>
                {sug.affectedItemIds.length > 0 && (
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4, fontFamily: 'var(--font-mono)' }}>
                    {sug.affectedItemIds.length} item{sug.affectedItemIds.length > 1 ? 's' : ''} affected
                  </div>
                )}
              </div>
            </div>
          ))}
        </>
      )}

      {/* Timestamp */}
      <div style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'right', marginTop: 16, fontFamily: 'var(--font-mono)' }}>
        Analyzed {new Date(report.generatedAt).toLocaleTimeString()}
      </div>
    </div>
  );
}
