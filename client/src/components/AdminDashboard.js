import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalUsers: 0, totalListings: 0, totalActivities: 0 });
  const [users, setUsers] = useState([]);
  
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  
  const token = localStorage.getItem("token");
  const authConfig = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => { fetchStats(); fetchUsers(); }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get("http://localhost:5000/admin/stats", authConfig);
      setStats(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchUsers = async () => {
    try {
        const res = await axios.get("http://localhost:5000/admin/users", authConfig);
        setUsers(res.data);
    } catch (err) { console.error(err); }
  };

  const toggleVerify = async (user) => {
      try {
          await axios.put(`http://localhost:5000/admin/users/${user.user_id}/verify`, { status: !user.is_verified }, authConfig);
          toast.success(`User ${!user.is_verified ? "Verified" : "Unverified"}`);
          fetchUsers(); 
      } catch (err) { toast.error("Error updating status"); }
  };

  const handleBan = async (id) => {
      if(window.confirm("Are you sure? This will delete the user and all their listings.")) {
          try {
            await axios.delete(`http://localhost:5000/admin/users/${id}`, authConfig);
            toast.success("User banned and data removed.");
            fetchUsers();
            fetchStats();
          } catch(err) { toast.error("Error banning user"); }
      }
  };

  const generateReport = () => {
      if(!startDate || !endDate) return toast.warning("Please select a date range.");
      window.open(`http://localhost:5000/admin/report?startDate=${startDate}&endDate=${endDate}`, "_blank");
  };

  const renderStars = (rating) => {
      return <span style={{color: "#F59E0B"}}>{"★".repeat(Math.floor(rating || 0))}</span>;
  };

  return (
    <div className="container">
      
      <div className="section-header">
          <div>
            <h1 className="section-title">Platform Overview</h1>
            <p style={{ color: "#6B7280", marginTop: "4px" }}>Monitor platform metrics and manage user accounts.</p>
          </div>
          <button className="btn btn-primary" onClick={fetchStats}>Refresh Data</button>
      </div>
      
      {/* 1. STATS CARDS */}
      <div className="card-grid" style={{ marginBottom: "40px" }}>
        <div className="card" style={{ padding: "24px" }}>
            <div style={{ fontSize: "13px", fontWeight: "600", color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Total Users
            </div>
            <div style={{ fontSize: "36px", fontWeight: "800", color: "#111827", marginTop: "8px" }}>
                {stats.totalUsers}
            </div>
        </div>
        <div className="card" style={{ padding: "24px" }}>
            <div style={{ fontSize: "13px", fontWeight: "600", color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Active Listings
            </div>
            <div style={{ fontSize: "36px", fontWeight: "800", color: "#4F46E5", marginTop: "8px" }}>
                {stats.totalListings}
            </div>
        </div>
        <div className="card" style={{ padding: "24px" }}>
            <div style={{ fontSize: "13px", fontWeight: "600", color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Total Activity
            </div>
            <div style={{ fontSize: "36px", fontWeight: "800", color: "#10B981", marginTop: "8px" }}>
                {stats.totalActivities}
            </div>
        </div>
      </div>

      {/* 2. REPORT GENERATOR */}
      <div className="card" style={{ padding: "24px", marginBottom: "40px", flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "20px" }}>
          <div>
              <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "4px" }}>Export Activity Report</h3>
              <p style={{ fontSize: "14px", color: "#6B7280" }}>Download PDF reports for audits.</p>
          </div>
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <input type="date" onChange={e => setStartDate(e.target.value)} className="form-input" style={{ width: "auto" }} />
            <span style={{ color: "#9CA3AF" }}>to</span>
            <input type="date" onChange={e => setEndDate(e.target.value)} className="form-input" style={{ width: "auto" }} />
            <button onClick={generateReport} className="btn btn-secondary">Download PDF</button>
          </div>
      </div>

      {/* 3. USER MANAGEMENT TABLE */}
      <h3 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "16px", color: "#111827" }}>User Management</h3>
      <div className="table-container">
          <table>
              <thead>
                  <tr>
                      <th>User Details</th>
                      <th>Role</th>
                      <th>Performance</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
              </thead>
              <tbody>
                  {users.map(u => (
                      <tr key={u.user_id}>
                          <td>
                              <div style={{ fontWeight: "600", color: "#111827" }}>{u.username}</div>
                              <div style={{ fontSize: "13px", color: "#6B7280" }}>{u.email}</div>
                          </td>
                          <td>
                              <span style={{ 
                                  background: u.role === 'admin' ? '#FEF3C7' : '#F3F4F6', 
                                  color: u.role === 'admin' ? '#D97706' : '#374151', 
                                  padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "600", textTransform: "uppercase" 
                              }}>
                                  {u.role}
                              </span>
                          </td>
                          <td>
                              <div style={{ fontSize: "13px" }}>
                                  <span style={{ fontWeight: "600" }}>{u.total_listings}</span> Listings
                              </div>
                              <div style={{ fontSize: "13px", color: "#6B7280" }}>
                                  {u.sales_count} Sales {renderStars(u.rating)}
                              </div>
                          </td>
                          <td>
                              {u.is_verified ? (
                                  <span style={{ color: "#059669", fontSize: "13px", fontWeight: "600", display: "flex", alignItems: "center", gap: "4px" }}>
                                      <span>🛡</span> Verified
                                  </span>
                              ) : (
                                  <span style={{ color: "#9CA3AF", fontSize: "13px" }}>Unverified</span>
                              )}
                          </td>
                          <td style={{ textAlign: "right" }}>
                              <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                                  <button onClick={() => toggleVerify(u)} className="btn btn-secondary" style={{ padding: "6px 12px", fontSize: "12px" }}>
                                      {u.is_verified ? "Revoke" : "Verify"}
                                  </button>
                                  {u.role !== 'admin' && (
                                      <button onClick={() => handleBan(u.user_id)} className="btn btn-danger" style={{ padding: "6px 12px", fontSize: "12px" }}>
                                          Ban
                                      </button>
                                  )}
                              </div>
                          </td>
                      </tr>
                  ))}
              </tbody>
          </table>
      </div>
    </div>
  );
};
export default AdminDashboard;