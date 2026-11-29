import React, { useState } from 'react';
import {
    UserRound,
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

export default function Register({ onRegister, onLogin }) {

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleRegister = async (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        if (password.length < 8) {
            setError('Password must contain at least 8 characters.');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                'http://localhost:5000/api/auth/register',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Registration failed.');
            }

            setSuccess('Account created successfully! Please log in.');

            setTimeout(() => {
                onLogin();
            }, 1500);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (

        <div className="auth-page">

            {/* Left branding section */}

            <div className="auth-brand-panel">

                <div className="auth-brand-logo">
                    <div className="auth-brand-icon">
                        <GraduationCap size={27} />
                    </div>

                    <h2>
                        Career<span>Bridge</span>
                    </h2>
                </div>

                <div className="auth-brand-content">

                    <div className="auth-badge">
                        <Sparkles size={15} />
                        YOUR FUTURE STARTS HERE
                    </div>

                    <h1>
                        Build your career.
                        <br />
                        <span>Explore the world.</span>
                    </h1>

                    <p>
                        Discover global job opportunities, explore
                        international scholarships and take the next
                        step towards your dream career.
                    </p>

                    <div className="auth-benefits">

                        <div>
                            <BriefcaseBusiness size={20} />
                            <span>Discover career opportunities</span>
                        </div>

                        <div>
                            <GraduationCap size={20} />
                            <span>Find global scholarships</span>
                        </div>

                        <div>
                            <Globe size={20} />
                            <span>Build your international future</span>
                        </div>

                    </div>

                </div>

                <div className="auth-brand-footer">
                    <span>© 2026 CareerBridge</span>
                    <span>Explore. Learn. Grow.</span>
                </div>

            </div>

            {/* Right registration section */}

            <div className="auth-form-panel">

                <div className="register-card">

                    <div className="register-mobile-logo">
                        <GraduationCap size={25} />
                        <span>CareerBridge</span>
                    </div>

                    <div className="register-heading">

                        <div className="register-icon">
                            <UserRound size={25} />
                        </div>

                        <h2>Create your account</h2>

                        <p>
                            Join CareerBridge and start exploring
                            opportunities.
                        </p>

                    </div>

                    <form onSubmit={handleRegister}>

                        {/* Full name */}

                        <div className="auth-field">

                            <label>Full Name</label>

                            <div className="auth-input-wrapper">

                                <UserRound size={19} />

                                <input
                                    type="text"
                                    placeholder="Enter your full name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    autoComplete="name"
                                    required
                                />

                            </div>

                        </div>

                        {/* Email */}

                        <div className="auth-field">

                            <label>Email Address</label>

                            <div className="auth-input-wrapper">

                                <Mail size={19} />

                                <input
                                    type="email"
                                    placeholder="Enter your email address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoComplete="email"
                                    required
                                />

                            </div>

                        </div>

                        {/* Password */}

                        <div className="auth-field">

                            <label>Password</label>

                            <div className="auth-input-wrapper">

                                <Lock size={19} />

                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Create a password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="new-password"
                                    minLength={8}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label="Toggle password visibility"
                                >
                                    {showPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }
                                </button>

                            </div>

                            <small>Use at least 8 characters.</small>

                        </div>

                        {/* Confirm password */}

                        <div className="auth-field">

                            <label>Confirm Password</label>

                            <div className="auth-input-wrapper">

                                <Lock size={19} />

                                <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    placeholder="Re-enter your password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    autoComplete="new-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    aria-label="Toggle confirm password visibility"
                                >
                                    {showConfirmPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }
                                </button>

                            </div>

                        </div>

                        {/* Error message */}

                        {error && (
                            <div className="auth-message auth-error">
                                {error}
                            </div>
                        )}

                        {/* Success message */}

                        {success && (
                            <div className="auth-message auth-success">
                                <CheckCircle2 size={18} />
                                {success}
                            </div>
                        )}

                        {/* Submit */}

                        <button
                            type="submit"
                            className="register-submit"
                            disabled={loading}
                        >
                            {loading ? (
                                'Creating Account...'
                            ) : (
                                <>
                                    Create Account
                                    <ArrowRight size={19} />
                                </>
                            )}
                        </button>

                    </form>

                    <div className="register-divider">
                        <span>ALREADY A MEMBER?</span>
                    </div>

                    <p className="register-login">
                        Already have an account?

                        <button
                            type="button"
                            onClick={onLogin}
                        >
                            Sign in
                        </button>
                    </p>

                </div>

            </div>

        </div>

    );
}