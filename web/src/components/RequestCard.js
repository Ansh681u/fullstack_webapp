import React, { useEffect } from 'react';
import './RequestCard.css';

export default function RequestCard({ request, onDelete }) {
  const isRecent = () => {
    const requestTime = new Date(request.timestamp);
    const oneHourAgo = new Date(Date.now() - 3600000);
    return requestTime > oneHourAgo;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  return (
    <div className={`request-card ${isRecent() ? 'recent' : ''}`}>
      {isRecent() && <div className="recent-badge">Recent (Last 1h)</div>}
      
      <div className="request-header">
        <h3 className="request-title">{request.title}</h3>
        <button 
          className="delete-btn"
          onClick={() => onDelete(request._id)}
          title="Delete request"
        >
          ✕
        </button>
      </div>

      <div className="request-body">
        {request.image && (
          <img src={request.image} alt={request.title} className="request-image" />
        )}
        
        <div className="request-info">
          <p><strong>Name:</strong> {request.name}</p>
          <p><strong>Phone:</strong> {request.phone}</p>
          <p><strong>Requested:</strong> {formatDate(request.timestamp)}</p>
        </div>
      </div>
    </div>
  );
}
