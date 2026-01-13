import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

const ListingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [showPhone, setShowPhone] = useState(false);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/listings/${id}`);
        setItem(response.data);
      } catch (err) { console.error("Error:", err); }
    };
    fetchItem();
  }, [id]);

  const handleChat = () => {
    const userEmail = localStorage.getItem("userEmail");
    if (!userEmail) {
      toast.info("Please log in to chat.");
      navigate("/login");
      return;
    }
    const myId = localStorage.getItem("userId");
    if (String(item.user_id) === String(myId)) return toast.warning("This is your own ad!");
    navigate(`/inbox?chatWith=${item.user_id}`);
  };

  if (!item) return <div style={{padding: "80px", textAlign: "center", color: "#6B7280"}}>Loading item details...</div>;

  return (
    <div className="container">
      
      {/* Breadcrumbs */}
      <div style={{ marginBottom: "24px", fontSize: "14px", color: "#6B7280" }}>
        <Link to="/" className="nav-link" style={{display:"inline", padding:0}}>Home</Link> 
        <span style={{ margin: "0 8px" }}>/</span> 
        {item.category} 
        <span style={{ margin: "0 8px" }}>/</span> 
        <span style={{ color: "#111827", fontWeight: "500" }}>{item.title}</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "40px", alignItems: "start" }}>
        
        {/* LEFT: Main Content */}
        <div>
            {/* Image Container */}
            <div style={{ 
                background: "white", border: "1px solid #E5E7EB", borderRadius: "12px", 
                padding: "16px", marginBottom: "32px", boxShadow: "0 1px 2px rgba(0,0,0,0.05)" 
            }}>
                <img 
                  src={item.image_url || "https://via.placeholder.com/800x600"} 
                  alt={item.title} 
                  style={{ width: "100%", borderRadius: "8px", objectFit: "contain", maxHeight: "500px", display: "block" }} 
                />
            </div>

            {/* Title & Price */}
            <div style={{ marginBottom: "32px" }}>
                <h1 style={{ fontSize: "2rem", marginBottom: "8px" }}>{item.title}</h1>
                <div style={{ fontSize: "14px", color: "#6B7280", marginBottom: "16px" }}>
                    Posted on {new Date(item.created_at).toLocaleDateString()} • {item.location}
                </div>
                <div style={{ fontSize: "2rem", fontWeight: "800", color: "#4F46E5" }}>
                    Rs. {Number(item.price).toLocaleString()}
                </div>
            </div>

            {/* Description */}
            <div style={{ background: "white", padding: "32px", borderRadius: "12px", border: "1px solid #E5E7EB" }}>
                <h3 style={{ fontSize: "18px", marginBottom: "16px", paddingBottom: "16px", borderBottom: "1px solid #E5E7EB" }}>
                    Description
                </h3>
                <p style={{ lineHeight: "1.8", color: "#374151", whiteSpace: "pre-line" }}>
                    {item.description}
                </p>
            </div>
        </div>

        {/* RIGHT: Sidebar (Sticky) */}
        <div style={{ position: "sticky", top: "100px" }}>
            
            {/* Seller Card */}
            <div style={{ background: "white", padding: "24px", borderRadius: "12px", border: "1px solid #E5E7EB", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", marginBottom: "24px" }}>
                <div style={{ fontSize: "12px", textTransform: "uppercase", color: "#6B7280", fontWeight: "700", marginBottom: "16px", letterSpacing: "0.05em" }}>
                    Sold By
                </div>
                
                <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
                    <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: "#E0E7FF", color: "#4F46E5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px", fontWeight: "700" }}>
                        {item.username ? item.username.charAt(0).toUpperCase() : "S"}
                    </div>
                    <div>
                        <div style={{ fontSize: "16px", fontWeight: "700", color: "#111827" }}>
                            {item.username || "Seller"}
                        </div>
                        {item.is_verified && (
                            <div style={{ fontSize: "13px", color: "#059669", fontWeight: "600", display: "flex", alignItems: "center", gap: "4px" }}>
                                <span style={{fontSize: "16px"}}>🛡</span> Verified Seller
                            </div>
                        )}
                    </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <button 
                        onClick={() => setShowPhone(!showPhone)}
                        className="btn btn-secondary" 
                        style={{ width: "100%", justifyContent: "center" }}
                    >
                        {showPhone ? (item.phone_verified ? item.phone_number : (item.phone_number || "No number")) : "Show Phone Number"}
                    </button>
                    
                    <button 
                        onClick={handleChat}
                        className="btn btn-primary"
                        style={{ width: "100%", justifyContent: "center" }}
                    >
                        Chat with Seller
                    </button>
                </div>
            </div>

            {/* Safety Tips */}
            <div style={{ padding: "24px", background: "#F9FAFB", borderRadius: "12px", border: "1px solid #E5E7EB" }}>
                <h4 style={{ fontSize: "14px", marginBottom: "12px", color: "#111827" }}>Safety Tips</h4>
                <ul style={{ fontSize: "13px", color: "#6B7280", paddingLeft: "16px", lineHeight: "1.6", margin: 0 }}>
                    <li style={{ marginBottom: "4px" }}>Meet in a safe, public place.</li>
                    <li style={{ marginBottom: "4px" }}>Check the item before paying.</li>
                    <li>Avoid paying in advance.</li>
                </ul>
            </div>

        </div>
      </div>
    </div>
  );
};

export default ListingDetails;