import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  
  // Verification Logic States
  const [verificationStep, setVerificationStep] = useState("IDLE"); 
  const [timer, setTimer] = useState(0);
  const [loading, setLoading] = useState(false);

  const userId = localStorage.getItem("userId");

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const fetchProfile = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/profile/${userId}`);
      setUser(res.data);
      setPhone(res.data.phone_number || "");
      // If phone exists but not verified, ensure UI reflects that
      if(!res.data.phone_verified && res.data.phone_number) {
          setVerificationStep("IDLE"); 
      }
    } catch (err) { console.error(err); }
  };

  const handleSendCode = async () => {
    setLoading(true);
    
    // 1. Update phone number in DB first
    try {
        await axios.put(`http://localhost:5000/profile/${userId}/phone`, { phone });
    } catch(err) {
        toast.error("Could not update phone number");
        setLoading(false);
        return;
    }

    // 2. Simulate sending OTP
    setTimeout(() => {
        setLoading(false);
        setVerificationStep("VERIFYING");
        setTimer(30); 
        toast.info(`OTP sent to ${phone}. Code: 1234`); 
    }, 1500);
  };

  const handleVerifyOtp = async () => {
    setLoading(true);
    try {
      await axios.post(`http://localhost:5000/profile/${userId}/verify-otp`, { otp });
      
      setTimeout(() => {
          toast.success("Phone Verified Successfully!");
          setVerificationStep("IDLE");
          setLoading(false);
          fetchProfile(); // Refresh profile to show green checkmark
      }, 1000); 

    } catch (err) { 
        toast.error("Invalid OTP Code"); 
        setLoading(false);
    }
  };

  if (!user) return <div style={{padding:"80px", textAlign:"center"}}>Loading profile...</div>;

  return (
    <div className="container" style={{ maxWidth: "1100px" }}>
      
      <div className="section-header">
          <h1 className="section-title">My Account</h1>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: "32px", alignItems: "start" }}>
        
        {/* LEFT: IDENTITY CARD */}
        <div className="card">
            <div style={{ padding: "32px", textAlign: "center", borderBottom: "1px solid #E5E7EB" }}>
                <div style={{ 
                    width: "100px", height: "100px", borderRadius: "50%", background: "#4F46E5", color: "white", 
                    fontSize: "40px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px auto",
                    boxShadow: "0 4px 10px rgba(79, 70, 229, 0.3)"
                }}>
                    {user.username.charAt(0).toUpperCase()}
                </div>
                
                <h2 style={{ fontSize: "1.5rem", marginBottom: "4px" }}>{user.username}</h2>
                <p style={{ color: "#6B7280", fontSize: "14px", margin: 0 }}>{user.email}</p>
                
                <div style={{ marginTop: "16px", display: "flex", justifyContent: "center", gap: "10px" }}>
                    <span style={{ padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "700", background: "#F3F4F6", color: "#374151" }}>
                        MEMBER
                    </span>
                    {user.is_verified && (
                        <span style={{ padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "700", background: "#D1FAE5", color: "#065F46" }}>
                            VERIFIED
                        </span>
                    )}
                </div>
            </div>

            <div style={{ padding: "24px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px", fontSize: "14px" }}>
                    <span style={{ color: "#6B7280" }}>Joined</span>
                    <span style={{ fontWeight: "500" }}>{user.created_at ? new Date(user.created_at).toLocaleDateString() : "N/A"}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px", fontSize: "14px" }}>
                    <span style={{ color: "#6B7280" }}>Location</span>
                    <span style={{ fontWeight: "500" }}>Colombo, LK</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                    <span style={{ color: "#6B7280" }}>Trust Score</span>
                    <span style={{ fontWeight: "700", color: "#4F46E5" }}>98%</span>
                </div>
            </div>
        </div>

        {/* RIGHT: CONTENT */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            
            {/* 1. Account Stats (LIVE DATA NOW) */}
            <div className="card" style={{ padding: "24px", display: "flex", justifyContent: "space-between" }}>
                <div style={{ textAlign: "center", flex: 1, borderRight: "1px solid #E5E7EB" }}>
                    {/* HERE IS THE FIX: Using user.active_ads */}
                    <div style={{ fontSize: "24px", fontWeight: "800", color: "#111827" }}>
                        {user.active_ads || 0}
                    </div>
                    <div style={{ fontSize: "12px", color: "#6B7280", textTransform: "uppercase", fontWeight: "600" }}>Active Ads</div>
                </div>
                <div style={{ textAlign: "center", flex: 1, borderRight: "1px solid #E5E7EB" }}>
                    <div style={{ fontSize: "24px", fontWeight: "800", color: "#111827" }}>0</div>
                    <div style={{ fontSize: "12px", color: "#6B7280", textTransform: "uppercase", fontWeight: "600" }}>Sold</div>
                </div>
                <div style={{ textAlign: "center", flex: 1 }}>
                    <div style={{ fontSize: "24px", fontWeight: "800", color: "#111827" }}>5.0</div>
                    <div style={{ fontSize: "12px", color: "#6B7280", textTransform: "uppercase", fontWeight: "600" }}>Rating</div>
                </div>
            </div>

            {/* 2. Contact Information */}
            <div className="card">
                <div className="card-header">Contact Details</div>
                <div className="card-body">
                    
                    <div style={{ marginBottom: "24px" }}>
                        <label className="form-label">Email Address</label>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <input type="text" value={user.email} disabled className="form-input" style={{ background: "#F3F4F6", color: "#6B7280", flex: 1 }} />
                            <span style={{ color: "#10B981", fontSize: "20px" }}>✓</span>
                        </div>
                    </div>

                    <div>
                        <label className="form-label">Phone Number</label>
                        
                        {user.phone_verified && verificationStep !== "EDITING" ? (
                            <div style={{ padding: "12px 16px", background: "#ECFDF5", border: "1px solid #A7F3D0", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                    <span style={{ color: "#059669", fontWeight: "bold" }}>✓</span>
                                    <span style={{ color: "#065F46", fontWeight: "600" }}>{user.phone_number}</span>
                                </div>
                                <button onClick={() => setVerificationStep("EDITING")} className="btn btn-secondary" style={{ padding: "4px 10px", fontSize: "12px" }}>Change</button>
                            </div>
                        ) : (
                            <div style={{ background: "#FFF7ED", border: "1px solid #FFEDD5", borderRadius: "8px", padding: "24px" }}>
                                
                                {verificationStep !== "VERIFYING" && (
                                    <>
                                        <p style={{ fontSize: "13px", color: "#C2410C", fontWeight: "600", marginBottom: "12px" }}>
                                            {user.phone_verified ? "Update your number" : "⚠️ Add a verified phone number to sell"}
                                        </p>
                                        <div style={{ display: "flex", gap: "12px" }}>
                                            <input 
                                                type="text" 
                                                className="form-input" 
                                                placeholder="e.g. 077 123 4567" 
                                                value={phone} 
                                                onChange={e => setPhone(e.target.value)} 
                                                style={{ background: "white" }}
                                            />
                                            <button 
                                                onClick={handleSendCode} 
                                                className="btn btn-primary"
                                                disabled={loading || !phone}
                                                style={{ minWidth: "120px" }}
                                            >
                                                {loading ? "Sending..." : "Send Code"}
                                            </button>
                                        </div>
                                    </>
                                )}

                                {verificationStep === "VERIFYING" && (
                                    <div className="animate-fade-in">
                                        <p style={{ fontSize: "14px", color: "#4B5563", marginBottom: "12px" }}>
                                            Enter the 4-digit code sent to <strong>{phone}</strong>
                                        </p>
                                        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                                            <input 
                                                type="text" 
                                                className="form-input" 
                                                placeholder="0000" 
                                                value={otp} 
                                                onChange={e => setOtp(e.target.value)} 
                                                style={{ width: "120px", background: "white", textAlign: "center", letterSpacing: "4px", fontWeight: "bold" }} 
                                            />
                                            <button onClick={handleVerifyOtp} className="btn btn-primary" disabled={loading}>
                                                {loading ? "Verifying..." : "Verify & Save"}
                                            </button>
                                        </div>
                                        <div style={{ marginTop: "12px", fontSize: "13px" }}>
                                            {timer > 0 ? (
                                                <span style={{ color: "#6B7280" }}>Resend code in {timer}s</span>
                                            ) : (
                                                <span onClick={handleSendCode} style={{ color: "#4F46E5", cursor: "pointer", fontWeight: "600" }}>Resend Code</span>
                                            )}
                                            <span style={{ margin: "0 8px", color: "#D1D5DB" }}>|</span>
                                            <span onClick={() => setVerificationStep("EDITING")} style={{ color: "#6B7280", cursor: "pointer" }}>Change Number</span>
                                        </div>
                                    </div>
                                )}

                            </div>
                        )}
                    </div>

                </div>
            </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;