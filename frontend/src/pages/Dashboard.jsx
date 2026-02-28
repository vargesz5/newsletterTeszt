import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const API = 'http://localhost:5221/api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    axios.get(`${API}/subscribers/stats`).then(r => setStats(r.data));
  }, []);

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Üdvözöljük! </h1>
          <p style={styles.subtitle}>Reformház Hírlevél Kezelő rendszer</p>
        </div>
        <Link to="/campaigns/new">
          <button style={styles.btnPrimary}>+ Új kampány</button>
        </Link>
      </div>

      <div style={styles.cards}>
        <StatCard
          label="Összes feliratkozó"
          value={stats?.total ?? '—'}
          icon="👥"
          color="#1e4d1e"
          bg="#e8f5e3"
        />
        <StatCard
          label="Aktív feliratkozó"
          value={stats?.active ?? '—'}
          icon="✅"
          color="#2d6e2d"
          bg="#d4edcc"
        />
        <StatCard
          label="Leiratkozott"
          value={stats?.unsubscribed ?? '—'}
          icon="🚫"
          color="#8b3a3a"
          bg="#fde8e8"
        />
      </div>

      <div style={styles.infoBox}>
        <div style={styles.infoIcon}>💡</div>
        <div>
          <div style={styles.infoTitle}>Hogyan működik?</div>
          <div style={styles.infoText}>
            Hozzon létre egy új kampányt, töltse fel a hírlevél képét, majd küldje el az összes aktív feliratkozónak egyetlen kattintással. A rendszer automatikusan kezeli a leiratkozásokat.
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color, bg }) {
  return (
    <div style={{ ...styles.card, background: bg }}>
      <div style={styles.cardIcon}>{icon}</div>
      <div style={{ ...styles.cardValue, color }}>{value}</div>
      <div style={styles.cardLabel}>{label}</div>
    </div>
  );
}

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 36,
  },
  title: {
    fontSize: 32,
    fontWeight: 700,
    color: '#1e4d1e',
    margin: 0,
    letterSpacing: '-0.5px',
  },
  subtitle: {
    color: '#6b8f6b',
    fontSize: 15,
    marginTop: 6,
    fontFamily: 'sans-serif',
  },
  btnPrimary: {
    background: '#2d6e2d',
    color: '#fff',
    border: 'none',
    padding: '12px 24px',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 14,
    fontFamily: 'sans-serif',
    boxShadow: '0 2px 8px rgba(45,110,45,0.3)',
  },
  cards: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 24,
    marginBottom: 36,
  },
  card: {
    borderRadius: 16,
    padding: '28px 24px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
  },
  cardIcon: {
    fontSize: 32,
    marginBottom: 12,
  },
  cardValue: {
    fontSize: 44,
    fontWeight: 700,
    letterSpacing: '-1px',
    lineHeight: 1,
    marginBottom: 8,
  },
  cardLabel: {
    color: '#555',
    fontSize: 14,
    fontFamily: 'sans-serif',
  },
  infoBox: {
    background: '#fff',
    border: '1px solid #d4e8cc',
    borderRadius: 12,
    padding: '20px 24px',
    display: 'flex',
    gap: 16,
    alignItems: 'flex-start',
  },
  infoIcon: {
    fontSize: 24,
    marginTop: 2,
  },
  infoTitle: {
    fontWeight: 600,
    color: '#1e4d1e',
    fontSize: 15,
    marginBottom: 6,
    fontFamily: 'sans-serif',
  },
  infoText: {
    color: '#666',
    fontSize: 14,
    lineHeight: 1.6,
    fontFamily: 'sans-serif',
  },
};