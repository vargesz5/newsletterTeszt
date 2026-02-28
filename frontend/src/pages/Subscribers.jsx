import { useEffect, useState } from 'react';
import axios from 'axios';

const API = 'http://localhost:5221/api';

export default function Subscribers() {
  const [data, setData] = useState({ items: [], total: 0 });
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);

  useEffect(() => {
    axios.get(`${API}/subscribers?page=${page}&pageSize=50&filter=${filter}`)
      .then(r => setData(r.data));
  }, [filter, page]);

  const filters = [
    { key: 'all', label: 'Összes' },
    { key: 'active', label: '✅ Aktív' },
    { key: 'unsubscribed', label: '🚫 Leiratkozott' },
  ];

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Feliratkozók</h1>
          <p style={styles.subtitle}>{data.total} feliratkozó összesen</p>
        </div>
      </div>

      <div style={styles.filterRow}>
        {filters.map(f => (
          <button
            key={f.key}
            onClick={() => { setFilter(f.key); setPage(1); }}
            style={{
              ...styles.filterBtn,
              ...(filter === f.key ? styles.filterBtnActive : {})
            }}>
            {f.label}
          </button>
        ))}
      </div>

      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              <th style={styles.th}>Email cím</th>
              <th style={styles.th}>Név</th>
              <th style={styles.th}>Forrás</th>
              <th style={styles.th}>Státusz</th>
              <th style={styles.th}>Feliratkozás dátuma</th>
            </tr>
          </thead>
          <tbody>
            {data.items.length === 0 && (
              <tr>
                <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#999', fontFamily: 'sans-serif' }}>
                  Nincs találat
                </td>
              </tr>
            )}
            {data.items.map((s, i) => (
              <tr key={s.id} style={{ background: i % 2 === 0 ? '#fff' : '#f9fdf7' }}>
                <td style={styles.td}>{s.email}</td>
                <td style={styles.td}>{s.name || '—'}</td>
                <td style={styles.td}>
                  <span style={styles.sourceBadge}>{s.source || '—'}</span>
                </td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.badge,
                    background: s.isActive ? '#d4edcc' : '#fde8e8',
                    color: s.isActive ? '#2d6e2d' : '#8b3a3a',
                  }}>
                    {s.isActive ? '✅ Aktív' : '🚫 Leiratkozott'}
                  </span>
                </td>
                <td style={{ ...styles.td, fontFamily: 'sans-serif', fontSize: 13, color: '#888' }}>
                  {new Date(s.createdAt).toLocaleDateString('hu-HU')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={styles.pagination}>
        <button
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1}
          style={{ ...styles.pageBtn, opacity: page === 1 ? 0.4 : 1 }}>
          ← Előző
        </button>
        <span style={styles.pageNum}>{page}. oldal</span>
        <button
          onClick={() => setPage(p => p + 1)}
          disabled={data.items.length < 50}
          style={{ ...styles.pageBtn, opacity: data.items.length < 50 ? 0.4 : 1 }}>
          Következő →
        </button>
      </div>
    </div>
  );
}

const styles = {
  header: {
    marginBottom: 28,
  },
  title: {
    fontSize: 28,
    fontWeight: 700,
    color: '#1e4d1e',
    margin: 0,
  },
  subtitle: {
    color: '#6b8f6b',
    fontSize: 14,
    marginTop: 6,
    fontFamily: 'sans-serif',
  },
  filterRow: {
    display: 'flex',
    gap: 8,
    marginBottom: 20,
  },
  filterBtn: {
    padding: '8px 18px',
    borderRadius: 20,
    border: '1.5px solid #c8dfc4',
    background: '#fff',
    color: '#4a7a4a',
    cursor: 'pointer',
    fontSize: 13,
    fontFamily: 'sans-serif',
    fontWeight: 500,
    transition: 'all 0.15s',
  },
  filterBtnActive: {
    background: '#2d6e2d',
    color: '#fff',
    borderColor: '#2d6e2d',
  },
  tableWrap: {
    background: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
    border: '1px solid #e8f0e4',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  thead: {
    background: '#1e4d1e',
  },
  th: {
    padding: '14px 16px',
    textAlign: 'left',
    color: '#c8dfc4',
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
    fontFamily: 'sans-serif',
  },
  td: {
    padding: '12px 16px',
    borderBottom: '1px solid #f0f5ee',
    fontSize: 14,
    color: '#333',
    fontFamily: 'sans-serif',
  },
  badge: {
    padding: '3px 10px',
    borderRadius: 99,
    fontSize: 12,
    fontWeight: 600,
    fontFamily: 'sans-serif',
  },
  sourceBadge: {
    background: '#f0f5ee',
    color: '#4a7a4a',
    padding: '3px 10px',
    borderRadius: 99,
    fontSize: 12,
    fontFamily: 'sans-serif',
  },
  pagination: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginTop: 20,
    justifyContent: 'flex-end',
  },
  pageBtn: {
    padding: '8px 16px',
    borderRadius: 8,
    border: '1.5px solid #c8dfc4',
    background: '#fff',
    color: '#2d6e2d',
    cursor: 'pointer',
    fontSize: 13,
    fontFamily: 'sans-serif',
    fontWeight: 500,
  },
  pageNum: {
    fontSize: 13,
    color: '#888',
    fontFamily: 'sans-serif',
  },
};