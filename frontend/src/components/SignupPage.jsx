// =========================================================================
// PRODUCTION READY: CAPTIVE PORTAL GUEST REGISTRATION ENGINE
// Location: src/components/SignupPage.jsx
// =========================================================================

import React, { useState, useEffect } from 'react';
import logo from '../assets/logo.svg';

export default function SignupPage({ onSignupSuccess }) {
  // Navigation and flow state controllers
  const [currentStep, setCurrentStep] = useState(1); // 1: Input details, 2: Input OTP
  const [isReturningUser, setIsReturningUser] = useState(false); // Toggle between signup and login mode
  
  // Input fields state hooks
  const [fullname, setFullname] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');

  // Interface status monitors
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Combined network parameters tracking to capture both Huawei and OpenNDS metrics
  const [networkParams, setNetworkParams] = useState({
    wlanuserip: '',
    wlanacip: '',
    wlanacname: '',
    clientip: '',
    gatewaymac: '',
    clientmac: '',
    redir: '',
    authaction: '' 
  });

  // Harvest query data on initial asset render from URL query strings
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    setNetworkParams({
      wlanuserip: urlParams.get('wlanuserip') || '',
      wlanacip: urlParams.get('wlanacip') || '',
      wlanacname: urlParams.get('wlanacname') || '',
      clientip: urlParams.get('clientip') || '',
      gatewaymac: urlParams.get('gatewaymac') || '',
      clientmac: urlParams.get('clientmac') || '',
      redir: urlParams.get('redir') || '',
      authaction: urlParams.get('authaction') || '' 
    });
  }, []);

  // STEP 1: Route request payload to backend gateways
  const handleInitialSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    const endpoint = isReturningUser 
      ? '/api/portal/login-request-otp' 
      : '/api/portal/request-otp';

    const payload = isReturningUser 
      ? { mobile, ...networkParams } 
      : { fullname, mobile, email, ...networkParams };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        let serverMessage = `Server error: ${response.status}`;
        try {
          const errorJson = JSON.parse(errorText);
          serverMessage = errorJson.message || serverMessage;
        } catch (e) {}
        throw new Error(serverMessage);
      }

      const data = await response.json();
      setCurrentStep(2);
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: Authenticate user authorization tokens
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const response = await fetch('/api/portal/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          mobile, 
          otp, 
          ...networkParams 
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        let serverMessage = `Verification failed: ${response.status}`;
        try {
          const errorJson = JSON.parse(errorText);
          serverMessage = errorJson.message || serverMessage;
        } catch (e) {}
        throw new Error(serverMessage);
      }

      // 🌟 SUCCESS TRIGGER: Router hands off orchestration to Video Splash
      if (response.ok) {
        onSignupSuccess(mobile);
      }
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    /* 🌟 کلاسک گراڈیئنٹ بیک گراؤنڈ (Tailwind کے بغیر 100٪ لوکل محفوظ) */
    <div style={styles.outerContainer}>
      <div style={styles.cardContainer}>
        
        {/* Brand Logo Header */}
        <div style={styles.headerContainer}>
          <img src={logo} alt="Madeeda Hospitals Logo" style={styles.logo} />
          <div>
            <h1 style={styles.title}>Madeeda Hospitals</h1>
            <p style={styles.subtitle}>
              {isReturningUser ? 'Returning Guest Wi-Fi Login' : 'Guest Wi-Fi Registration Portal'}
            </p>
            <span style={styles.nocText}>NOC INFRASTRUCTURE</span>
          </div>
        </div>

        {/* System Error Notifications */}
        {errorMessage && (
          <div style={styles.errorBanner}>
            {errorMessage}
          </div>
        )}

        {/* Phase Layout Router Switches */}
        {currentStep === 1 ? (
          <form onSubmit={handleInitialSubmit} style={styles.form}>
            
            {!isReturningUser && (
              <div style={styles.inputGroup}>
                <label style={styles.label}>Full Name</label>
                <input 
                  type="text" placeholder="John Doe" required={!isReturningUser}
                  value={fullname} onChange={(e) => setFullname(e.target.value)} disabled={loading}
                  style={styles.input} 
                />
              </div>
            )}

            <div style={styles.inputGroup}>
              <label style={styles.label}>Mobile Number</label>
              <input 
                type="tel" placeholder="0501234567" required
                value={mobile} onChange={(e) => setMobile(e.target.value)} disabled={loading}
                style={styles.input} 
              />
            </div>

            {!isReturningUser && (
              <div style={styles.inputGroup}>
                <label style={styles.label}>Email Address</label>
                <input 
                  type="email" placeholder="john@example.com" required={!isReturningUser}
                  value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading}
                  style={styles.input} 
                />
              </div>
            )}

            <button type="submit" disabled={loading} style={styles.button}>
              {loading ? 'Processing...' : 'Get OTP Code'}
            </button>

            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <button
                type="button"
                onClick={() => { setIsReturningUser(!isReturningUser); setErrorMessage(''); }}
                style={styles.switchLink}
              >
                {isReturningUser ? "New user? Create an account" : "Already registered? Login here"}
              </button>
            </div>
          </form>
        ) : (
          /* Step 2: Input OTP Verification */
          <form onSubmit={handleVerifyOtp} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.labelCenter}>OTP Code</label>
              <input 
                type="text" placeholder="1234" maxLength="4" required
                value={otp} onChange={(e) => setOtp(e.target.value)} disabled={loading}
                style={styles.otpInput} 
              />
            </div>

            <button type="submit" disabled={loading} style={styles.button}>
              {loading ? 'Opening Internet Session...' : 'Verify & Connect'}
            </button>
          </form>
        )}

        <p style={styles.footerText}>© 2026 Madeeda Hospitals IT Infrastructure. All Rights Reserved.</p>
      </div>
    </div>
  );
}

