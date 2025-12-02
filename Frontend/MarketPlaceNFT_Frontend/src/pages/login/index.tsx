import React, { useState } from 'react';
import '@fortawesome/fontawesome-free/css/all.min.css';
import '../../styles/login/style.css';
import axios from 'axios';
import api, { setTokens } from '../../api/axiosInstance';
import { useNavigate, Link } from 'react-router-dom';
import { toast, Toaster } from 'react-hot-toast';

const API_URL = '/api/auth';

const LoginPage: React.FC = () => {
    const [isActive, setIsActive] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');

    const [regUsername, setRegUsername] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [regConfirmPassword, setRegConfirmPassword] = useState('');
    const [regWallet, setRegWallet] = useState('');

    const [errors, setErrors] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
    });
    const randomHex20 = (): string => {
        const length = 18;
        const chars = "0123456789abcdefghyjklmnopqrstuvwxyz";
        let result = "0x";

        for (let i = 0; i < length; i++) {
            result += chars[Math.floor(Math.random() * chars.length)];
        }

        return result;
    };


    const handleRegisterClick = () => setIsActive(true);
    const handleLoginClick = () => setIsActive(false);

    // ==================== GOOGLE LOGIN ====================
    const handleGoogleLogin = () => {
        // Endpoint này phải trùng với cấu hình trong SecurityConfig
        window.location.href = 'http://localhost:8085/oauth2/authorization/google';
    };

    const isFormValid = () => {
        return (
            regUsername.trim().length >= 3 &&
            validateEmail(regEmail) &&
            validatePassword(regPassword) === null &&
            regPassword === regConfirmPassword &&
            regPassword.length >= 8
        );
    };

    // ==================== LOGIN ====================
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!loginEmail || !loginPassword) {
            toast.error('Vui lòng nhập đầy đủ email và mật khẩu');
            return;
        }

        setLoading(true);
        try {
            const response = await api.post(`${API_URL}/signin`, {
                email: loginEmail,
                password: loginPassword,
            });

            const { token, id, username, email, roles, accessToken, refreshToken } = response.data;

            setTokens(accessToken, refreshToken);
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify({ id, username, email, roles }));

            toast.success('Đăng nhập thành công! Chào ' + username);

            // Redirect về trang chủ sau 1s
            setTimeout(() => {
                navigate('/'); // hoặc '/dashboard', '/marketplace' tùy bạn
            }, 1000);

        } catch (err: any) {
            const message = err.response?.data?.message || 'Email hoặc mật khẩu không đúng!';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    // ==================== VALIDATE FUNCTIONS ====================
    const validateEmail = (email: string): boolean => {
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return emailRegex.test(email.trim());
    };

    const validatePassword = (password: string): string | null => {
        if (password.length === 0) return null; // chưa nhập thì không báo lỗi
        if (password.length < 6) return 'Tối thiểu 6 ký tự';
        if (!/[A-Z]/.test(password)) return 'Thiếu chữ hoa';
        if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) return 'Thiếu ký tự đặc biệt';
        if (/\s/.test(password)) return "Mật khẩu không được chứa khoảng trắng";
        return null;
    };

    const validateUsername = (username: string): string => {
        if (username.trim().length === 0) return '';
        if (username.trim().length < 3) return 'Tên người dùng ít nhất 3 ký tự';
        return '';
    };

    // ==================== REALTIME VALIDATION HANDLERS ====================
    const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setRegEmail(value);
        setErrors(prev => ({
            ...prev,
            email: value.trim() === '' ? '' : (validateEmail(value) ? '' : 'Email không hợp lệ')
        }));
    };

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setRegPassword(value);
        const pwdError = validatePassword(value);
        setErrors(prev => ({
            ...prev,
            password: pwdError ? pwdError : ''
        }));
    };

    const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setRegConfirmPassword(value);
        setErrors(prev => ({
            ...prev,
            confirmPassword: value && regPassword && value !== regPassword ? 'Mật khẩu không khớp' : ''
        }));
    };

    const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setRegUsername(value);
        setErrors(prev => ({
            ...prev,
            username: validateUsername(value)
        }));
    };

    // ==================== REGISTER HANDLER ====================
    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validate email
        if (!validateEmail(regEmail)) {
            toast.error('Email không hợp lệ! Vui lòng nhập đúng định dạng (ví dụ: abc@company.com)');
            return;
        }

        // Validate password
        const passwordError = validatePassword(regPassword);
        if (passwordError) {
            toast.error(passwordError);
            return;
        }

        // Validate confirm password
        if (regPassword !== regConfirmPassword) {
            toast.error('Mật khẩu xác nhận không khớp!');
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post(`${API_URL}/signup`, {
                username: regUsername.trim(),
                email: regEmail.trim(),
                passwordHash: regPassword,
                walletAddress: randomHex20(),
            });

            toast.success(response.data.message || 'Đăng ký thành công! Vui lòng đăng nhập');
            setIsActive(false);

            // Reset form
            setRegUsername('');
            setRegEmail('');
            setRegPassword('');
            setRegConfirmPassword('');
            setRegWallet('');

        } catch (err: any) {
            const message = err.response?.data?.message || 'Đăng ký thất bại! Vui lòng thử lại.';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* <Toaster position="top-center" reverseOrder={false} /> */}
            <div className={`login-container ${isActive ? 'active' : ''}`}>

                {/* ==================== LOGIN FORM ==================== */}
                <div className="form-box login">
                    <form onSubmit={handleLogin}>
                        <h1>Login</h1>
                        <div className="input-box">
                            <input
                                type="email"
                                placeholder="Email"
                                value={loginEmail}
                                onChange={(e) => setLoginEmail(e.target.value)}
                                required
                            />
                            <i className="fa-solid fa-envelope"></i>
                        </div>
                        <div className="input-box">
                            <input
                                type="password"
                                placeholder="Password"
                                value={loginPassword}
                                onChange={(e) => setLoginPassword(e.target.value)}
                                required
                            />
                            <i className="fa-solid fa-lock"></i>
                        </div>
                        <div className="forget-link">
                            <a
                                href="#"
                                onClick={(e) => {
                                    e.preventDefault();
                                    const email = prompt("Nhập email của bạn để đặt lại mật khẩu:");
                                    if (email) {
                                        api.post("/api/auth/forgot-password", { email })
                                            .then(() => {
                                                toast.success("Nếu email này đã được đăng ký, chúng tôi đã gửi link đặt lại mật khẩu đến email của bạn!");
                                            })
                                            .catch(() => {
                                                toast.success("Nếu email này đã được đăng ký, link đặt lại mật khẩu đã được gửi!");
                                            });
                                    }
                                }}
                                className="forget-link"
                            >
                                Forgot password?
                            </a>
                        </div>
                        <button type="submit" className="login-btn" disabled={loading}>
                            {loading ? 'Đang đăng nhập...' : 'Login'}
                        </button>

                        <div className="social-divider"><span>OR</span></div>
                        <button
                            type="button"
                            className="login-btn google-btn"
                            onClick={handleGoogleLogin}
                        >
                            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" />
                            <span>Sign in with Google</span>
                        </button>
                    </form>
                </div>

                {/* ==================== REGISTER FORM ==================== */}
                <div className="form-box register">
                    <form onSubmit={handleRegister}>
                        <h1>Register</h1>

                        {/* Username */}
                        <div className="input-box">
                            <input
                                type="text"
                                placeholder="Username"
                                value={regUsername}
                                onChange={handleUsernameChange}
                                className={errors.username ? 'error' : regUsername.trim().length >= 3 ? 'success' : ''}
                                required
                            />
                            <i className="fa-solid fa-user"></i>
                            {errors.username && <span className="error-text">{errors.username}</span>}
                        </div>

                        {/* Email */}
                        <div className="input-box">
                            <input
                                type="email"
                                placeholder="Email"
                                value={regEmail}
                                onChange={handleEmailChange}
                                className={errors.email ? 'error' : (regEmail && validateEmail(regEmail)) ? 'success' : ''}
                                required
                            />
                            <i className="fa-solid fa-envelope"></i>
                            {errors.email && <span className="error-text">{errors.email}</span>}
                        </div>

                        {/* Password */}
                        <div className="input-box">
                            <input
                                type="password"
                                placeholder="Password"
                                value={regPassword}
                                onChange={handlePasswordChange}
                                className={
                                    errors.password
                                        ? 'error'
                                        : (regPassword && validatePassword(regPassword) === null && regPassword.length >= 8)
                                            ? 'success'
                                            : ''
                                }
                                required
                            />
                            <i className="fa-solid fa-lock"></i>
                            {errors.password && <span className="error-text">{errors.password}</span>}
                        </div>

                        {/* Confirm Password */}
                        <div className="input-box">
                            <input
                                type="password"
                                placeholder="Confirm Password"
                                value={regConfirmPassword}
                                onChange={handleConfirmPasswordChange}
                                className={
                                    errors.confirmPassword
                                        ? 'error'
                                        : (regConfirmPassword && regPassword && regPassword === regConfirmPassword)
                                            ? 'success'
                                            : ''
                                }
                                required
                            />
                            <i className="fa-solid fa-lock"></i>
                            {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
                        </div>

                        {/* Nút Register chỉ bật khi form hợp lệ */}
                        <button
                            type="submit"
                            className="login-btn"
                            disabled={loading || !isFormValid()}
                            style={{ opacity: isFormValid() ? 1 : 0.6 }}
                        >
                            {loading ? 'Đang đăng ký...' : 'Register'}
                        </button>
                    </form>
                </div>

                {/* ==================== TOGGLE PANELS ==================== */}
                <div className="toggle-box">
                    <div className="toggle-panel toggle-left">
                        <h1>Hello, welcome!</h1>
                        <p>Don't have an account? Sign up now!</p>
                        <button className="login-btn register-btn" onClick={handleRegisterClick}>
                            Sign Up
                        </button>
                        <div className="back-to-home left">
                            <Link to="/home" className="back-link">
                                ← Back to home
                            </Link>
                        </div>
                    </div>

                    <div className="toggle-panel toggle-right">
                        <h1>Welcome Back!</h1>
                        <p>Already have an account? Sign in now!</p>
                        <button className="login-btn login-btn" onClick={handleLoginClick}>
                            Login
                        </button>
                        <div className="back-to-home right">
                            <Link to="/home" className="back-link">
                                ← Back to home
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default LoginPage;
