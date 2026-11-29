import React, { useState } from 'react';
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    GraduationCap,
    Globe,
    BriefcaseBusiness,
    Sparkles,
    CheckCircle2
} from 'lucide-react';

import './Auth.css';

export default function Login({ onLogin, onRegister }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();

        setError('');
        setLoading(true);

        try {
            const response = await fetch(
                'http://localhost:5000/api/auth/login',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            localStorage.setItem('token', data.token);
            localStorage.setItem(
                'user',
                JSON.stringify(data.user)
            );

            onLogin(data.user);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">

            {/* LEFT BRANDING SECTION */}
            <div className="auth-brand-panel">

                <div className="auth-brand-logo">
                    <div className="auth-brand-icon">
                        <GraduationCap size={26} />
                    </div>

                    <span>CareerBridge</span>
                </div>

                <div className="auth-brand-content">

                    <span className="auth-badge">
                        <Sparkles size={15} />
                        YOUR FUTURE STARTS HERE
                    </span>

                    <h1>
                        Welcome back to your
                        <span> career journey.</span>
                    </h1>

                    <p>
                        Sign in and continue exploring opportunities,
                        scholarships, and your professional growth.
                    </p>

                    <div className="auth-benefits">

                        <div>
                            <CheckCircle2 size={19} />
                            <span>Discover global career opportunities</span>
                        </div>

                        <div>
                            <CheckCircle2 size={19} />
                            <span>Explore international scholarships</span>
                        </div>

                        <div>
                            <CheckCircle2 size={19} />
                            <span>Track your applications in one place</span>
                        </div>

                    </div>

                    <div className="auth-feature-cards">

                        <div className="auth-feature-card">
                            <BriefcaseBusiness size={22} />
                            <div>
                                <strong>Career Growth</strong>
                                <small>Find your next opportunity</small>
                            </div>
                        </div>

                        <div className="auth-feature-card">
                            <Globe size={22} />
                            <div>
                                <strong>Global Education</strong>
                                <small>Explore study opportunities</small>
                            </div>
                        </div>

                    </div>

                </div>

                <div className="auth-brand-footer">
                    © 2026 CareerBridge. Build your future with confidence.
                </div>

            </div>

            {/* RIGHT LOGIN SECTION */}
            <div className="auth-form-panel">

                <div className="register-mobile-logo">
                    <GraduationCap size={25} />
                    <span>CareerBridge</span>
                </div>

                <div className="register-card">

                    <div className="register-icon">
                        <Lock size={25} />
                    </div>

                    <div className="register-heading">
                        <h2>Welcome Back!</h2>
                        <p>
                            Sign in to continue your career journey.
                        </p>
                    </div>

                    <form onSubmit={handleLogin}>

                        <div className="auth-field">
                            <label>Email Address</label>

                            <div className="auth-input-wrapper">
                                <Mail size={18} />

                                <input
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="auth-field">
                            <label>Password</label>

                            <div className="auth-input-wrapper">
                                <Lock size={18} />

                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="auth-message auth-error">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="register-submit"
                            disabled={loading}
                        >
                            {loading ? (
                                'Signing in...'
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>

                    </form>

                    <div className="register-divider">
                        <span>NEW TO CAREERBRIDGE?</span>
                    </div>

                    <div className="register-login">
                        Don't have an account?

                        <button
                            type="button"
                            onClick={onRegister}
                        >
                            Create Account
                        </button>
                    </div>

                    <p className="auth-form-footer">
                        © 2026 CareerBridge. All rights reserved.
                    </p>

                </div>

            </div>

        </div>
    );
}