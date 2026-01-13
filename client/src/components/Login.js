import React, { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post("http://localhost:5000/login", { email, password });
      
      // Save Session Data
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("userId", response.data.user_id);
      localStorage.setItem("username", response.data.username);
      localStorage.setItem("userEmail", response.data.email);
      localStorage.setItem("role", response.data.role);
      localStorage.setItem("isLoggedIn", "true");

      toast.success("Successfully logged in");
      
      // Quick delay for UX
      setTimeout(() => {
        window.location = "/"; 
      }, 1000);

    } catch (err) { 
      toast.error("Invalid email or password");
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "40px 20px" }}>
      <div className="form-container">
        
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
            <h2 style={{ fontSize: "24px", marginBottom: "8px" }}>Welcome back</h2>
            <p style={{ color: "#6B7280" }}>Log in to your NearBuy account</p>
        </div>

        {/* Social Login (Visual Only) */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "24px" }}>
            <button className="btn btn-secondary" onClick={() => toast.info("Google Auth coming soon")}>
               <span style={{ marginRight: "8px" }}>G</span> Google
            </button>
            <button className="btn btn-secondary" onClick={() => toast.info("Facebook Auth coming soon")}>
               <span style={{ marginRight: "8px", color: "#1877F2" }}>f</span> Facebook
            </button>
        </div>

        <div style={{ position: "relative", textAlign: "center", marginBottom: "24px" }}>
            <hr style={{ border: "0", borderTop: "1px solid #E5E7EB" }} />
            <span style={{ position: "absolute", top: "-10px", left: "50%", transform: "translateX(-50%)", background: "white", padding: "0 10px", color: "#9CA3AF", fontSize: "12px", textTransform: "uppercase" }}>
                Or continue with
            </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
            <div className="form-group">
                <label className="form-label">Email address</label>
                <input 
                    type="email" 
                    className="form-input" 
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                    placeholder="you@example.com" 
                    required 
                />
            </div>

            <div className="form-group">
                <div style={{display: "flex", justifyContent: "space-between"}}>
                    <label className="form-label">Password</label>
                    <a href="#" style={{fontSize: "13px", color: "#4F46E5"}}>Forgot password?</a>
                </div>
                <input 
                    type="password" 
                    className="form-input" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                    placeholder="••••••••" 
                    required 
                />
            </div>
            
            <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: "100%", padding: "12px", fontSize: "15px" }}
                disabled={loading}
            >
                {loading ? "Signing in..." : "Sign in"}
            </button>
        </form>

        {/* Footer */}
        <p style={{ marginTop: "24px", textAlign: "center", fontSize: "14px", color: "#6B7280" }}>
            Don't have an account? <Link to="/register" style={{ color: "#4F46E5", fontWeight: "600" }}>Sign up for free</Link>
        </p>
      </div>
    </div>
  );
};
export default Login;