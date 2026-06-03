import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../styles/Login.css";

const Login = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: "", password: "" });
    const [errors, setErrors] = useState({});
    const [toast, setToast] = useState(null);
    const [loading, setLoading] = useState(false);

    const validate = () => {
        const errs = {};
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
            // your login API call goes here later
            navigate("/home");
        } catch (err) {
            setToast("error");
            setTimeout(() => setToast(null), 3000);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="decorative-elements">
                <div className="blur-circle blur-circle-1"></div>
                <div className="blur-circle blur-circle-2"></div>
            </div>

            <div className="auth-card">
                <h2 className="auth-title">Welcome back</h2>
                <p className="auth-subtitle">Sign in to continue your learning journey</p>

                <form onSubmit={handleSubmit} noValidate>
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
                                placeholder="......"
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
                        {errors.password && <span className="error-msg">{errors.password}</span>}
                    </div>

                    <button type="submit" className="btn-auth" disabled={loading}>
                        {loading ? "Signing in..." : "Sign in"}
                    </button>
                </form>

                <p className="auth-switch">
                    Don't have an account? <Link to="/register">Register</Link>
                </p>
            </div>

            {toast === "error" && (
                <div className="auth-toast toast-error">
                    Invalid email or password. Please try again.
                </div>
            )}
        </div>
    );
};

export default Login;