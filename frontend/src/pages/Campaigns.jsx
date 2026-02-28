import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const toHungarianTime = (dateStr) => {
  if (!dateStr) return '';
  const utcStr = dateStr.endsWith('Z') ? dateStr : dateStr + 'Z';
  const date = new Date(utcStr);
  return date.toLocaleString('hu-HU', { timeZone: 'Europe/Budapest' });
};

const API = 'http://localhost:5221/api';

const statusLabel = {
  0: { text: 'Vázlat', color: '#6b7280', bg: '#f3f4f6' },
  1: { text: 'Ütemezve', color: '#b45309', bg: '#fef3c7' },
  2: { text: 'Küldés...', color: '#1d4ed8', bg: '#dbeafe' },
  3: { text: 'Elküldve', color: '#2d6e2d', bg: '#d4edcc' },
  draft: { text: 'Vázlat', color: '#6b7280', bg: '#f3f4f6' },
  scheduled: { text: 'Ütemezve', color: '#b45309', bg: '#fef3c7' },
  sending: { text: 'Küldés...', color: '#1d4ed8', bg: '#dbeafe' },
  sent: { text: 'Elküldve', color: '#2d6e2d', bg: '#d4edcc' },
};

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    axios.get(`${API}/campaigns`)
      .then(r => { setCampaigns(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const sendNow = async (id) => {
    if (!window.confirm('Biztosan elküldi most az összes aktív feliratkozónak?')) return;
    await axios.post(`${API}/campaigns/${id}/send`);
    alert('Küldés elindítva!');
    load();
  };

  const deleteCampaign = async (id, title) => {
    if (!window.confirm(`Biztosan törli a következő kampányt?\n\n"${title}"\n\nEz a művelet nem visszavonható!`)) return;
    await axios.delete(`${API}/campaigns/${id}`);
    load();
  };

  if (loading) return <p style={{ fontFamily: 'sans-serif', color: '#888' }}>Betöltés...</p>;

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Kampányok</h1>
          <p style={styles.subtitle}>{campaigns.length} kampány összesen</p>
        </div>
        <Link to="/campaigns/new">
          <button style={styles.btnPrimary}>+ Új kampány</button>
        </Link>
      </div>

      {campaigns.length === 0 && (
        <div style={styles.empty}>
          <div style={styles.emptyIcon}>📭</div>
          <div style={styles.emptyTitle}>Még nincs kampány</div>
          <div style={styles.emptyText}>Hozza létre az első hírlevél kampányát!</div>
        </div>
      )}

      <div style={styles.list}>
        {campaigns.map(c => {
          const s = statusLabel[c.status] || statusLabel.draft;
          const isDraft = c.status === 0 || c.status === 'draft' || c.status === 'Draft';
          const isScheduled = c.status === 1 || c.status === 'scheduled' || c.status === 'Scheduled';
          const isSent = c.status === 3 || c.status === 'sent' || c.status === 'Sent';

          return (
            <div key={c.id} style={styles.card}>
              <div style={styles.cardLeft}>
                <div style={styles.cardIcon}>
                  {isSent ? '✅' : isScheduled ? '⏰' : '📧'}
                </div>
                <div>
                  <div style={styles.cardTitle}>{c.title}</div>
                  <div style={styles.cardSub}>
                    Tárgy: {c.subject}
                    {c.scheduledAt && ` · Ütemezve: ${new Date(c.scheduledAt).toLocaleString('hu-HU')}`}
                    {c.sentAt && ` · Elküldve: ${toHungarianTime(c.sentAt)}`}
                  </div>
                  <div style={styles.cardDate}>
                    Létrehozva: {new Date(c.createdAt).toLocaleDateString('hu-HU')}
                  </div>
                </div>
              </div>

              <div style={styles.cardRight}>
                <span style={{ ...styles.badge, background: s.bg, color: s.color }}>
                  {s.text}
                </span>

                {isDraft && (
                  <>
                    <button onClick={() => navigate(`/campaigns/${c.id}/edit`)} style={styles.btnSecondary}>
                      ✏️ Szerkesztés
                    </button>
                    <button onClick={() => sendNow(c.id)} style={styles.btnPrimary}>
                      📤 Küldés most
                    </button>
                  </>
                )}

                {isScheduled && (
                  <button onClick={() => sendNow(c.id)} style={styles.btnSecondary}>
                    📤 Küldés most
                  </button>
                )}

                <button onClick={() => deleteCampaign(c.id, c.title)} style={styles.btnDelete}>
                  🗑️
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 },
  title: { fontSize: 28, fontWeight: 700, color: '#1e4d1e', margin: 0 },
  subtitle: { color: '#6b8f6b', fontSize: 14, marginTop: 6, fontFamily: 'sans-serif' },
  btnPrimary: { background: '#2d6e2d', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 14, fontFamily: 'sans-serif', boxShadow: '0 2px 8px rgba(45,110,45,0.3)' },
  btnSecondary: { background: '#fff', color: '#2d6e2d', border: '1.5px solid #c8dfc4', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontFamily: 'sans-serif', fontWeight: 500 },
  btnDelete: { background: '#fff', color: '#c0392b', border: '1.5px solid #f5c6c6', padding: '8px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 14 },
  list: { display: 'flex', flexDirection: 'column', gap: 12 },
  card: { background: '#fff', borderRadius: 12, padding: '20px 24px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e8f0e4', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 },
  cardLeft: { display: 'flex', alignItems: 'center', gap: 16 },
  cardIcon: { fontSize: 32, lineHeight: 1 },
  cardTitle: { fontWeight: 700, fontSize: 16, color: '#1a1a1a', marginBottom: 4 },
  cardSub: { color: '#666', fontSize: 13, fontFamily: 'sans-serif' },
  cardDate: { color: '#aaa', fontSize: 12, fontFamily: 'sans-serif', marginTop: 4 },
  cardRight: { display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 },
  badge: { padding: '4px 12px', borderRadius: 99, fontSize: 12, fontWeight: 600, fontFamily: 'sans-serif' },
  empty: { background: '#fff', borderRadius: 16, padding: '60px 40px', textAlign: 'center', border: '1px solid #e8f0e4' },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: 700, color: '#1e4d1e', marginBottom: 8 },
  emptyText: { color: '#888', fontSize: 14, fontFamily: 'sans-serif' },
};