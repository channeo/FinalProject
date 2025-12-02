import axios from 'axios';
import { toast } from 'react-hot-toast';

const api = axios.create({
  baseURL: 'http://localhost:8085',  // thay bằng URL thật khi deploy
  timeout: 40000,
});

// Lưu token vào localStorage
const setTokens = (accessToken: string, refreshToken: string) => {
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
};

// Lấy access token
const getAccessToken = () => localStorage.getItem('accessToken');

// Lấy refresh token
const getRefreshToken = () => localStorage.getItem('refreshToken');

// Xóa token khi logout
const clearTokens = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
};

// Interceptor thêm token vào request
api.interceptors.request.use(
  (config) => {
    const accessToken = getAccessToken();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor xử lý refresh token khi 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true; // Tránh loop

      try {
        const refreshToken = getRefreshToken();
        if (!refreshToken) {
          clearTokens();
          toast.error('Phiên hết hạn, vui lòng đăng nhập lại');
          window.location.href = '/login';
          return Promise.reject(error);
        }

        // Gọi API refresh
        const res = await axios.post('/api/auth/refreshtoken', {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } = res.data;

        // Lưu token mới
        setTokens(accessToken, newRefreshToken);

        // Thử lại request cũ với token mới
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        clearTokens();
        toast.error('Phiên hết hạn, vui lòng đăng nhập lại');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;