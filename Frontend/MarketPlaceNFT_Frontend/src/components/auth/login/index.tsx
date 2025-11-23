import React, { useState } from 'react';
import '@fortawesome/fontawesome-free/css/all.min.css';
import '../../../styles/login/style.css';

const LoginPage: React.FC = () => {
    const [isActive, setIsActive] = useState(false);

    const handleRegisterClick = () => {
        setIsActive(true);
    };

    const handleLoginClick = () => {
        setIsActive(false);
    };


    const handleGoogleLogin = () => {
        alert('Đang chuyển hướng đến Google Login...');
    };

    return (
        <div className={`login-container ${isActive ? 'active' : ''}`}>
            {/* Login Form */}
            <div className="form-box login">
                <form onSubmit={(e) => e.preventDefault()}>
                    <h1>Login</h1>
                    <div className="input-box">
                        <input type="text" placeholder="Email" required />
                        <i className="fa-solid fa-envelope"></i>
                    </div>
                    <div className="input-box">
                        <input type="password" placeholder="Password" required />
                        <i className="fa-solid fa-lock"></i>
                    </div>
                    <div className="forget-link">
                        <a href="#">Forget Password?</a>
                    </div>
                    <button type="submit" className="login-btn">Login</button>

                    {/* Phân cách "HOẶC" */}
                    <div className="social-divider">
                        <span>OR</span>
                    </div>

                    {/* Nút Đăng nhập bằng Google */}
                    <button type="button" className="login-btn google-btn" onClick={handleGoogleLogin}>
                        <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" />
                        <span>Sign in with Google</span>
                    </button>
                </form>
            </div>

            {/* Register Form */}
            <div className="form-box register">
                <form onSubmit={(e) => e.preventDefault()}>
                    <h1>Register</h1>
                    <div className="input-box">
                        <input type="text" placeholder="Username" required />
                        <i className="fa-solid fa-user"></i>
                    </div>
                    <div className="input-box">
                        <input type="email" placeholder="Email" required />
                        <i className="fa-solid fa-envelope"></i>
                    </div>
                    <div className="input-box">
                        <input type="password" placeholder="Password" required />
                        <i className="fa-solid fa-lock"></i>
                    </div>
                    <div className="input-box">
                        <input type="password" placeholder="Confirm Password" required />
                        <i className="fa-solid fa-lock"></i>
                    </div>
                    <button type="submit" className="login-btn">Register</button>
                </form>
            </div>

            {/* Toggle Panels */}
            <div className="toggle-box">
                {/* Toggle Left - Sign Up */}
                <div className="toggle-panel toggle-left">
                    <h1>Hello, welcome!</h1>
                    <p>Don't have an account? Sign up now!</p>
                    <button className="login-btn register-btn" onClick={handleRegisterClick}>
                        Sign Up
                    </button>
                </div>

                {/* Toggle Right - Login */}
                <div className="toggle-panel toggle-right">
                    <h1>Welcome Back!</h1>
                    <p>Already have an account? Login now!</p>
                    <button className="login-btn login-btn" onClick={handleLoginClick}>
                        Login
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;