import React, { useState, useEffect, useCallback } from 'react';
import RequestCard from './components/RequestCard';
import RequestStats from './components/RequestStats';
import { fetchAllRequests, searchRequests, fetchSortedRequests, deleteRequest } from './services/api';
import { io } from 'socket.io-client';
import './App.css';

function App() {
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [socketConnected, setSocketConnected] = useState(false);

  const itemsPerPage = 5;

  // Initialize Socket.IO connection
  useEffect(() => {
    const socket = io('http://localhost:5000', {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5
    });

    socket.on('connect', () => {
      console.log('Socket.IO connected');
      setSocketConnected(true);
    });

    socket.on('request-added', (newRequest) => {
      console.log('New request received via Socket.IO:', newRequest);
      setRequests(prev => [newRequest, ...prev]);
    });

    socket.on('request-deleted', (data) => {
      console.log('Request deleted via Socket.IO:', data);
      setRequests(prev => prev.filter(req => req._id !== data.id));
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
    });

    return () => socket.disconnect();
  }, []);

  // Load all requests on mount
  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchAllRequests();
      setRequests(data);
      setFilteredRequests(data);
      setCurrentPage(1);
    } catch (err) {
      setError(err.error || 'Failed to load requests');
      console.error('Error loading requests:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle search with debounce
  const handleSearch = useCallback(
    (() => {
      let timeout;
      return async (query) => {
        setSearchQuery(query);
        clearTimeout(timeout);
        
        timeout = setTimeout(async () => {
          try {
            setError(null);
            if (query.trim() === '') {
              setFilteredRequests(requests);
            } else {
              const results = await searchRequests(query);
              setFilteredRequests(results);
            }
            setCurrentPage(1);
          } catch (err) {
            setError(err.error || 'Search failed');
          }
        }, 300);
      };
    })(),
    [requests]
  );

  const handleSort = async () => {
    try {
      const newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
      setSortOrder(newOrder);
      const response = await fetchSortedRequests(newOrder);
      setFilteredRequests(response.data.data || []);
      setCurrentPage(1);
    } catch (err) {
      setError(err.error || 'Sort failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this request?')) {
      try {
        setError(null);
        await deleteRequest(id);
        setRequests(prev => prev.filter(req => req._id !== id));
        setFilteredRequests(prev => prev.filter(req => req._id !== id));
      } catch (err) {
        setError(err.error || 'Failed to delete request');
        alert('Failed to delete request');
      }
    }
  };

  // Calculate statistics
  const calculateStats = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayRequests = requests.filter(req => {
      const reqDate = new Date(req.timestamp);
      reqDate.setHours(0, 0, 0, 0);
      return reqDate.getTime() === today.getTime();
    }).length;

    const titleStats = {};
    requests.forEach(req => {
      titleStats[req.title] = (titleStats[req.title] || 0) + 1;
    });

    const sortedStats = Object.entries(titleStats)
      .map(([title, count]) => ({ title, count }))
      .sort((a, b) => b.count - a.count);

    return { todayRequests, titleStats: sortedStats };
  };

  const { todayRequests, titleStats } = calculateStats();

  // Pagination
  const totalPages = Math.ceil(filteredRequests.length / itemsPerPage);
  const paginatedRequests = filteredRequests.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="App">
      <header className="app-header">
        <div className="header-content">
          <h1>🚀 Eduzap Requests Dashboard</h1>
          <div className={`connection-status ${socketConnected ? 'connected' : 'disconnected'}`}>
            {socketConnected ? '● Connected' : '● Disconnected'}
          </div>
        </div>
      </header>

      <main className="app-main">
        <RequestStats 
          totalRequests={requests.length}
          todayRequests={todayRequests}
          titleStats={titleStats}
        />

        <div className="controls">
          <div className="search-container">
            <input
              type="text"
              placeholder="Search by request title..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="search-input"
            />
            {searchQuery && (
              <button 
                className="clear-btn"
                onClick={() => {
                  setSearchQuery('');
                  setFilteredRequests(requests);
                  setCurrentPage(1);
                }}
              >
                ✕ Clear
              </button>
            )}
          </div>

          <button className="sort-btn" onClick={handleSort}>
            Sort: {sortOrder === 'asc' ? 'A-Z' : 'Z-A'}
          </button>

          <button className="refresh-btn" onClick={loadRequests}>
            ⟳ Refresh
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading">Loading requests...</div>
        ) : filteredRequests.length === 0 ? (
          <div className="no-requests">
            <p>No requests found</p>
          </div>
        ) : (
          <>
            <div className="requests-container">
              {paginatedRequests.map(request => (
                <RequestCard
                  key={request._id}
                  request={request}
                  onDelete={handleDelete}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button
                  className="page-btn"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  ← Previous
                </button>
                <span className="page-info">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  className="page-btn"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
