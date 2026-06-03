import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../styles/Login.css";

const Register = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
    const [errors, setErrors] = useState({});
    const [toast, setToast] = useState(null);
    const [loading, setLoading] = useState(false);

    const validate = () => {
        const errs = {};
        if (!form.name.trim()) {
            errs.name = "Name is required.";
        }
        if (!form.email) {
            errs.email = "Email is required.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
            errs.email = "Enter a valid email address.";
        }
        if (!form.password) {
            errs.password = "Password is required.";
        } else if (form.password.length < 6) {
            errs.password = "Password must be at least 6 characters.";
        }
        if (!form.confirm) {
            errs.confirm = "Please confirm your password.";
        } else if (form.confirm !== form.password) {
            errs.confirm = "Passwords do not match.";
        }
        return errs;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length > 0) { setErrors(errs); return; }
        setLoading(true);
        try {
            // your register API call goes here later
            setToast("success");
            setTimeout(() => { setToast(null); navigate("/login"); }, 2000);
        } catch (err) {
            setToast("error");
            setTimeout(() => setToast(null), 3000);
        } finally {
            setLoading(false);
        }
    };

    const getStrength = () => {
        const p = form.password;
        if (!p) return 0;
        let score = 0;
        if (p.length >= 6) score++;
        if (p.length >= 10) score++;
        if (/[A-Z]/.test(p)) score++;
        if (/[0-9]/.test(p)) score++;
        if (/[^A-Za-z0-9]/.test(p)) score++;
        return score;
    };

    const strengthLabel = ["", "Weak", "Weak", "Fair", "Strong", "Very strong"];
    const strengthColor = ["", "#ef4444", "#ef4444", "#EF9F27", "#34d399", "#34d399"];
    const strength = getStrength();

    return (
        <div className="auth-page">
            <div className="decorative-elements">
                <div className="blur-circle blur-circle-1"></div>
                <div className="blur-circle blur-circle-2"></div>
            </div>

            <div className="auth-card">
                <h2 className="auth-title">Create account</h2>
                <p className="auth-subtitle">Start your learning journey today</p>

                <form onSubmit={handleSubmit} noValidate>
                    <div className="form-group">
                        <label className="form-label">Full name</label>
                        <input
                            type="text"
                            name="name"
                            className={`form-input ${errors.name ? "input-error" : ""}`}
                            placeholder="Your name"
                            value={form.name}
                            onChange={handleChange}
                        />
                        {errors.name && <span className="error-msg">{errors.name}</span>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            name="email"
                            className={`form-input ${errors.email ? "input-error" : ""}`}
                            placeholder="you@example.com"
                            value={form.email}
                            onChange={handleChange}
                        />
                        {errors.email && <span className="error-msg">{errors.email}</span>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <div className="input-wrapper">
                            <input
                                type={form.showPassword ? "text" : "password"}
                                name="password"
                                className={`form-input ${errors.password ? "input-error" : ""}`}
                                placeholder="Min. 6 characters"
                                value={form.password}
                                onChange={handleChange}
                            />
                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setForm(p => ({ ...p, showPassword: !p.showPassword }))}
                            >
                                {form.showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                        {form.password.length > 0 && (
                            <div className="strength-bar-wrapper">
                                <div className="strength-bar">
                                    {[1, 2, 3, 4, 5].map(i => (
                                        <div key={i} className="strength-segment" style={{
                                            background: i <= strength ? strengthColor[strength] : "rgba(255,255,255,0.1)"
                                        }} />
                                    ))}
                                </div>
                                <span className="strength-label" style={{ color: strengthColor[strength] }}>
                                    {strengthLabel[strength]}
                                </span>
                            </div>
                        )}
                        {errors.password && <span className="error-msg">{errors.password}</span>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Confirm password</label>
                        <input
                            type={form.showPassword ? "text" : "password"}
                            name="confirm"
                            className={`form-input ${errors.confirm ? "input-error" : ""}`}
                            placeholder="Repeat your password"
                            value={form.confirm}
                            onChange={handleChange}
                        />
                        {errors.confirm && <span className="error-msg">{errors.confirm}</span>}
                    </div>

                    <button type="submit" className="btn-auth" disabled={loading}>
                        {loading ? "Creating account..." : "Create account"}
                    </button>
                </form>

                <p className="auth-switch">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </div>

            {toast && (
                <div className={`auth-toast ${toast === "success" ? "toast-success" : "toast-error"}`}>
                    {toast === "success" ? "Account created! Redirecting..." : "Registration failed. Please try again."}
                </div>
            )}
        </div>
    );
};

export default Register;