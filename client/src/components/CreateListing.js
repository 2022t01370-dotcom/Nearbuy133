import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const CreateListing = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Electronics");
  const [location, setLocation] = useState("Colombo");
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
        toast.error("Please login to sell.");
        navigate("/login");
    }
  }, [token, navigate]);

  const districts = ["Colombo", "Gampaha", "Kalutara", "Kandy", "Galle", "Matara", "Jaffna", "Kurunegala"];
  const categories = ["Electronics", "Vehicles", "Property", "Fashion", "Home & Garden", "Services"];

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if(file) {
        setImageFile(file);
        setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let finalImageUrl = "https://via.placeholder.com/150";

      // 1. Upload Image
      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);
        const uploadRes = await axios.post("http://localhost:5000/upload", formData, {
          headers: { 
            "Content-Type": "multipart/form-data",
            "Authorization": `Bearer ${token}`
          }
        });
        finalImageUrl = uploadRes.data.imageUrl;
      }

      // 2. Post Data
      await axios.post("http://localhost:5000/listings", {
        title, description, price, category, location, image_url: finalImageUrl
      }, {
        headers: { "Authorization": `Bearer ${token}` }
      });

      toast.success("Listing published successfully!");
      navigate("/"); 
    } catch (err) { 
        console.error(err);
        toast.error("Failed to post listing.");
        setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "800px" }}>
      
      <div style={{ marginBottom: "32px", borderBottom: "1px solid #E5E7EB", paddingBottom: "24px" }}>
          <h1 style={{ fontSize: "2rem", marginBottom: "8px" }}>Post a new listing</h1>
          <p style={{ color: "#6B7280" }}>Fill in the details below to list your item on NearBuy.</p>
      </div>

      <div style={{ background: "white", border: "1px solid #E5E7EB", borderRadius: "12px", padding: "40px" }}>
          <form onSubmit={handleSubmit}>
            
            {/* SECTION 1: BASIC INFO */}
            <div style={{ marginBottom: "32px" }}>
                <h3 style={{ fontSize: "16px", marginBottom: "20px", color: "#111827" }}>Basic Information</h3>
                
                <div style={{ marginBottom: "20px" }}>
                    <label className="form-label">Ad Title</label>
                    <input type="text" className="form-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Apple MacBook Pro M1 2020" required />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
                    <div>
                        <label className="form-label">Category</label>
                        <select value={category} onChange={e => setCategory(e.target.value)} className="form-input">
                            {categories.map(c => <option key={c}>{c}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="form-label">Location</label>
                        <select value={location} onChange={e => setLocation(e.target.value)} className="form-input">
                            {districts.map(d => <option key={d}>{d}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            <hr style={{ border: 0, borderTop: "1px solid #E5E7EB", margin: "32px 0" }} />

            {/* SECTION 2: PRICE & DETAILS */}
            <div style={{ marginBottom: "32px" }}>
                <h3 style={{ fontSize: "16px", marginBottom: "20px", color: "#111827" }}>Price & Details</h3>
                
                <div style={{ marginBottom: "20px" }}>
                    <label className="form-label">Price (LKR)</label>
                    <div style={{ position: "relative" }}>
                        <span style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#6B7280", fontWeight: "500" }}>Rs.</span>
                        <input type="number" className="form-input" value={price} onChange={e => setPrice(e.target.value)} placeholder="0.00" style={{ paddingLeft: "45px" }} required />
                    </div>
                </div>

                <div>
                    <label className="form-label">Description</label>
                    <textarea className="form-input" value={description} onChange={e => setDescription(e.target.value)} rows="6" placeholder="Describe the condition, features, and reason for selling..." required style={{ resize: "vertical" }}></textarea>
                </div>
            </div>

            <hr style={{ border: 0, borderTop: "1px solid #E5E7EB", margin: "32px 0" }} />

            {/* SECTION 3: MEDIA */}
            <div style={{ marginBottom: "40px" }}>
                <h3 style={{ fontSize: "16px", marginBottom: "20px", color: "#111827" }}>Photos</h3>
                
                <div style={{ border: "2px dashed #E5E7EB", borderRadius: "12px", padding: "40px", textAlign: "center", background: "#F9FAFB", cursor: "pointer" }} onClick={() => document.getElementById('fileInput').click()}>
                    <input id="fileInput" type="file" onChange={handleFileChange} accept="image/*" style={{ display: "none" }} />
                    
                    {preview ? (
                        <div style={{position: "relative", width: "fit-content", margin: "0 auto"}}>
                            <img src={preview} alt="Preview" style={{ maxHeight: "200px", borderRadius: "8px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" }} />
                            <p style={{ marginTop: "10px", fontSize: "13px", color: "#4F46E5", fontWeight: "600" }}>Click to change photo</p>
                        </div>
                    ) : (
                        <div>
                            <div style={{ fontSize: "32px", marginBottom: "10px" }}>📷</div>
                            <p style={{ fontWeight: "600", color: "#374151" }}>Click to upload a photo</p>
                            <p style={{ fontSize: "13px", color: "#6B7280" }}>SVG, PNG, JPG or GIF (max. 5MB)</p>
                        </div>
                    )}
                </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "16px" }}>
                <button type="button" onClick={() => navigate("/")} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading} style={{ minWidth: "140px" }}>
                    {loading ? "Publishing..." : "Publish Listing"}
                </button>
            </div>

          </form>
      </div>
    </div>
  );
};

export default CreateListing;