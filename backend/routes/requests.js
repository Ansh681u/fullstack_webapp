const express = require('express');
const Request = require('../models/Request');
const router = express.Router();

// In-memory data store for fallback (when MongoDB is not available)
let mockRequests = [
  {
    _id: '507f1f77bcf86cd799439011',
    name: 'Alice Johnson',
    phone: '9876543210',
    title: 'Python Programming Book',
    image: null,
    timestamp: new Date(),
    createdAt: new Date()
  },
  {
    _id: '507f1f77bcf86cd799439012',
    name: 'Bob Smith',
    phone: '8765432109',
    title: 'Chemistry Lab Kit',
    image: null,
    timestamp: new Date(Date.now() - 3600000),
    createdAt: new Date(Date.now() - 3600000)
  }
];

let mongoConnected = false;

// Check if MongoDB is connected
const checkMongoDB = async () => {
  try {
    await Request.findOne({});
    mongoConnected = true;
    return true;
  } catch {
    mongoConnected = false;
    return false;
  }
};

// Middleware to validate request data
const validateRequest = (req, res, next) => {
  const { name, phone, title } = req.body;

  if (!name || name.trim() === '') {
    return res.status(400).json({ error: 'Name is required' });
  }

  if (!phone || phone.trim() === '') {
    return res.status(400).json({ error: 'Phone is required' });
  }

  if (!/^[0-9]{10}$/.test(phone)) {
    return res.status(400).json({ error: 'Phone must be 10 digits' });
  }

  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }

  next();
};

// POST /request - Save request data
router.post('/request', validateRequest, async (req, res) => {
  try {
    const { name, phone, title, image, timestamp } = req.body;

    const newRequestData = {
      _id: Date.now().toString(),
      name: name.trim(),
      phone,
      title: title.trim(),
      image: image || null,
      timestamp: timestamp ? new Date(timestamp) : new Date(),
      createdAt: new Date()
    };

    let savedRequest = newRequestData;

    try {
      const newRequest = new Request(newRequestData);
      savedRequest = await newRequest.save();
    } catch {
      // Save to mock data if MongoDB fails
      mockRequests.push(newRequestData);
    }
    
    // Emit socket event for real-time updates
    if (global.io) {
      global.io.emit('request-added', savedRequest);
    }

    // Clear cache on new request
    if (global.cache) {
      global.cache.clear();
    }

    res.status(201).json({
      success: true,
      message: 'Request submitted successfully',
      data: savedRequest
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to save request',
      details: error.message
    });
  }
});

// GET /requests - Fetch all requests
router.get('/requests', async (req, res) => {
  try {
    // Check cache first
    if (global.cache && global.cache.has('all-requests')) {
      return res.status(200).json({
        success: true,
        data: global.cache.get('all-requests'),
        cached: true
      });
    }

    let requests = [];
    
    // Try to fetch from MongoDB
    try {
      requests = await Request.find().sort({ timestamp: -1 });
    } catch {
      // Use mock data if MongoDB fails
      requests = mockRequests.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }

    // Store in cache
    if (global.cache) {
      global.cache.set('all-requests', requests);
    }

    res.status(200).json({
      success: true,
      data: requests
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to fetch requests',
      details: error.message
    });
  }
});

// GET /requests/sorted - Return requests sorted alphabetically by title
router.get('/requests/sorted', async (req, res) => {
  try {
    const sortOrder = req.query.order === 'desc' ? -1 : 1;
    const cacheKey = `sorted-requests-${sortOrder}`;

    if (global.cache && global.cache.has(cacheKey)) {
      return res.status(200).json({
        success: true,
        data: global.cache.get(cacheKey),
        cached: true
      });
    }

    let requests = [];
    try {
      requests = await Request.find().sort({ title: sortOrder });
    } catch {
      requests = mockRequests.sort((a, b) => {
        if (sortOrder === 1) {
          return a.title.localeCompare(b.title);
        } else {
          return b.title.localeCompare(a.title);
        }
      });
    }

    if (global.cache) {
      global.cache.set(cacheKey, requests);
    }

    res.status(200).json({
      success: true,
      data: requests
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to fetch sorted requests',
      details: error.message
    });
  }
});

// GET /requests/search - Return requests matching search text
router.get('/requests/search', async (req, res) => {
  try {
    const { title } = req.query;

    if (!title) {
      return res.status(400).json({ error: 'Title search parameter required' });
    }

    const cacheKey = `search-${title}`;

    if (global.cache && global.cache.has(cacheKey)) {
      return res.status(200).json({
        success: true,
        data: global.cache.get(cacheKey),
        cached: true
      });
    }

    let requests = [];
    try {
      requests = await Request.find({
        title: { $regex: title, $options: 'i' }
      }).sort({ timestamp: -1 });
    } catch {
      const regex = new RegExp(title, 'i');
      requests = mockRequests.filter(r => regex.test(r.title))
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }

    if (global.cache) {
      global.cache.set(cacheKey, requests);
    }

    res.status(200).json({
      success: true,
      data: requests
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to search requests',
      details: error.message
    });
  }
});

// DELETE /request/:id - Delete a request by ID
router.delete('/request/:id', async (req, res) => {
  try {
    const { id } = req.params;

    let deletedRequest = null;

    try {
      // Try MongoDB first (validate if it's a valid MongoDB ObjectId)
      if (id.match(/^[0-9a-fA-F]{24}$/)) {
        deletedRequest = await Request.findByIdAndDelete(id);
      }
    } catch {
      // If MongoDB fails, try to delete from mock data
      const index = mockRequests.findIndex(r => r._id === id);
      if (index !== -1) {
        deletedRequest = mockRequests.splice(index, 1)[0];
      }
    }

    // Also try to delete from mock data if not found in MongoDB
    if (!deletedRequest) {
      const index = mockRequests.findIndex(r => r._id === id);
      if (index !== -1) {
        deletedRequest = mockRequests.splice(index, 1)[0];
      }
    }

    if (!deletedRequest) {
      return res.status(404).json({ error: 'Request not found' });
    }

    // Emit socket event for real-time updates
    if (global.io) {
      global.io.emit('request-deleted', { id });
    }

    // Clear cache on deletion
    if (global.cache) {
      global.cache.clear();
    }

    res.status(200).json({
      success: true,
      message: 'Request deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to delete request',
      details: error.message
    });
  }
});

module.exports = router;
