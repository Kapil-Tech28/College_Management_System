import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { getStudents, createStudent, getBranches, getSemesters, getUsers, userRole } from '../api/client';
import { Modal, Table, Toast, Spinner, PageHeader } from '../components/shared';

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ userId: '', rollNumber: '', branchId: '', semesterId: '' });

  const showToast = (msg, type = 'success') => setToast({ message: msg, type });

  const loadData = async () => {
    setLoading(true);
    try {
      const [s, b, sem, u] = await Promise.all([getStudents(), getBranches(), getSemesters(), getUsers()]);
      setStudents(s || []);
      setBranches(b || []);
      setSemesters(sem || []);
      setUsers((u || []).filter(u => userRole(u) === 'STUDENT'));
    } catch {
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createStudent({ userId: +form.userId, rollNumber: form.rollNumber, branchId: +form.branchId, semesterId: +form.semesterId });
      setModal(false);
      setForm({ userId: '', rollNumber: '', branchId: '', semesterId: '' });
      showToast('Student record created!');
      loadData();
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  return (
    <div className="animate-fade-in">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <PageHeader
        title="Students"
        subtitle="Manage student academic records"
        action={
          <button className="btn btn-primary" onClick={() => setModal(true)}>
            <Plus size={18} style={{ marginRight: '0.5rem' }} /> Add Student
          </button>
        }
      />
      <div className="glass-panel" style={{ padding: 0 }}>
        {loading ? <Spinner /> : (
          <Table
            columns={[
              { key: 'id', label: 'ID' },
              { key: 'rollNumber', label: 'Roll Number' },
              { key: 'branch', label: 'Branch', render: r => r.branch?.name || '—' },
              { key: 'currentSemester', label: 'Current Semester', render: r => r.currentSemester?.name || '—' },
            ]}
            data={students}
          />
        )}
      </div>

      {modal && (
        <Modal title="Enroll Student" onClose={() => setModal(false)}>
          <form onSubmit={handleCreate}>
            <div className="input-group">
              <label>Select User (STUDENT role)</label>
              <select required value={form.userId} onChange={e => setForm({ ...form, userId: e.target.value })}>
                <option value="">-- Select User --</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.username})</option>)}
              </select>
            </div>
            <div className="input-group">
              <label>Roll Number</label>
              <input required value={form.rollNumber} onChange={e => setForm({ ...form, rollNumber: e.target.value })} placeholder="e.g. CSE2024001" />
            </div>
            <div className="input-group">
              <label>Branch</label>
              <select required value={form.branchId} onChange={e => setForm({ ...form, branchId: e.target.value })}>
                <option value="">-- Select Branch --</option>
                {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label>Current Semester</label>
              <select required value={form.semesterId} onChange={e => setForm({ ...form, semesterId: e.target.value })}>
                <option value="">-- Select Semester --</option>
                {semesters.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Enroll Student</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
