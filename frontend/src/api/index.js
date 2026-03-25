import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'ngrok-skip-browser-warning': '69420',
        'X-DevTunnels-Skip-Warning': 'true',
    }
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;