// 🛠️ فکسڈ اِن لائن آرکیٹیکچر (Tailwind CDN کی محتاجی ختم)
const styles = {
  outerContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(to left, #0f172a, #1e1b4b)', 
    padding: '16px',
    boxSizing: 'border-box',
    width: '100vw'
  },
  cardContainer: {
    width: '100%',
    maxWidth: '440px', 
    borderRadius: '16px', 
    padding: '32px', 
    backgroundColor: 'rgba(255, 255, 255, 0.05)', 
    backdropFilter: 'blur(24px)', 
    border: '1px solid rgba(255, 255, 255, 0.1)', 
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', 
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    textAlign: 'center'
  },
  headerContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '24px' 
  },
  logo: {
    height: '64px', 
    objectFit: 'contain',
    marginBottom: '12px'
  },
  title: {
    fontSize: '24px', 
    fontWeight: '800', 
    letterSpacing: '-0.025em', 
    background: 'linear-gradient(to right, #60a5fa, #818cf8)', 
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    margin: 0,
    fontFamily: 'sans-serif'
  },
  subtitle: {
    fontSize: '14px', 
    color: '#94a3b8', 
    marginTop: '4px',
    marginBottom: 0,
    fontFamily: 'sans-serif'
  },
  nocText: {
    display: 'block',
    marginTop: '8px',
    fontSize: '11px', 
    color: '#38bdf8', 
    fontWeight: '800', 
    letterSpacing: '0.15em', 
    textTransform: 'uppercase'
  },
  errorBanner: {
    fontSize: '14px', 
    padding: '12px', 
    borderRadius: '8px', 
    backgroundColor: 'rgba(239, 68, 68, 0.2)', 
    border: '1px solid rgba(239, 68, 68, 0.3)', 
    color: '#fca5a5', 
    textAlign: 'left',
    marginBottom: '16px',
    fontFamily: 'sans-serif'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    textAlign: 'left' 
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    marginBottom: '16px', 
    width: '100%'
  },
  label: {
    fontSize: '12px', 
    fontWeight: '600', 
    color: '#94a3b8', 
    textTransform: 'uppercase',
    letterSpacing: '0.05em', 
    marginBottom: '4px',
    fontFamily: 'sans-serif'
  },
  labelCenter: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '4px',
    fontFamily: 'sans-serif',
    textAlign: 'center'
  },
  input: {
    width: '100%',
    backgroundColor: 'rgba(15, 23, 42, 0.5)', 
    border: '1px solid #334155', 
    borderRadius: '12px', 
    padding: '10px 16px', 
    fontSize: '15px',
    color: '#ffffff', 
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'all 0.2s'
  },
  otpInput: {
    width: '100%',
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    border: '1px solid #334155',
    borderRadius: '12px',
    padding: '10px 16px',
    fontSize: '20px', 
    color: '#ffffff',
    fontWeight: 'bold', 
    textAlign: 'center', 
    letterSpacing: '0.15em', 
    outline: 'none',
    boxSizing: 'border-box'
  },
  button: {
    width: '100%',
    marginTop: '8px', 
    background: 'linear-gradient(to right, #3b82f6, #4f46e5)', 
    color: '#ffffff',
    fontWeight: '700', 
    padding: '12px', 
    borderRadius: '12px', 
    fontSize: '16px',
    border: 'none',
    cursor: 'pointer',
    boxShadow: '0 10px 15px -3px rgba(79, 70, 229, 0.2)', 
    transition: 'all 0.2s'
  },
  switchLink: {
    backgroundColor: 'transparent',
    color: '#818cf8', 
    border: 'none',
    fontSize: '12px', 
    textDecoration: 'underline',
    cursor: 'pointer',
    fontFamily: 'sans-serif'
  },
  footerText: {
    fontSize: '12px', 
    color: '#64748b', 
    textAlign: 'center',
    marginTop: '24px',
    marginBottom: 0,
    fontFamily: 'sans-serif'
  }
};