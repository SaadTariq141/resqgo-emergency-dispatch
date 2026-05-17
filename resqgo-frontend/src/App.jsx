import { useState } from 'react';
import axios from 'axios';

function App() {
  const [userLat, setUserLat] = useState('');
  const [userLon, setUserLon] = useState('');
  const [transportMode, setTransportMode] = useState('ambulance');
  const [result, setResult] = useState(null);
  const [eta, setEta] = useState(null);
  const [loadingMsg, setLoadingMsg] = useState('');
  const [locationMode, setLocationMode] = useState('auto');
  const [isProcessing, setIsProcessing] = useState(false);

  const getLocation = () => {
    setLoadingMsg("Acquiring GPS Signal...");
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLat(position.coords.latitude);
          setUserLon(position.coords.longitude);
          setLoadingMsg("📍 Location locked. Ready for dispatch.");
        },
        (error) => {
          console.error(error);
          setLoadingMsg("⚠️ GPS Error. Please enter coordinates manually.");
        }
      );
    } else {
      setLoadingMsg("⚠️ Geolocation not supported by this device.");
    }
  };

const handleSOS = async () => {
    if (!userLat || !userLon) {
      alert("Please provide your location first!");
      return;
    }

    setLoadingMsg("AI Agent scanning for the best hospital...");
    setResult(null);

    // ==========================================
    // 🌐 DYNAMIC ROUTING CONFIGURATION
    // Set this to true when testing on your Android phone via ngrok.
    // Set this to false to run it locally instantly on any PC.
    const IsMobileTestingMode = false; 
    
    const baseUrl = IsMobileTestingMode 
      ? 'https://canon-engine-storewide.ngrok-free.dev' 
      : 'http://127.0.0.1:5000';
    // ==========================================

    try {
      // 1. Run AI rule-based ranking agent on backend
      const response = await axios.post(`${baseUrl}/find-best-hospital`, {
        lat: parseFloat(userLat),
        lon: parseFloat(userLon)
      });
      
      const hospitalData = response.data;
      setResult(hospitalData);

      // 2. Feed parameters into the Linear Regression model
      const etaResponse = await axios.post(`${baseUrl}/predict-time`, {
        distance: hospitalData.distance_km,
        traffic_level: 4, 
        time_of_day: 14,
        transport_mode: transportMode 
      });
      
      setEta(etaResponse.data.estimated_time_minutes);
      setLoadingMsg("✨ Optimal vector established. Booting navigation...");

      const googleMapsMode = transportMode === 'bike' ? 'bicycling' : 'driving';
      const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLon}&destination=${hospitalData.lat},${hospitalData.lon}&travelmode=${googleMapsMode}`;
      
      setTimeout(() => {
        window.open(mapsUrl, '_blank');
        setIsProcessing(false);
        setLoadingMsg('');
      }, 2000);

    } catch (error) {
      console.error(error);
      setIsProcessing(false);
      setLoadingMsg("❌ Grid offline: No facilities found or connection failed.");
    }
  };

  return (
    <div style={{ 
      minHeight: '100%', 
      width: '100%', /* Forces full width */
      backgroundColor: '#0B0F19', 
      backgroundImage: 'radial-gradient(circle at 50% 0%, #1e293b 0%, #0B0F19 70%)',
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      padding: '20px', 
      boxSizing: 'border-box', /* Ensures padding doesn't cause overflow */
      fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      color: '#F3F4F6'
    }}>
      {/* Injecting CSS for global reset, dark mode styling, and animations */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        
        /* GLOBAL RESET TO REMOVE WHITE BORDERS */
        html, body {
          margin: 0;
          padding: 0;
          width: 100%;
          height: 100%;
          background-color: #0B0F19;
          overflow-x: hidden;
        }
        * {
          box-sizing: border-box;
        }
        
        @keyframes breathe {
          0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
          50% { box-shadow: 0 0 30px 5px rgba(239, 68, 68, 0.2); }
          100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
        }
        @keyframes slideUpFade {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .dark-input::placeholder {
          color: #4B5563;
        }
        .dark-input:focus {
          outline: none;
          border-color: #3B82F6 !important;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
        }
        .mode-card:hover {
          background-color: rgba(255,255,255,0.03);
        }
      `}</style>

      <div style={{ 
        backgroundColor: '#151C2C', 
        width: '100%', 
        maxWidth: '480px', 
        borderRadius: '24px', 
        border: '1px solid #232D42',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', 
        backdropFilter: 'blur(10px)',
        overflow: 'hidden' 
      }}>
        
        {/* Header - Gradient Text */}
        <div style={{ padding: '40px 30px 20px', textAlign: 'center' }}>
          <div style={{ display: 'inline-block', padding: '10px 20px', borderRadius: '100px', backgroundColor: 'rgba(59, 130, 246, 0.1)', marginBottom: '15px' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: '#60A5FA', letterSpacing: '1px', textTransform: 'uppercase' }}>AI Dispatch System</span>
          </div>
          <h1 style={{ 
            margin: 0, 
            fontSize: '32px', 
            fontWeight: '800', 
            letterSpacing: '-1px',
            background: 'linear-gradient(to right, #FFFFFF, #9CA3AF)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            ResQGo Core
          </h1>
        </div>

        <div style={{ padding: '0 30px 30px' }}>
          
          {/* Transport Mode Selection */}
          <div style={{ marginBottom: '25px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#9CA3AF', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Select Vehicle Class
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
              {[
                { id: 'ambulance', icon: '🚑', label: 'Ambulance' },
                { id: 'car', icon: '🚗', label: 'Car' },
                { id: 'bike', icon: '🏍️', label: 'Bike/Motorcycle' }
              ].map(mode => (
                <div 
                  key={mode.id}
                  className="mode-card"
                  onClick={() => setTransportMode(mode.id)}
                  style={{
                    padding: '16px 8px',
                    textAlign: 'center',
                    borderRadius: '16px',
                    border: `1px solid ${transportMode === mode.id ? '#3B82F6' : '#232D42'}`,
                    backgroundColor: transportMode === mode.id ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ fontSize: '24px', marginBottom: '8px', filter: transportMode !== mode.id ? 'grayscale(100%) opacity(50%)' : 'none' }}>{mode.icon}</div>
                  <div style={{ fontSize: '13px', fontWeight: '600', color: transportMode === mode.id ? '#60A5FA' : '#6B7280' }}>{mode.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Location Selection */}
          <div style={{ marginBottom: '30px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#9CA3AF', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Location Coordinates
            </label>
            
            {/* Segmented Control */}
            <div style={{ display: 'flex', backgroundColor: '#0B0F19', borderRadius: '12px', padding: '4px', border: '1px solid #232D42', marginBottom: '15px' }}>
              <button 
                onClick={() => setLocationMode('auto')} 
                style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', backgroundColor: locationMode === 'auto' ? '#1F2937' : 'transparent', color: locationMode === 'auto' ? '#F9FAFB' : '#6B7280', cursor: 'pointer', fontWeight: '600', fontSize: '13px', transition: 'all 0.2s' }}
              >
                Auto-Link
              </button>
              <button 
                onClick={() => setLocationMode('manual')} 
                style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', backgroundColor: locationMode === 'manual' ? '#1F2937' : 'transparent', color: locationMode === 'manual' ? '#F9FAFB' : '#6B7280', cursor: 'pointer', fontWeight: '600', fontSize: '13px', transition: 'all 0.2s' }}
              >
                Manual Input
              </button>
            </div>

            {locationMode === 'auto' ? (
              <div style={{ animation: 'slideUpFade 0.3s ease-out' }}>
                <button 
                  onClick={getLocation} 
                  style={{ width: '100%', padding: '14px', cursor: 'pointer', backgroundColor: '#0B0F19', border: '1px solid #374151', color: '#E5E7EB', borderRadius: '12px', fontSize: '14px', fontWeight: '600', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                  onMouseOver={(e) => e.target.style.borderColor = '#6B7280'}
                  onMouseOut={(e) => e.target.style.borderColor = '#374151'}
                >
                  <span style={{ color: '#10B981' }}>●</span> Locate Me!
                </button>
                {(userLat || userLon) && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', fontSize: '12px', color: '#9CA3AF', padding: '0 5px' }}>
                    <span>LAT: <span style={{ color: '#E5E7EB', fontFamily: 'monospace', fontSize: '13px' }}>{Number(userLat).toFixed(5)}</span></span>
                    <span>LON: <span style={{ color: '#E5E7EB', fontFamily: 'monospace', fontSize: '13px' }}>{Number(userLon).toFixed(5)}</span></span>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', animation: 'slideUpFade 0.3s ease-out' }}>
                <div>
                  <input className="dark-input" type="number" step="any" value={userLat} onChange={(e) => setUserLat(e.target.value)} placeholder="Latitude (e.g. 33.68)" style={{ width: '100%', padding: '12px', borderRadius: '10px', backgroundColor: '#0B0F19', border: '1px solid #232D42', color: '#F3F4F6', fontSize: '14px', boxSizing: 'border-box', transition: 'all 0.2s', fontFamily: 'monospace' }} />
                </div>
                <div>
                  <input className="dark-input" type="number" step="any" value={userLon} onChange={(e) => setUserLon(e.target.value)} placeholder="Longitude (e.g. 72.82)" style={{ width: '100%', padding: '12px', borderRadius: '10px', backgroundColor: '#0B0F19', border: '1px solid #232D42', color: '#F3F4F6', fontSize: '14px', boxSizing: 'border-box', transition: 'all 0.2s', fontFamily: 'monospace' }} />
                </div>
              </div>
            )}
          </div>

          {/* Console / Status Message */}
          <div style={{ minHeight: '20px', marginBottom: '25px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {loadingMsg && (
              <span style={{ color: '#A78BFA', fontSize: '12px', fontWeight: '500', fontFamily: 'monospace', animation: 'slideUpFade 0.3s ease-out', display: 'flex', alignItems: 'center', gap: '6px' }}>
                {isProcessing ? <span style={{ display: 'inline-block', width: '6px', height: '6px', backgroundColor: '#A78BFA', borderRadius: '50%', animation: 'pulse 1s infinite' }}></span> : null}
                {loadingMsg}
              </span>
            )}
          </div>

          {/* Action Button - Glow Red */}
          <button 
            onClick={handleSOS} 
            disabled={isProcessing}
            style={{ 
              width: '100%', 
              background: isProcessing ? '#7F1D1D' : 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)', 
              color: 'white', 
              padding: '18px', 
              fontSize: '15px', 
              fontWeight: '700', 
              letterSpacing: '1.5px',
              textTransform: 'uppercase',
              border: 'none', 
              borderRadius: '16px', 
              cursor: isProcessing ? 'not-allowed' : 'pointer', 
              animation: isProcessing ? 'none' : 'breathe 3s infinite ease-in-out',
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              opacity: isProcessing ? 0.7 : 1
            }}
            onMouseDown={(e) => !isProcessing && (e.target.style.transform = 'scale(0.97)')}
            onMouseUp={(e) => !isProcessing && (e.target.style.transform = 'scale(1)')}
          >
            {isProcessing ? 'Calculating Route...' : 'Initiate Smart SOS'}
          </button>

          {/* Results Card - Neon Green Tech styling */}
          {result && (
            <div style={{ marginTop: '25px', padding: '20px', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '16px', backgroundColor: 'rgba(16, 185, 129, 0.05)', animation: 'slideUpFade 0.4s ease-out' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '15px' }}>
                <h3 style={{ color: '#34D399', margin: 0, fontSize: '14px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>Target Acquired</h3>
                <span style={{ fontSize: '18px' }}>🏥</span>
              </div>
              
              <div style={{ marginBottom: '15px' }}>
                <p style={{ margin: '0 0 4px 0', color: '#9CA3AF', fontSize: '11px', textTransform: 'uppercase', fontWeight: '600' }}>Facility</p>
                <p style={{ margin: 0, fontWeight: '700', fontSize: '18px', color: '#F3F4F6' }}>{result.hospital_name}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '6px' }}>
                  <span style={{ color: '#FBBF24', fontSize: '12px' }}>★</span>
                  <span style={{ color: '#D1D5DB', fontSize: '13px', fontWeight: '600' }}>{result.rating} <span style={{ color: '#6B7280', fontWeight: '400' }}>/ 5.0 Rating</span></span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '15px' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: '0 0 4px 0', color: '#9CA3AF', fontSize: '11px', textTransform: 'uppercase', fontWeight: '600' }}>Distance</p>
                  <p style={{ margin: 0, fontWeight: '700', color: '#60A5FA', fontSize: '18px' }}>{result.distance_km} <span style={{ fontSize: '12px', fontWeight: '500', color: '#9CA3AF' }}>km</span></p>
                </div>
                <div style={{ flex: 1, borderLeft: '1px solid rgba(255,255,255,0.05)', paddingLeft: '15px' }}>
                  <p style={{ margin: '0 0 4px 0', color: '#9CA3AF', fontSize: '11px', textTransform: 'uppercase', fontWeight: '600' }}>ETA</p>
                  <p style={{ margin: 0, fontWeight: '700', color: '#34D399', fontSize: '18px' }}>{eta} <span style={{ fontSize: '12px', fontWeight: '500', color: '#9CA3AF' }}>min</span></p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
export default App;