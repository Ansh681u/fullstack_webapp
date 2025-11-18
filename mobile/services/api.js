import axios from 'axios';

// Update this to match your backend URL
const API_URL = 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000
});

export const submitRequest = async (requestData) => {
  try {
    const response = await apiClient.post('/request', requestData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Network error' };
  }
};

export default apiClient;
