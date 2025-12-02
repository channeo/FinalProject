// src/utils/axiosInstance.ts (HOÀN CHỈNH – ĐÃ FIX TRIỆT ĐỂ)
import axios from 'axios';
import { toast } from 'react-hot-toast';

// 1. Instance CHÍNH – dùng cho tất cả API bình thường
const api = axios.create({
  baseURL: 'http://localhost:8085', // thay bằng URL thật khi deploy
  timeout: 40000,
  headers: {
    'Content-Type': 'application/json', // ← THÊM DÒNG NÀY
  },
});

// 2. Instance RIÊNG CHO REFRESH TOKEN – KHÔNG có interceptor (QUAN TRỌNG NHẤT!)
const refreshApi = axios.create({
  baseURL: 'http://localhost:8085',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Hàm lưu token
export const setTokens = (accessToken: string, refreshToken?: string) => {
  localStorage.setItem('accessToken', accessToken);
  if (refreshToken) {
    localStorage.setItem('refreshToken', refreshToken);
  }
};

// Lấy token
const getAccessToken = () => localStorage.getItem('accessToken');
const getRefreshToken = () => localStorage.getItem('refreshToken');

// Xóa token khi logout
export const clearTokens = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
};

// Interceptor thêm Bearer token vào mọi request
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Đảm bảo Content-Type luôn là application/json
    config.headers['Content-Type'] = 'application/json';
    return config;
  },
  (error) => Promise.reject(error)
);
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Nếu không phải lỗi 401 hoặc đã retry rồi → bỏ qua
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    const refreshToken = getRefreshToken();
    
    if (!refreshToken) {
      console.warn('❌ Không có refresh token trong localStorage');
      clearTokens();
      toast.error('Phiên đăng nhập đã hết hạn');
      window.location.href = '/login';
      return Promise.reject(error);
    }

    try {
      console.log('🔄 Đang refresh token...');
      
      // DÙNG REFRESH API RIÊNG → KHÔNG BỊ INTERCEPTOR CHẠM VÀO
      const res = await refreshApi.post('/api/auth/refreshtoken', {
        refreshToken,
      });

      const { accessToken, refreshToken: newRefreshToken } = res.data;
      
      if (!accessToken) {
        console.error('❌ Backend không trả về accessToken:', res.data);
        throw new Error('Backend refresh response không có accessToken');
      }

      console.log('✅ Refresh thành công, lưu token mới');
      
      // Lưu token mới
      setTokens(accessToken, newRefreshToken);

      // Gọi lại request cũ với token mới
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return api(originalRequest);
      
    } catch (refreshError: any) {
      console.error('❌ Refresh token thất bại:', {
        status: refreshError.response?.status,
        data: refreshError.response?.data,
        message: refreshError.message,
      });
      
      clearTokens();
      toast.error('Phiên hết hạn, vui lòng đăng nhập lại');
      window.location.href = '/login';
      return Promise.reject(refreshError);
    }
  }
);

export default api;