import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';

const API = 'http://localhost:5221/api';

export default function CampaignEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [form, setForm] = useState({ title: '', subject: '', scheduledAt: '' });
  const [imagePreview, setImagePreview] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (id) {
      axios.get(`${API}/campaigns`).then(r => {
        const c = r.data.find(x => x.id === parseInt(id));
        if (c) {
          setForm({
            title: c.title,
            subject: c.subject,
            scheduledAt: c.scheduledAt ? c.scheduledAt.slice(0, 16) : ''
          });
          // Ha volt már kép URL az előző mentésből, megjelenítjük
          const match = c.htmlContent && c.htmlContent.match(/src="([^"]+)"/);
          if (match && !match[1].startsWith('data:')) {
            setImagePreview(match[1]);
            setImageUrl(match[1]);
          }
        }
      });
    }
  }, [id]);

  const handleFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) {
      alert('Kérlek csak képfájlt tölts fel! (PNG, JPG, GIF)');
      return;
    }

    // Azonnal megmutatjuk az előnézetet
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(file);

    // Feltöltjük a backendre és URL-t kapunk vissza
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await axios.post(`${API}/uploads`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setImageUrl(response.data.url);
    } catch (err) {
      alert('Hiba a feltöltés során: ' + err.message);
      setImagePreview(null);
    } finally {
      setUploading(false);
    }
  };

  const onFileChange = (e) => handleFile(e.target.files[0]);
  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  const save = async () => {
    if (!form.title || !form.subject) {
      alert('Kérlek add meg a kampány nevét és az email tárgyát!');
      return;
    }

    const htmlContent = imageUrl
      ? `<div style="text-align:center;font-family:sans-serif;padding:20px;background:#ffffff;">
           <img src="${imageUrl}" style="max-width:600px;width:100%;height:auto;display:block;margin:0 auto;" alt="Hírlevél" />
         </div>`
      : `<div style="font-family:sans-serif;padding:40px;text-align:center;">
           <h2 style="color:#1e4d1e;">${form.subject}</h2>
         </div>`;

    setSaving(true);
    try {
      const payload = {
        title: form.title,
        subject: form.subject,
        htmlContent,
        scheduledAt: form.scheduledAt ? form.scheduledAt + ':00' : null
      };

      if (id) {
        await axios.put(`${API}/campaigns/${id}`, payload);
      } else {
        await axios.post(`${API}/campaigns`, payload);
      }
      navigate('/campaigns');
    } catch (err) {
      alert('Hiba mentés közben: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={styles.wrap}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>{id ? 'Kampány szerkesztése' : 'Új kampány'}</h1>
          <p style={styles.subtitle}>Töltse fel a hírlevél képét és állítsa be az adatokat</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => navigate('/campaigns')} style={styles.btnSecondary}>Mégse</button>
          <button onClick={save} disabled={saving || uploading} style={styles.btnPrimary}>
            {saving ? '⏳ Mentés...' : '💾 Mentés'}
          </button>
        </div>
      </div>

      <div style={styles.grid}>
        <div style={styles.formCard}>
          <h2 style={styles.sectionTitle}>📋 Kampány adatok</h2>

          <label style={styles.label}>
            Kampány neve (belső)
            <input value={form.title} onChange={set('title')} style={styles.input} placeholder="pl. Március hírlevél" />
          </label>

          <label style={styles.label}>
            Email tárgy
            <input value={form.subject} onChange={set('subject')} style={styles.input} placeholder="pl. Tavaszi újdonságok 🌱" />
          </label>

          <label style={styles.label}>
            Ütemezett küldés (opcionális)
            <input type="datetime-local" value={form.scheduledAt} onChange={set('scheduledAt')} style={styles.input} />
            <span style={styles.hint}>Ha üres marad, manuálisan kell elküldeni</span>
          </label>

          <div style={styles.infoBox}>
            <div style={styles.infoText}>
              💡 A leiratkozó linket automatikusan hozzáadjuk az email aljához.
            </div>
          </div>
        </div>

        <div style={styles.formCard}>
          <h2 style={styles.sectionTitle}>🖼️ Hírlevél kép</h2>
          <p style={styles.uploadHint}>
            Tervezze meg a hírlevelet Canvában, exportálja képként, majd töltse fel ide.
          </p>

          <div
            onClick={() => !uploading && fileRef.current.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            style={{
              ...styles.dropZone,
              ...(dragOver ? styles.dropZoneActive : {}),
              ...(imagePreview ? styles.dropZoneHasImage : {}),
              cursor: uploading ? 'wait' : 'pointer',
            }}>
            {uploading ? (
              <div style={styles.dropPlaceholder}>
                <div style={styles.dropIcon}>⏳</div>
                <div style={styles.dropTitle}>Feltöltés folyamatban...</div>
              </div>
            ) : imagePreview ? (
              <div style={styles.previewWrap}>
                <img src={imagePreview} alt="Előnézet" style={styles.preview} />
                <div style={styles.previewOverlay}>🔄 Kép cseréje</div>
              </div>
            ) : (
              <div style={styles.dropPlaceholder}>
                <div style={styles.dropIcon}>📁</div>
                <div style={styles.dropTitle}>Húzza ide a képet</div>
                <div style={styles.dropSub}>vagy kattintson a tallózáshoz</div>
                <div style={styles.dropFormats}>PNG, JPG, GIF · Max 5MB</div>
              </div>
            )}
          </div>

          <input ref={fileRef} type="file" accept="image/*" onChange={onFileChange} style={{ display: 'none' }} />

          {imagePreview && !uploading && (
            <button onClick={() => { setImagePreview(null); setImageUrl(null); }} style={styles.removeBtn}>
              🗑️ Kép eltávolítása
            </button>
          )}

          {imageUrl && !uploading && (
            <div style={styles.uploadedBadge}>✅ Kép sikeresen feltöltve</div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrap: { maxWidth: 1100 },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 },
  title: { fontSize: 28, fontWeight: 700, color: '#1e4d1e', margin: 0 },
  subtitle: { color: '#6b8f6b', fontSize: 14, marginTop: 6, fontFamily: 'sans-serif' },
  btnPrimary: { background: '#2d6e2d', color: '#fff', border: 'none', padding: '10px 22px', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 14, fontFamily: 'sans-serif', boxShadow: '0 2px 8px rgba(45,110,45,0.3)' },
  btnSecondary: { background: '#fff', color: '#555', border: '1.5px solid #ddd', padding: '10px 22px', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontFamily: 'sans-serif' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 },
  formCard: { background: '#fff', borderRadius: 16, padding: '28px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #e8f0e4' },
  sectionTitle: { fontSize: 16, fontWeight: 700, color: '#1e4d1e', marginBottom: 20, fontFamily: 'sans-serif' },
  label: { display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 18, fontSize: 13, fontWeight: 600, color: '#444', fontFamily: 'sans-serif' },
  input: { padding: '10px 14px', borderRadius: 8, border: '1.5px solid #d4e8cc', fontSize: 14, fontFamily: 'sans-serif', outline: 'none', color: '#333', background: '#fafdf9' },
  hint: { fontSize: 12, color: '#aaa', fontWeight: 400 },
  infoBox: { background: '#f0f8eb', borderRadius: 8, padding: '12px 16px', border: '1px solid #d4e8cc', marginTop: 8 },
  infoText: { fontSize: 13, color: '#4a7a4a', fontFamily: 'sans-serif', lineHeight: 1.5 },
  uploadHint: { fontSize: 13, color: '#888', marginBottom: 16, fontFamily: 'sans-serif', lineHeight: 1.5 },
  dropZone: { border: '2px dashed #c8dfc4', borderRadius: 12, padding: '40px 20px', cursor: 'pointer', textAlign: 'center', background: '#fafdf9', transition: 'all 0.2s', minHeight: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  dropZoneActive: { borderColor: '#2d6e2d', background: '#e8f5e3' },
  dropZoneHasImage: { padding: 0, border: '2px solid #c8dfc4', overflow: 'hidden' },
  dropPlaceholder: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 },
  dropIcon: { fontSize: 40, marginBottom: 4 },
  dropTitle: { fontSize: 16, fontWeight: 600, color: '#2d6e2d', fontFamily: 'sans-serif' },
  dropSub: { fontSize: 13, color: '#888', fontFamily: 'sans-serif' },
  dropFormats: { fontSize: 11, color: '#bbb', fontFamily: 'sans-serif', marginTop: 4 },
  previewWrap: { position: 'relative', width: '100%' },
  preview: { width: '100%', display: 'block', maxHeight: 400, objectFit: 'contain' },
  previewOverlay: { position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 14, fontFamily: 'sans-serif', fontWeight: 600 },
  removeBtn: { marginTop: 12, background: 'transparent', border: 'none', color: '#c0392b', cursor: 'pointer', fontSize: 13, fontFamily: 'sans-serif', padding: '4px 0' },
  uploadedBadge: { marginTop: 10, fontSize: 13, color: '#2d6e2d', fontFamily: 'sans-serif', fontWeight: 600 },
};