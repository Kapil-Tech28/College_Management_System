import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Download } from 'lucide-react';
import { getNotes, createNote, getStudentNotes, getSubjects, currentRole } from '../api/client';
import { Modal, Table, Toast, Spinner, PageHeader } from '../components/shared';

export default function NotesPage() {
  const role = currentRole();
  const [notes, setNotes] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({});
  const [file, setFile] = useState(null);

  const showToast = (msg, type = 'success') => setToast({ message: msg, type });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [n, s] = await Promise.all([
        role === 'STUDENT' ? getStudentNotes() : getNotes(),
        getSubjects()
      ]);
      setNotes(n || []);
      setSubjects(s || []);
    } catch {
      showToast('Failed to load notes', 'error');
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('subjectId', form.subjectId);
    if (file) fd.append('file', file);
    try {
      await createNote(fd);
      setModal(false); setForm({}); setFile(null);
      showToast('Note uploaded!');
      loadData();
    } catch (e) { showToast(e.message, 'error'); }
  };

  return (
    <div className="animate-fade-in">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <PageHeader
        title="Study Notes"
        subtitle={role === 'STUDENT' ? 'Access your course notes' : 'Upload and manage course notes'}
        action={
          role === 'FACULTY' && (
            <button className="btn btn-primary" onClick={() => { setModal(true); setForm({}); }}>
              <Plus size={18} style={{ marginRight: '0.5rem' }} /> Upload Note
            </button>
          )
        }
      />

      <div className="glass-panel" style={{ padding: 0 }}>
        {loading ? <Spinner /> : (
          <Table
            columns={[
              { key: 'title', label: 'Title' },
              { key: 'subject', label: 'Subject', render: r => r.subject?.name || subjects.find(s => String(s.id) === String(r.subjectId))?.name || r.subjectId || '—' },
              {
                key: 'fileUrl', label: 'Download',
                render: r => r.id
                  ? <a href={`/api/assignments/notes/${r.id}/download`} target="_blank" rel="noreferrer" style={{ color: 'var(--primary-color)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Download size={14} /> Download</a>
                  : '—'
              },
            ]}
            data={notes}
          />
        )}
      </div>

      {modal && (
        <Modal title="Upload Note" onClose={() => setModal(false)}>
          <form onSubmit={handleCreate}>
            <div className="input-group"><label>Title</label><input required value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
            <div className="input-group">
              <label>Subject</label>
              <select required value={form.subjectId || ''} onChange={e => setForm({ ...form, subjectId: e.target.value })}>
                <option value="">-- Select Subject --</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="input-group"><label>File (PDF / Document)</label><input required type="file" onChange={e => setFile(e.target.files[0])} style={{ background: 'none', border: '1px dashed var(--border-color)', padding: '0.5rem' }} /></div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Upload Note</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
