import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {API_BASE_URL} from './config';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {'Content-Type': 'application/json'},
  timeout: 15000,
});

// Attach JWT from AsyncStorage on every request
api.interceptors.request.use(async config => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
