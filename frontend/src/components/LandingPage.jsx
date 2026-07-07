import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import logo from '../assets/logo.svg';
import backgroundImage from '../assets/mdeeda-hospital.png'; 

export default function LandingPage() {
  const [searchParams] = useSearchParams();
  const [videoEnded, setVideoEnded] = useState(false);
  const [countdown, setCountdown] = useState(15);
  const [mobileNumber, setMobileNumber] = useState('');
  const videoRef = useRef(null);

  // Timer logic to force 15-second compliance
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setVideoEnded(true);
    }
  }, [countdown]);

  useEffect(() => {
    const mobile = searchParams.get('mobile');
    if (mobile) setMobileNumber(mobile);
  }, [searchParams]);

  const handleAccessInternet = async () => {
    const authAction = searchParams.get('authaction');
    const redirUrl = searchParams.get('redir') || 'http://www.google.com';

    try {
      const response = await fetch('/api/portal/activate-internet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: mobileNumber })
      });
      const data = await response.json();
      window.location.href = data.redirectUrl || authAction || redirUrl;
    } catch (err) {
      window.location.href = authAction || redirUrl;
    }
  };

  return (
    <div style={styles.outerContainer}>
      <div style={styles.cardContainer}>
        {/* Header: Only Logo and Title kept as requested */}
        <header style={styles.header}>
          <img src={logo} alt="Madeeda Hospital Logo" style={styles.logo} />
          <h1 style={styles.title}>Welcome to Madeeda Hospital</h1>
        </header>

        {/* Larger Video Screen Area */}
        <div style={styles.videoContainer}>
          <video 
            ref={videoRef}
            src="/assets/madeeda-promo.mp4" 
            autoPlay 
            muted 
            playsInline
            onEnded={() => setVideoEnded(true)} 
            style={styles.video}
          />
          {!videoEnded && (
            <div style={styles.timerOverlay}>Please wait... {countdown}s</div>
          )}
        </div>

        <footer style={styles.footer}>
          <button 
            onClick={handleAccessInternet} 
            disabled={!videoEnded} 
            style={{...styles.button, ...(videoEnded ? styles.buttonActive : styles.buttonDisabled)}}
          >
            {videoEnded ? "Access Free Internet" : `Connecting... ${countdown}s`}
          </button>
        </footer>
      </div>
    </div>
  );
}

// Crystal Navy Blue Theme Styles
const styles = {
  outerContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#0b172a', // Crystal Navy Blue Background
    padding: '10px'
  },
  cardContainer: {
    width: '100%',
    maxWidth: '650px',
    backgroundColor: 'rgba(12, 35, 64, 0.8)',
    padding: '30px',
    borderRadius: '20px',
    textAlign: 'center'
  },
  header: { marginBottom: '20px' },
  logo: { height: '50px', marginBottom: '15px' },
  title: { fontSize: '26px', color: '#ffffff', fontWeight: '700', margin: '0' }, // Bold and clean title
  videoContainer: { 
    width: '100%', 
    borderRadius: '15px', 
    overflow: 'hidden', 
    margin: '25px 0', 
    border: '2px solid #3b82f6' 
  },
  video: { width: '100%', display: 'block' },
  timerOverlay: { position: 'absolute', bottom: '20px', right: '20px', color: '#fff', background: 'rgba(0,0,0,0.6)', padding: '5px 10px', borderRadius: '5px' },
  button: { width: '100%', padding: '16px', fontSize: '18px', borderRadius: '10px', border: 'none', cursor: 'pointer' },
  buttonActive: { backgroundColor: '#3b82f6', color: '#fff' },
  buttonDisabled: { backgroundColor: '#475569', color: '#cbd5e1' }
};