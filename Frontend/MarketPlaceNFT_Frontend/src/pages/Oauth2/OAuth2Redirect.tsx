// src/pages/OAuth2Redirect.tsx (hoặc nơi bạn xử lý redirect)

import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api, { setTokens, clearTokens } from '../../api/axiosInstance';
import { toast } from 'react-hot-toast';

export default function OAuth2Redirect() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    useEffect(() => {
        const token = searchParams.get('token');
        const error = searchParams.get('error');

        if (error) {
            toast.error('Đăng nhập Google thất bại: ' + error);
            navigate('/login');
            return;
        }

        if (!token) {
            toast.error('Không nhận được token từ Google');
            navigate('/login');
            return;
        }

        //Lưu access token trước (để axios tự gắn Bearer)
        localStorage.setItem('accessToken', token);

        // Gọi API lấy thông tin user hiện tại
        api.get('/api/auth/me')
            .then((response) => {
                const user = response.data; //object đầy đủ: id, username, email, roles...

                // Lưu thông tin user vào localStorage để Header dùng ngay
                localStorage.setItem('user', JSON.stringify(user));

                //kích hoạt AppBar re-check
                // 1. Cập nhật ngay trong tab hiện tại
                window.dispatchEvent(new Event('userChanged'));

                // 2. Đồng bộ cho các tab khác (nếu người dùng mở nhiều tab)
                window.dispatchEvent(new StorageEvent('storage', {
                    key: 'user',
                    newValue: JSON.stringify(user),
                    storageArea: localStorage
                }));
                toast.success(`Chào mừng ${user.username || user.email} !`);
                navigate('/', { replace: true });
            })
            .catch((err) => {
                console.error('Lấy thông tin user thất bại:', err);
                toast.error('Đăng nhập thành công nhưng lấy thông tin thất bại');
                clearTokens();
                navigate('/login');
            });

    }, [searchParams, navigate]);

    return (
        <div className="flex min-h-screen items-center justify-center flex-col gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-purple-600"></div>
            <p className="text-white text-lg">Đang đăng nhập bằng Google...</p>
        </div>
    );
}
