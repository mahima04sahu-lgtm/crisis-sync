import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import { 
  Flame, Stethoscope, ShieldAlert, CheckCircle, 
  Clock, MapPin, Activity, Shield, AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const BACKEND_URL = `http://${window.location.hostname}:5000`;
const socket = io(BACKEND_URL);

// --- TACTICAL DESIGN SYSTEM ---
const THEME = {
    bg: '#020617', // Deep Slate
    card: 'rgba(15, 23, 42, 0.8)', // Semi-transparent Slate
    border: 'rgba(255, 255, 255, 0.08)',
    textPrimary: '#f8fafc',
    textSecondary: '#94a3b8',
    accentRed: '#ef4444',
    accentBlue: '#3b82f6',
    accentGreen: '#10b981'
};

function App() {
  const [view, setView] = useState('SOS'); 
  const [incidents, setIncidents] = useState([]);
  const [zone, setZone] = useState('Reception');

  useEffect(() => {
    fetchIncidents();

    // Standardized Listener: incident_created
    socket.on('incident_created', (data) => {
      setIncidents(prev => {
        const index = prev.findIndex(i => i._id === data._id);
        if (index === -1) return [data, ...prev];
        const newList = [...prev];
        newList[index] = data;
        return newList;
      });
    });

    return () => socket.off('incident_created');
  }, []);

  const fetchIncidents = async () => {
    try {
        const res = await axios.get(`${BACKEND_URL}/api/incidents`);
        setIncidents(res.data);
    } catch (e) { console.error('Data Sync Failed'); }
  };

  const triggerSOS = async (type) => {
    try {
        await axios.post(`${BACKEND_URL}/api/incident`, { type, zone });
        setView('DASHBOARD');
    } catch (err) {
        alert('Emergency Transmission Failed');
    }
  };

  const resolveIncident = async (id) => {
    try {
        await axios.patch(`${BACKEND_URL}/api/incidents/${id}`);
    } catch(e) { alert('Resolution Error'); }
  };

  // --- VIEW COMPONENTS ---

  const SOSView = () => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ padding: '40px', textAlign: 'center' }}>
      <Shield size={64} color={THEME.accentRed} style={{ marginBottom: '20px' }} />
      <h1 style={{ color: THEME.textPrimary, fontSize: '32px', marginBottom: '8px' }}>CrisisSync SOS Hub</h1>
      <p style={{ color: THEME.textSecondary, marginBottom: '40px' }}>Immediate Responder Notification System</p>
      
      <div style={{ marginBottom: '40px', background: THEME.card, padding: '30px', borderRadius: '24px', border: `1px solid ${THEME.border}`, display: 'inline-block' }}>
        <label style={{ color: THEME.textSecondary, fontSize: '12px', fontWeight: 'bold', display: 'block', marginBottom: '10px' }}>SELECT ALERT ZONE</label>
        <select value={zone} onChange={(e) => setZone(e.target.value)} style={{ padding: '12px 24px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', color: 'white', border: `1px solid ${THEME.border}`, width: '250px' }}>
          <option>Reception</option>
          <option>Kitchen Area</option>
          <option>Lobby</option>
          <option>Parking Deck</option>
          <option>Server Room</option>
          <option>Staff Quarters</option>
        </select>
      </div>

      <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
        <SOSButton type="FIRE" icon={<Flame size={40} />} color={THEME.accentRed} onClick={() => triggerSOS('FIRE')} />
        <SOSButton type="MEDICAL" icon={<Stethoscope size={40} />} color={THEME.accentBlue} onClick={() => triggerSOS('MEDICAL')} />
        <SOSButton type="SECURITY" icon={<ShieldAlert size={40} />} color="#f59e0b" onClick={() => triggerSOS('SECURITY')} />
      </div>
    </motion.div>
  );

  const DashboardView = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
          <div>
            <h1 style={{ color: THEME.textPrimary, fontSize: '28px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                <Activity color={THEME.accentRed} /> Live Command Feed
            </h1>
            <p style={{ color: THEME.textSecondary, marginTop: '4px' }}>Event-Driven Response Monitoring</p>
          </div>
          <div style={{ background: THEME.card, padding: '15px 30px', borderRadius: '16px', border: `1px solid ${THEME.border}` }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: THEME.accentRed }}>{incidents.filter(i => i.status === 'ACTIVE').length}</div>
              <div style={{ fontSize: '10px', color: THEME.textSecondary, fontWeight: 'bold' }}>ACTIVE THREATS</div>
          </div>
      </div>
      
      <div style={{ background: THEME.card, borderRadius: '20px', border: `1px solid ${THEME.border}`, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ background: 'rgba(255,255,255,0.02)', borderBottom: `1px solid ${THEME.border}` }}>
              <tr>
                <th style={{ padding: '20px', color: THEME.textSecondary, fontSize: '11px', fontWeight: 'bold' }}>INCIDENT TYPE</th>
                <th style={{ color: THEME.textSecondary, fontSize: '11px', fontWeight: 'bold' }}>LOCATION</th>
                <th style={{ color: THEME.textSecondary, fontSize: '11px', fontWeight: 'bold' }}>TIMESTAMP</th>
                <th style={{ color: THEME.textSecondary, fontSize: '11px', fontWeight: 'bold' }}>STATUS</th>
                <th style={{ textAlign: 'right', paddingRight: '40px', color: THEME.textSecondary, fontSize: '11px', fontWeight: 'bold' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {incidents.map(inc => (
                    <motion.tr 
                        key={inc._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        style={{ borderBottom: `1px solid ${THEME.border}`, background: inc.status === 'ACTIVE' ? 'rgba(239, 68, 68, 0.02)' : 'transparent' }}
                    >
                    <td style={{ padding: '20px', color: THEME.textPrimary, fontWeight: 'bold' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            {getIcon(inc.type)} {inc.type}
                        </div>
                    </td>
                    <td style={{ color: THEME.textSecondary }}><MapPin size={14} /> {inc.zone}</td>
                    <td style={{ color: THEME.textSecondary }}><Clock size={14} /> {new Date(inc.timestamp).toLocaleTimeString()}</td>
                    <td>
                        <span style={{ 
                            padding: '6px 14px', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold', 
                            background: inc.status === 'ACTIVE' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                            color: inc.status === 'ACTIVE' ? THEME.accentRed : THEME.accentGreen,
                            border: `1px solid ${inc.status === 'ACTIVE' ? THEME.accentRed : THEME.accentGreen}22`
                        }}>
                        {inc.status}
                        </span>
                    </td>
                    <td style={{ textAlign: 'right', paddingRight: '40px' }}>
                        {inc.status === 'ACTIVE' ? (
                        <button onClick={() => resolveIncident(inc._id)} style={{ padding: '8px 20px', background: THEME.accentBlue, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>RESOLVE</button>
                        ) : (
                        <CheckCircle color={THEME.accentGreen} />
                        )}
                    </td>
                    </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          {incidents.length === 0 && (
              <div style={{ padding: '60px', textAlign: 'center', color: THEME.textSecondary, opacity: 0.5 }}>
                  <AlertTriangle size={48} style={{ margin: '0 auto 16px' }} />
                  <p>All sectors nominal. No active incidents.</p>
              </div>
          )}
      </div>
    </motion.div>
  );

  return (
    <div style={{ minHeight: '100vh', width: '100%', background: THEME.bg, fontFamily: 'Inter, system-ui, sans-serif' }}>
      <nav style={{ padding: '15px 40px', background: THEME.card, borderBottom: `1px solid ${THEME.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <Shield size={24} color={THEME.accentRed} />
            <h3 style={{ color: THEME.textPrimary, margin: 0, letterSpacing: '2px' }}>CRISISNET</h3>
        </div>
        <div style={{ display: 'flex', gap: '10px', background: 'rgba(255,255,255,0.03)', padding: '5px', borderRadius: '12px' }}>
            <button onClick={() => setView('SOS')} style={navLinkStyle(view === 'SOS')}>SOS HUB</button>
            <button onClick={() => setView('DASHBOARD')} style={navLinkStyle(view === 'DASHBOARD')}>DASHBOARD</button>
        </div>
      </nav>
      {view === 'SOS' ? <SOSView /> : <DashboardView />}
    </div>
  );
}

// --- HELPERS ---
const SOSButton = ({ type, icon, color, onClick }) => (
  <motion.button 
    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
    onClick={onClick} 
    style={{ 
        width: '180px', height: '180px', borderRadius: '24px', border: `1px solid ${color}44`,
        background: `linear-gradient(135deg, ${color}11, transparent)`, cursor: 'pointer', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: '15px', color: 'white'
    }}>
    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '20px' }}>{icon}</div>
    <span style={{ fontWeight: 'bold', letterSpacing: '2px' }}>{type}</span>
  </motion.button>
);

const navLinkStyle = (active) => ({
    background: active ? THEME.accentBlue : 'transparent',
    color: active ? 'white' : THEME.textSecondary,
    border: 'none', padding: '10px 24px', borderRadius: '10px',
    cursor: 'pointer', fontWeight: 'bold', transition: '0.2s', fontSize: '12px'
});

const getIcon = (type) => {
    if (type === 'FIRE') return <Flame size={16} color={THEME.accentRed} />;
    if (type === 'MEDICAL') return <Stethoscope size={16} color={THEME.accentBlue} />;
    if (type === 'SECURITY') return <ShieldAlert size={16} color="#f59e0b" />;
    return null;
};

export default App;
