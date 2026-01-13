import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const Register = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post("http://localhost:5000/users", {
        username,
        email,
        password_hash: password
      });

      toast.success("Account created! Please log in.");
      setTimeout(() => navigate("/login"), 1500);
      
    } catch (err) {
      toast.error("Email already in use.");
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "40px 20px" }}>
      <div className="form-container">
        
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
            <h2 style={{ fontSize: "24px", marginBottom: "8px" }}>Create an account</h2>
            <p style={{ color: "#6B7280" }}>Start buying and selling on NearBuy today.</p>
        </div>

        <form onSubmit={handleSubmit}>
            <div className="form-group">
                <label className="form-label">Full Name</label>
                <input 
                    type="text" 
                    className="form-input" 
                    value={username} 
                    onChange={e => setUsername(e.target.value)} 
                    placeholder="e.g. John Doe" 
                    required 
                />
            </div>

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
                <label className="form-label">Password</label>
                <input 
                    type="password" 
                    className="form-input" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                    placeholder="Create a strong password" 
                    required 
                />
                <p style={{ fontSize: "12px", color: "#9CA3AF", marginTop: "6px" }}>
                    Must be at least 8 characters long.
                </p>
            </div>

            <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: "100%", padding: "12px", fontSize: "15px" }}
                disabled={loading}
            >
                {loading ? "Creating account..." : "Create Account"}
            </button>
        </form>

        <p style={{ marginTop: "24px", textAlign: "center", fontSize: "14px", color: "#6B7280" }}>
            Already have an account? <Link to="/login" style={{ color: "#4F46E5", fontWeight: "600" }}>Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;