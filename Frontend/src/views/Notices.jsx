import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Bell } from 'lucide-react';
import { getNotices, createNotice, deleteNotice, currentRole } from '../api/client';
import { Modal, Toast, Spinner, PageHeader } from '../components/shared';

export default function NoticesPage() {
  const role = currentRole();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', targetAudience: 'ALL' });

  const showToast = (msg, type = 'success') => setToast({ message: msg, type });

  const loadNotices = async () => {
    setLoading(true);
    try {
      const data = await getNotices();
      setNotices(data || []);
    } catch {
      showToast('Failed to load notices', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadNotices(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createNotice(form);
      setModal(false);
      setForm({ title: '', content: '', targetAudience: 'ALL' });
      showToast('Notice published!');
      loadNotices();
    } catch (e) { showToast(e.message, 'error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this notice?')) return;
    try {
      await deleteNotice(id);
      showToast('Notice deleted');
      loadNotices();
    } catch (e) { showToast(e.message, 'error'); }
  };

  const targetColors = { ALL: '#3b82f6', STUDENT: '#10b981', FACULTY: '#8b5cf6', ADMIN: '#f59e0b' };

  return (
    <div className="animate-fade-in">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <PageHeader
        title="Notices & Announcements"
        subtitle="Stay up to date with important announcements"
        action={
          role === 'ADMIN' && (
            <button className="btn btn-primary" onClick={() => setModal(true)}>
              <Plus size={18} style={{ marginRight: '0.5rem' }} /> Post Notice
            </button>
          )
        }
      />

      {loading ? <Spinner /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {notices.length === 0 && (
            <div className="glass-panel" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '3rem' }}>
              <Bell size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
              <p>No notices posted yet.</p>
            </div>
          )}
          {notices.map(notice => (
            <div key={notice.id} className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                    <h3 style={{ margin: 0 }}>{notice.title}</h3>
                    <span style={{
                      padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600,
                      background: `${targetColors[notice.targetAudience] || '#3b82f6'}22`,
                      color: targetColors[notice.targetAudience] || '#3b82f6'
                    }}>{notice.targetAudience || 'ALL'}</span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', margin: 0 }}>{notice.content}</p>
                  {notice.createdAt && (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.75rem' }}>
                      {new Date(notice.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </p>
                  )}
                </div>
                {role === 'ADMIN' && (
                  <button onClick={() => handleDelete(notice.id)}
                    style={{ marginLeft: '1rem', background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', border: 'none', padding: '0.5rem', borderRadius: '8px', cursor: 'pointer', flexShrink: 0 }}>
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title="Post a Notice" onClose={() => setModal(false)}>
          <form onSubmit={handleCreate}>
            <div className="input-group"><label>Title</label><input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Exam Schedule Released" /></div>
            <div className="input-group">
              <label>Content</label>
              <textarea required value={form.content} onChange={e => setForm({ ...form, content: e.target.value })}
                placeholder="Write the notice content here..."
                style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(15,23,42,0.6)', color: 'var(--text-primary)', fontSize: '1rem', minHeight: '120px', resize: 'vertical' }}
              />
            </div>
            <div className="input-group">
              <label>Target Audience</label>
              <select value={form.targetAudience} onChange={e => setForm({ ...form, targetAudience: e.target.value })}>
                <option value="ALL">Everyone</option>
                <option value="STUDENT">Students Only</option>
                <option value="FACULTY">Faculty Only</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Publish Notice</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
