import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const EditListing = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Electronics");
  const [location, setLocation] = useState("Colombo");
  const [currentImage, setCurrentImage] = useState(""); 
  const [newImageFile, setNewImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");
  const districts = ["Colombo", "Gampaha", "Kalutara", "Kandy", "Galle", "Matara", "Jaffna", "Kurunegala"];
  const categories = ["Electronics", "Vehicles", "Property", "Fashion", "Home & Garden", "Services"];

  // 1. Load Existing Data
  useEffect(() => {
    const fetchAd = async () => {
        try {
            const res = await axios.get(`http://localhost:5000/listings/${id}`);
            setTitle(res.data.title);
            setDescription(res.data.description);
            setPrice(res.data.price);
            setCategory(res.data.category);
            setLocation(res.data.location);
            setCurrentImage(res.data.image_url);
        } catch (err) {
            console.error("Error loading ad", err);
            toast.error("Could not load listing details.");
        }
    };
    fetchAd();
  }, [id]);

  // Handle New Image Selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
        setNewImageFile(file);
        setPreview(URL.createObjectURL(file));
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!token) { 
        toast.error("Please login first!"); 
        return; 
    }
    setLoading(true);

    try {
      let finalImageUrl = currentImage; // Default to old image

      // 1. Upload NEW Image (Only if user selected one)
      if (newImageFile) {
        const formData = new FormData();
        formData.append("image", newImageFile);
        const uploadRes = await axios.post("http://localhost:5000/upload", formData, {
          headers: { 
            "Content-Type": "multipart/form-data",
            "Authorization": `Bearer ${token}`
          }
        });
        finalImageUrl = uploadRes.data.imageUrl;
      }

      // 2. Send Update Request
      await axios.put(`http://localhost:5000/listings/${id}`, {
        title, description, price, category, location, image_url: finalImageUrl
      }, {
        headers: { "Authorization": `Bearer ${token}` }
      });

      toast.success("Listing updated successfully!");
      navigate("/my-ads"); 

    } catch (err) { 
        console.error(err); 
        toast.error("Error updating item.");
        setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "800px" }}>
      
      <div style={{ marginBottom: "32px", borderBottom: "1px solid #E5E7EB", paddingBottom: "24px" }}>
          <h1 style={{ fontSize: "2rem", marginBottom: "8px" }}>Edit Listing</h1>
          <p style={{ color: "#6B7280" }}>Update the details of your active listing.</p>
      </div>
      
      <div style={{ background: "white", border: "1px solid #E5E7EB", borderRadius: "12px", padding: "40px" }}>
        <form onSubmit={handleUpdate}>
            
            {/* SECTION 1: DETAILS */}
            <div style={{ marginBottom: "32px" }}>
                <h3 style={{ fontSize: "16px", marginBottom: "20px", color: "#111827" }}>Item Details</h3>
                
                <div style={{ marginBottom: "20px" }}>
                    <label className="form-label">Ad Title</label>
                    <input type="text" className="form-input" value={title} onChange={e => setTitle(e.target.value)} required />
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

            <div style={{ marginBottom: "20px" }}>
                <label className="form-label">Price (LKR)</label>
                <input type="number" className="form-input" value={price} onChange={e => setPrice(e.target.value)} required />
            </div>

            {/* SECTION 2: PHOTOS */}
            <div style={{ marginBottom: "32px", paddingTop: "32px", borderTop: "1px solid #E5E7EB" }}>
                <label className="form-label" style={{ marginBottom: "16px" }}>Update Photo</label>
                
                <div style={{ display: "flex", gap: "32px", alignItems: "flex-start" }}>
                    
                    {/* Current Image */}
                    <div>
                        <p style={{ fontSize: "12px", color: "#6B7280", marginBottom: "8px" }}>Current Photo</p>
                        <img 
                            src={currentImage} 
                            alt="Current" 
                            style={{ width: "120px", height: "120px", objectFit: "cover", borderRadius: "8px", border: "1px solid #E5E7EB" }} 
                        />
                    </div>

                    {/* Arrow */}
                    <div style={{ alignSelf: "center", color: "#9CA3AF", fontSize: "20px" }}>→</div>
                    
                    {/* New Upload */}
                    <div style={{ flex: 1 }}>
                        <p style={{ fontSize: "12px", color: "#6B7280", marginBottom: "8px" }}>New Photo (Optional)</p>
                        <div 
                            style={{ 
                                border: "2px dashed #E5E7EB", borderRadius: "8px", padding: "20px", 
                                textAlign: "center", background: "#F9FAFB", cursor: "pointer", height: "120px",
                                display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center"
                            }} 
                            onClick={() => document.getElementById('editFileInput').click()}
                        >
                            <input id="editFileInput" type="file" onChange={handleFileChange} accept="image/*" style={{ display: "none" }} />
                            
                            {preview ? (
                                <img src={preview} alt="New" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "4px" }} />
                            ) : (
                                <>
                                    <span style={{ fontSize: "20px", marginBottom: "4px" }}>📷</span>
                                    <span style={{ fontSize: "13px", color: "#4F46E5", fontWeight: "600" }}>Click to upload</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* SECTION 3: DESCRIPTION */}
            <div style={{ marginBottom: "32px" }}>
                <label className="form-label">Description</label>
                <textarea className="form-input" value={description} onChange={e => setDescription(e.target.value)} required rows="6" style={{ resize: "vertical" }}></textarea>
            </div>

            {/* ACTION BUTTONS */}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "16px" }}>
                <button type="button" onClick={() => navigate("/my-ads")} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading} style={{ minWidth: "140px" }}>
                    {loading ? "Updating..." : "Save Changes"}
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default EditListing;