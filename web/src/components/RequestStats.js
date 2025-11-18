import React from 'react';
import './RequestStats.css';

export default function RequestStats({ totalRequests, todayRequests, titleStats }) {
  return (
    <div className="stats-container">
      <div className="stat-card">
        <h3>Total Requests</h3>
        <p className="stat-number">{totalRequests}</p>
      </div>

      <div className="stat-card">
        <h3>Today's Requests</h3>
        <p className="stat-number">{todayRequests}</p>
      </div>

      {titleStats && titleStats.length > 0 && (
        <div className="stat-card full-width">
          <h3>Top Requested Items</h3>
          <div className="stats-list">
            {titleStats.slice(0, 5).map((stat, index) => (
              <div key={index} className="stat-item">
                <span className="stat-title">{stat.title}</span>
                <span className="stat-count">{stat.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
