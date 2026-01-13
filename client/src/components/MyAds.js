import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

const MyAds = () => {
  const [ads, setAds] = useState([]);
  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchMyAds();
  }, []);

  const fetchMyAds = async () => {
    if (!userId) return;
    try {
      const response = await axios.get(`http://localhost:5000/users/${userId}/listings`);
      setAds(response.data);
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (listingId) => {
    if (window.confirm("Are you sure you want to delete this listing?")) {
        try {
            await axios.delete(`http://localhost:5000/listings/${listingId}`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            toast.success("Listing deleted successfully");
            fetchMyAds();
        } catch (err) { toast.error("Error deleting listing"); }
    }
  };

  return (
    <div className="container">
      
      <div className="section-header">
          <div>
            <h1 className="section-title">My Listings</h1>
            <p style={{ color: "#6B7280", marginTop: "4px" }}>Manage your active items for sale.</p>
          </div>
          <Link to="/create-listing" className="btn btn-primary">
            + Create New Listing
          </Link>
      </div>
      
      {ads.length === 0 ? (
          <div style={{ textAlign: "center", padding: "100px 0", background: "white", borderRadius: "12px", border: "1px dashed #E5E7EB" }}>
              <div style={{ fontSize: "40px", marginBottom: "16px" }}>📦</div>
              <h3 style={{ fontSize: "18px", color: "#111827", marginBottom: "8px" }}>No active listings</h3>
              <p style={{ color: "#6B7280", marginBottom: "24px" }}>You haven't listed anything for sale yet.</p>
              <Link to="/create-listing" className="btn btn-secondary">Start Selling</Link>
          </div>
      ) : (
          <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Price</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {ads.map((ad) => (
                    <tr key={ad.listing_id}>
                      <td>
                          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                              <img 
                                src={ad.image_url || "https://via.placeholder.com/150"} 
                                alt="icon" 
                                style={{ width: "48px", height: "48px", objectFit: "cover", borderRadius: "6px", border: "1px solid #E5E7EB" }} 
                              />
                              <div>
                                  <div style={{ fontWeight: "600", color: "#111827" }}>{ad.title}</div>
                                  <div style={{ fontSize: "12px", color: "#6B7280" }}>Added on {new Date(ad.created_at).toLocaleDateString()}</div>
                              </div>
                          </div>
                      </td>
                      <td style={{ fontWeight: "500" }}>Rs. {Number(ad.price).toLocaleString()}</td>
                      <td>
                          <span style={{ background: "#F3F4F6", padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "600", color: "#374151" }}>
                              {ad.category}
                          </span>
                      </td>
                      <td>
                          <span style={{ color: "#10B981", fontSize: "13px", fontWeight: "600", display: "flex", alignItems: "center", gap: "4px" }}>
                              ● Active
                          </span>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                            <Link to={`/edit-listing/${ad.listing_id}`} className="btn btn-secondary" style={{ padding: "6px 12px", fontSize: "13px" }}>
                                Edit
                            </Link>
                            <button 
                                onClick={() => handleDelete(ad.listing_id)} 
                                className="btn btn-danger"
                                style={{ padding: "6px 12px", fontSize: "13px" }}
                            >
                                Delete
                            </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
          </div>
      )}
    </div>
  );
};

export default MyAds;