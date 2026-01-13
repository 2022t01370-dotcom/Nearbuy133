import React from "react";
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Components
import Login from "./components/Login";
import Register from "./components/Register";
import CreateListing from "./components/CreateListing";
import Home from "./components/Home";
import ListingDetails from "./components/ListingDetails";
import MyAds from "./components/MyAds";
import AdminDashboard from "./components/AdminDashboard";
import Profile from "./components/Profile";
import EditListing from "./components/EditListing";
import Chat from "./components/Chat";

const Layout = () => {
  const navigate = useNavigate();
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  const userRole = localStorage.getItem("role"); 
  const isAdmin = userRole === "admin";
  const username = localStorage.getItem("username");

  const handleLogout = () => {
    localStorage.clear();
    window.location = "/login";
  };

  const handleGuestPostAd = () => {
    toast.info("Please log in to start selling on NearBuy.");
    navigate("/login");
  };

  return (
    <div className="app-container">
      
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={true} theme="colored" />

      {/* NEARBUY NAVBAR */}
      <nav className="navbar">
        <div className="navbar-container">
          
          {/* Logo */}
          <Link to="/" className="logo">
           Near<span>Buy</span>
          </Link>
          
          {/* Navigation */}
          <div className="nav-links">
            <Link to="/" className="nav-link">Marketplace</Link>
            
            {isLoggedIn ? (
              <>
                {isAdmin && (
                  <Link to="/admin" className="nav-link" style={{color: "#F59E0B", fontWeight:"bold"}}>
                    Admin Panel
                  </Link>
                )}
                
                <Link to="/my-ads" className="nav-link">My Ads</Link>
                <Link to="/inbox" className="nav-link">Inbox</Link>
                
                {/* User Dropdown */}
                <Link to="/profile" className="nav-user">
                  <div className="user-avatar">
                      {username ? username.charAt(0).toUpperCase() : "U"}
                  </div>
                  <span style={{fontSize: "14px", fontWeight: "500", color: "#374151"}}>
                    {username?.split(" ")[0]}
                  </span>
                </Link>

                <button onClick={handleLogout} className="btn btn-secondary" style={{padding: "8px 16px"}}>
                  Log Out
                </button>

                <Link to="/create-listing" className="btn btn-primary">
                  Sell Item
                </Link>
              </>
            ) : (
              <>
                 <Link to="/login" className="nav-link">
                   Log In
                 </Link>
                 
                 <Link to="/register" className="btn btn-secondary">
                   Sign Up
                 </Link>
                 
                 <button onClick={handleGuestPostAd} className="btn btn-primary">
                   Sell Item
                 </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* PAGE CONTENT */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/create-listing" element={<CreateListing />} />
        <Route path="/items/:id" element={<ListingDetails />} />
        <Route path="/inbox" element={<Chat />} />
        <Route path="/my-ads" element={<MyAds />} />
        <Route path="/edit-listing/:id" element={<EditListing />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={isAdmin ? <AdminDashboard /> : <div>Access Denied</div>} />
      </Routes>

    </div>
  );
};

function App() {
  return (
    <Router>
      <Layout />
    </Router>
  );
}

export default App;