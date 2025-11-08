import './EventLogs.css';

function EventLogs({ events }) {
  return (
    <div className="event-logs-card">
      <div className="card-header">
        <h3>Recent Activity</h3>
        <span className="event-count">{events.length} events</span>
      </div>

      <div className="events-list">
        {events.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📋</span>
            <p>No events yet. Rebalancing events will appear here.</p>
          </div>
        ) : (
          events.slice(0, 10).map((event, index) => (
            <div key={index} className="event-item">
              <div className="event-icon-wrapper">
                <span className="event-icon">🔄</span>
              </div>
              <div className="event-details">
                <div className="event-header">
                  <span className="event-type">{event.type}</span>
                  <span className="event-time">{event.timestamp}</span>
                </div>
                <div className="event-data">
                  <span>Total Assets: ${parseFloat(event.totalAssets).toLocaleString()}</span>
                  <span className="event-block">Block #{event.blockNumber}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default EventLogs;
