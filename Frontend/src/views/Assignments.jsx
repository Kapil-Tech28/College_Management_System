import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Download } from 'lucide-react';
import { getAssignments, createAssignment, getStudentAssignments, submitAssignment, getSubjects, currentRole } from '../api/client';
import { Modal, Table, Toast, Spinner, PageHeader } from '../components/shared';

export default function AssignmentsPage() {
  const role = currentRole() || 'STUDENT';
  const [assignments, setAssignments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({});
  const [file, setFile] = useState(null);
  const [submitFile, setSubmitFile] = useState(null);
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  const showToast = (msg, type = 'success') => setToast({ message: msg, type });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [a, s] = await Promise.all([
        role === 'STUDENT' ? getStudentAssignments() : getAssignments(),
        getSubjects()
      ]);
      setAssignments(a || []);
      setSubjects(s || []);
    } catch {
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('description', form.description || '');
    fd.append('subjectId', form.subjectId);
    if (form.dueDate) fd.append('dueDate', form.dueDate);
    if (file) fd.append('file', file);
    try {
      await createAssignment(fd);
      setModal(null); setForm({}); setFile(null);
      showToast('Assignment created!');
      loadData();
    } catch (e) { showToast(e.message, 'error'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    if (submitFile) fd.append('file', submitFile);
    try {
      await submitAssignment(selectedAssignment.id, fd);
      setModal(null); setSubmitFile(null); setSelectedAssignment(null);
      showToast('Assignment submitted!');
    } catch (e) { showToast(e.message, 'error'); }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  return (
    <div className="animate-fade-in">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <PageHeader
        title="Assignments"
        subtitle={role === 'STUDENT' ? 'View and submit your assignments' : 'Create and manage assignments'}
        action={
          (role === 'FACULTY' || role === 'ADMIN') && (
            <button className="btn btn-primary" onClick={() => { setModal('create'); setForm({}); }}>
              <Plus size={18} style={{ marginRight: '0.5rem' }} /> Create Assignment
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
              { key: 'dueDate', label: 'Due Date', render: r => formatDate(r.dueDate) },
              { key: 'fileUrl', label: 'File', render: r => r.fileUrl ? <a href={r.fileUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--primary-color)' }}><Download size={14} /> Download</a> : '—' },
            ]}
            data={assignments}
            actions={role === 'STUDENT' ? (row) => [
              <button key="sub" onClick={() => { setSelectedAssignment(row); setModal('submit'); }}
                className="btn btn-primary" style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}>
                Submit
              </button>
            ] : null}
          />
        )}
      </div>

      {modal === 'create' && (
        <Modal title="Create Assignment" onClose={() => setModal(null)}>
          <form onSubmit={handleCreate}>
            <div className="input-group"><label>Title</label><input required value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
            <div className="input-group"><label>Description</label><input value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
            <div className="input-group">
              <label>Subject</label>
              <select required value={form.subjectId || ''} onChange={e => setForm({ ...form, subjectId: e.target.value })}>
                <option value="">-- Select Subject --</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="input-group"><label>Due Date</label><input type="datetime-local" value={form.dueDate || ''} onChange={e => setForm({ ...form, dueDate: e.target.value })} /></div>
            <div className="input-group"><label>Attach File (Optional)</label><input type="file" onChange={e => setFile(e.target.files[0])} style={{ background: 'none', border: '1px dashed var(--border-color)', padding: '0.5rem' }} /></div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Assignment</button>
          </form>
        </Modal>
      )}

      {modal === 'submit' && selectedAssignment && (
        <Modal title={`Submit: ${selectedAssignment.title}`} onClose={() => { setModal(null); setSelectedAssignment(null); }}>
          <form onSubmit={handleSubmit}>
            <div className="input-group"><label>Upload Your Work</label><input required type="file" onChange={e => setSubmitFile(e.target.files[0])} style={{ background: 'none', border: '1px dashed var(--border-color)', padding: '0.5rem' }} /></div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Submit Assignment</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
