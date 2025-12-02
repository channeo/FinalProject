// src/pages/auth/ResetPasswordPage.tsx
import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate, Navigate } from 'react-router-dom';
import '@fortawesome/fontawesome-free/css/all.min.css';
import '../../styles/login/style.css';
import api from '../../api/axiosInstance';
import { toast } from 'react-hot-toast';

const API_URL = 'http://localhost:8085/api/auth';

const ResetPasswordPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const navigate = useNavigate();

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    // State lỗi riêng biệt cho từng field
    const [errors, setErrors] = useState({
        password: '',
        confirmPassword: '',
    });

    // Nếu không có token → về login
    if (!token) {
        toast.error('Link không hợp lệ hoặc đã hết hạn!');
        return <Navigate to="/login" replace />;
    }

    // Hàm validate password giống hệt Register
    const validatePassword = (pwd: string): string => {
        if (pwd.length === 0) return '';
        if (pwd.length < 8) return 'Tối thiểu 8 ký tự';
        if (!/[A-Z]/.test(pwd)) return 'Thiếu chữ hoa';
        if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pwd)) return 'Thiếu ký tự đặc biệt';
        if (/\s/.test(pwd)) return 'Không được chứa khoảng trắng';
        return '';
    };

    // Realtime validate password
    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setPassword(value);
        const error = validatePassword(value);
        setErrors(prev => ({ ...prev, password: error }));
    };

    // Realtime validate confirm password
    const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setConfirmPassword(value);
        const error = value && password && value !== password ? 'Passwords do not match' : '';
        setErrors(prev => ({ ...prev, confirmPassword: error }));
    };

    // Kiểm tra form hợp lệ (dùng để bật nút Submit)
    const isFormValid = () => {
        return (
            password &&
            validatePassword(password) === '' &&
            confirmPassword &&
            password === confirmPassword
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!isFormValid()) {
            toast.error('Please check your password again');
            return;
        }

        setLoading(true);
        try {
            await api.post(`${API_URL}/reset-password`, {
                token,
                password,
                confirmPassword,
            });

            toast.success('Password reset successful! Redirecting to login page...');
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Link đã hết hạn hoặc không hợp lệ!';
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="form-box login" style={{ transform: 'translateX(0%)' }}>
                <form onSubmit={handleSubmit}>
                    <h1>Reset Password</h1>

                    {/* New Password */}
                    <div className="input-box">
                        <input
                            type="password"
                            placeholder="New Password"
                            value={password}
                            onChange={handlePasswordChange}
                            className={
                                errors.password
                                    ? 'error'
                                    : password && validatePassword(password) === ''
                                        ? 'success'
                                        : ''
                            }
                            required
                        />
                        <i className="fa-solid fa-lock"></i>

                        {/* Icon check khi hợp lệ */}
                        {password && !errors.password && validatePassword(password) === '' && (
                            <i className="fa-solid fa-check success-icon"></i>
                        )}

                        {/* Hiển thị lỗi nếu có */}
                        {errors.password && (
                            <span className="error-text">{errors.password}</span>
                        )}
                    </div>

                    {/* Confirm Password */}
                    <div className="input-box">
                        <input
                            type="password"
                            placeholder="Confirm New Password"
                            value={confirmPassword}
                            onChange={handleConfirmPasswordChange}
                            className={
                                errors.confirmPassword
                                    ? 'error'
                                    : confirmPassword && password === confirmPassword
                                        ? 'success'
                                        : ''
                            }
                            required
                        />
                        <i className="fa-solid fa-lock"></i>

                        {/* Icon check khi khớp */}
                        {confirmPassword && password === confirmPassword && !errors.confirmPassword && (
                            <i className="fa-solid fa-check success-icon"></i>
                        )}

                        {/* Hiển thị lỗi xác nhận */}
                        {errors.confirmPassword && (
                            <span className="error-text">{errors.confirmPassword}</span>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="login-btn"
                        disabled={loading || !isFormValid()}
                        style={{ opacity: loading || !isFormValid() ? 0.6 : 1 }}
                    >
                        {loading ? 'Đang xử lý...' : 'Xác nhận'}
                    </button>

                    <div className="forget-link" style={{ textAlign: 'center', marginTop: '20px' }}>
                        <Link to="/login" className="forget-link">
                            ← Quay lại Đăng nhập
                        </Link>
                    </div>
                </form>
            </div>

            {/* Panel nền giống Login */}
            <div className="toggle-box">
                <div className="toggle-panel toggle-left">
                    <h1>Hello, welcome!</h1>
                    <p>Enter a new, secure password for your account</p>
                    <div className="back-to-home left">
                        <Link to="/home" className="back-link">
                            ← Back to home
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResetPasswordPage;