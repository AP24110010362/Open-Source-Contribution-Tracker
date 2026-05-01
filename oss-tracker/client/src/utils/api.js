import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use(async (config) => {
  const token = localStorage.getItem('token');
  if (token === 'demo-token') {
    // Return a resolved promise with mock data to skip the actual network call
    const { mockStats, mockRepos, mockContributions, mockActivity } = await import('./mockData');
    let data;
    if (config.url.includes('/github/stats')) data = mockStats;
    else if (config.url.includes('/github/repos')) data = mockRepos;
    else if (config.url.includes('/github/contributions')) data = mockContributions;
    else if (config.url.includes('/github/activity')) data = mockActivity;
    else if (config.url.includes('/github/sync')) data = { message: 'Sync simulated' };

    if (data) {
      config.adapter = (config) => {
        return new Promise((resolve) => {
          resolve({ data, status: 200, statusText: 'OK', headers: {}, config });
        });
      };
    }
  }
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.config?.adapter) return err; // Don't redirect if it's a mock call
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
