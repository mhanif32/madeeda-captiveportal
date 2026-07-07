// =========================================================================
// PRODUCTION READY: REACT ROUTER ORCHESTRATION FOR MADEEDA PORTAL
// Location: src/App.jsx
// =========================================================================

import React, { useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import SignupPage from './components/SignupPage';
import AdminDashboard from './components/AdminDashboard'; 

function App() {
  const navigate = useNavigate(); 

  // DOM CSS Reset Layer to completely bypass default Vite/CRA container constraints
  useEffect(() => {
    document.documentElement.style.margin = "0";
    document.documentElement.style.padding = "0";
    document.documentElement.style.width = "100%";
    document.documentElement.style.height = "100%";
    
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.width = "100%";
    document.body.style.height = "100%";
    document.body.style.maxWidth = "none";
    document.body.style.backgroundColor = "#0f172a"; 

    const rootDiv = document.getElementById('root');
    if (rootDiv) {
      rootDiv.style.width = "100vw";
      rootDiv.style.maxWidth = "none";
      rootDiv.style.margin = "0";
      rootDiv.style.padding = "0";
      rootDiv.style.border = "none"; 
      rootDiv.style.display = "block"; 
    }
  }, []);

  // Triggered when OTP validation is successful on SignupPage
  // Redirects client to the video/ad compliance page with query parameters preserved
  const handleAuthSuccess = (mobileNumber) => {
    // Passing the verified mobile number to the landing page via URL parameters safely
    navigate(`/video?mobile=${mobileNumber}${window.location.search.replace(/^\?/, '&')}`); 
  };

  return (
    <div className="min-h-screen w-full bg-[#0f172a] m-0 p-0 overflow-x-hidden">
      <Routes>
        {/* 🌟 ROUTE 1: Default entrypoint. If a user hits base ip or /signup, show registration first */}
        <Route path="/" element={<SignupPage onSignupSuccess={handleAuthSuccess} />} />
        <Route path="/signup" element={<SignupPage onSignupSuccess={handleAuthSuccess} />} />
        
        {/* 🌟 ROUTE 2: Explicit compliance landing page (15s video player) invoked POST-OTP validation */}
        <Route path="/video" element={<LandingPage />} />
        
        {/* ROUTE 3: Secure NOC network orchestration engine */}
        <Route path="/admin" element={<AdminDashboard />} />

        {/* 🌟 ROUTE 4: Catch-all fallback routing to block blank screens on unknown paths */}
        <Route path="*" element={<SignupPage onSignupSuccess={handleAuthSuccess} />} />
      </Routes>
    </div>
  );
}

export default App;