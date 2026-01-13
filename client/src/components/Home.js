import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const Home = () => {
  const [listings, setListings] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedLocation, setSelectedLocation] = useState("All of Sri Lanka");

  const categories = ["All Categories", "Electronics", "Vehicles", "Property", "Fashion", "Home & Garden", "Services"];
  const districts = ["All of Sri Lanka", "Colombo", "Gampaha", "Kalutara", "Kandy", "Galle", "Matara", "Jaffna", "Kurunegala"];

  useEffect(() => {
    fetchListings();
  }, [selectedCategory, selectedLocation]); 

  const fetchListings = async () => {
    try {
      let url = `http://localhost:5000/listings?`;
      if (searchTerm) url += `search=${searchTerm}&`;
      if (selectedCategory) url += `category=${selectedCategory}&`;
      if (selectedLocation) url += `location=${selectedLocation}&`;
      const response = await axios.get(url);
      setListings(response.data);
    } catch (err) { console.error("Error:", err); }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchListings();
  };

  return (
    <div>
      
      {/* 1. PROFESSIONAL HERO SECTION */}
      <div className="hero">
        <div className="hero-content">
            <h1>Buy & Sell on NearBuy</h1>
            <p>The trusted marketplace for premium goods and local deals.</p>
            
            <form className="search-box" onSubmit={handleSearch}>
                <input 
                    type="text" 
                    className="search-input"
                    placeholder="Search for electronics, vehicles, property..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button type="submit" className="search-btn">Search</button>
            </form>
        </div>
      </div>

      <div className="container">
        
        {/* 2. MAIN LAYOUT (Sidebar + Grid) */}
        <div style={{ display: "flex", gap: "40px", alignItems: "flex-start" }}>
            
            {/* LEFT SIDEBAR (Clean List Style) */}
            <aside style={{ width: "240px", flexShrink: 0, position: "sticky", top: "100px" }}>
                
                {/* Location Filter */}
                <div style={{ marginBottom: "32px" }}>
                    <h3 style={{ fontSize: "12px", textTransform: "uppercase", color: "#6B7280", marginBottom: "16px", letterSpacing: "0.05em" }}>
                        Locations
                    </h3>
                    <ul style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        {districts.map(loc => (
                            <li key={loc} 
                                onClick={() => setSelectedLocation(loc)}
                                style={{ 
                                    cursor: "pointer", 
                                    fontSize: "14px", 
                                    fontWeight: selectedLocation === loc ? "600" : "400",
                                    color: selectedLocation === loc ? "#4F46E5" : "#374151",
                                    padding: "6px 0",
                                    borderLeft: selectedLocation === loc ? "3px solid #4F46E5" : "3px solid transparent",
                                    paddingLeft: "12px",
                                    transition: "all 0.2s"
                                }}>
                                {loc}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Category Filter */}
                <div>
                    <h3 style={{ fontSize: "12px", textTransform: "uppercase", color: "#6B7280", marginBottom: "16px", letterSpacing: "0.05em" }}>
                        Categories
                    </h3>
                    <ul style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        {categories.map(cat => (
                            <li key={cat} 
                                onClick={() => setSelectedCategory(cat)}
                                style={{ 
                                    cursor: "pointer", 
                                    fontSize: "14px", 
                                    fontWeight: selectedCategory === cat ? "600" : "400",
                                    color: selectedCategory === cat ? "#4F46E5" : "#374151",
                                    padding: "6px 0",
                                    borderLeft: selectedCategory === cat ? "3px solid #4F46E5" : "3px solid transparent",
                                    paddingLeft: "12px",
                                    transition: "all 0.2s"
                                }}>
                                {cat}
                            </li>
                        ))}
                    </ul>
                </div>
            </aside>

            {/* RIGHT CONTENT (Listing Grid) */}
            <main style={{ flex: 1 }}>
                
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "24px", paddingBottom: "16px", borderBottom: "1px solid #E5E7EB" }}>
                    <h2 style={{ fontSize: "1.25rem", color: "#111827" }}>Latest Listings</h2>
                    <span style={{ fontSize: "13px", color: "#6B7280" }}>{listings.length} results</span>
                </div>

                {listings.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "80px 0", color: "#9CA3AF" }}>
                        <div style={{ fontSize: "40px", marginBottom: "10px" }}>🔍</div>
                        <h3 style={{ fontSize: "18px", color: "#374151", marginBottom: "8px" }}>No items found</h3>
                        <p>Try adjusting your search or filters.</p>
                    </div>
                ) : (
                    <div className="card-grid">
                        {listings.map((item) => (
                            <Link to={`/items/${item.listing_id}`} key={item.listing_id} className="card">
                                
                                {/* Image Container */}
                                <div className="card-img-wrap">
                                    <img 
                                      src={item.image_url || "https://via.placeholder.com/300x200?text=No+Image"} 
                                      alt={item.title} 
                                      className="card-img"
                                    />
                                    {/* Category Badge */}
                                    <span style={{
                                        position: "absolute", bottom: "10px", left: "10px", 
                                        background: "rgba(255,255,255,0.9)", color: "#111827", 
                                        fontSize: "11px", fontWeight: "600", padding: "4px 8px", borderRadius: "4px"
                                    }}>
                                        {item.category}
                                    </span>
                                </div>
                                
                                {/* Content Container */}
                                <div className="card-body">
                                    <div className="card-price">
                                        Rs. {Number(item.price).toLocaleString()}
                                    </div>
                                    <h3 className="card-title">{item.title}</h3>
                                    
                                    <div className="card-meta">
                                        <span>{item.location}</span>
                                        <span>{new Date(item.created_at).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </main>
        </div>
      </div>
    </div>
  );
};

export default Home;