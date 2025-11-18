import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000
});

export const fetchAllRequests = async () => {
  try {
    const response = await apiClient.get('/requests');
    return response.data.data || [];
  } catch (error) {
    throw error.response?.data || { error: 'Failed to fetch requests' };
  }
};

export const fetchSortedRequests = (order = 'asc') => {
  return apiClient.get('/requests/sorted', {
    params: { order: order === 'desc' ? 'desc' : 'asc' }
  });
};

export const searchRequests = async (query) => {
  try {
    if (!query.trim()) {
      return fetchAllRequests();
    }
    const response = await apiClient.get('/requests/search', {
      params: { title: query }
    });
    return response.data.data || [];
  } catch (error) {
    throw error.response?.data || { error: 'Search failed' };
  }
};

export const deleteRequest = async (id) => {
  try {
    const response = await apiClient.delete(`/request/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to delete request' };
  }
};

export default apiClient;
