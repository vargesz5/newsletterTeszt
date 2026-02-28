import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Subscribers from './pages/Subscribers';
import Campaigns from './pages/Campaigns';
import CampaignEditor from './pages/CampaignEditor';

function Navbar() {
  const location = useLocation();
  const links = [
    { to: '/', label: 'Összegző' },
    { to: '/subscribers', label: 'Feliratkozók' },
    { to: '/campaigns', label: 'Kampányok' },
  ];
  return (
    <nav style={styles.nav}>
      <div style={styles.navInner}>
        <div style={styles.logo}>
          <img style={styles.logoImg} src="reformhaz.png" alt="" />
          <div style={styles.logoTextWrapper}>
            <span style={styles.logoText}>Reformház</span>
            <span style={styles.logoSub}>Hírlevél Kezelő</span>
          </div>
        </div>
        <div style={styles.links}>
          {links.map(l => (
            <Link key={l.to} to={l.to} style={{
              ...styles.link,
              ...(location.pathname === l.to ? styles.linkActive : {})
            }}>
              {l.label}
              {location.pathname === l.to && <span style={styles.linkUnderline} />}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div style={styles.app}>
        <Navbar />
        <div style={styles.content}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/subscribers" element={<Subscribers />} />
            <Route path="/campaigns" element={<Campaigns />} />
            <Route path="/campaigns/new" element={<CampaignEditor />} />
            <Route path="/campaigns/:id/edit" element={<CampaignEditor />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

const styles = {
  app: {
    minHeight: '100vh',
    background: '#f5f7f2',
    fontFamily: "'Georgia', 'Times New Roman', serif",
  },
  nav: {
    background: '#1e4d1e',
    boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  navInner: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '0 0px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 64,
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  logoTextWrapper: {
    display: 'flex',
    flexDirection: 'column',
    lineHeight: 1.1,
  },
  logoImg: {
    height: 40,
    width: 'auto',
  },
  logoText: {
    color: '#ffffff',
    fontWeight: 700,
    letterSpacing: '-0.5px',
  },
  logoSub: {
    color: '#a8c5a0',
    fontSize: 12,
    fontWeight: 400,
    marginLeft: 4,
    fontFamily: 'sans-serif',
    letterSpacing: '0.5px',
  },
  links: {
    display: 'flex',
    gap: 8,
  },
  link: {
    color: '#c8dfc4',
    textDecoration: 'none',
    padding: '8px 16px',
    borderRadius: 6,
    fontSize: 14,
    fontFamily: 'sans-serif',
    fontWeight: 500,
    position: 'relative',
    transition: 'color 0.2s',
  },
  linkActive: {
    color: '#ffffff',
    background: 'rgba(255,255,255,0.1)',
  },
  linkUnderline: {
    position: 'absolute',
    bottom: 4,
    left: 16,
    right: 16,
    height: 2,
    background: '#6dbf6d',
    borderRadius: 2,
    display: 'block',
  },
  content: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '40px 32px',
  },
};