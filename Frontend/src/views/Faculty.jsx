import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { getFaculty, createFaculty, getBranches, getUsers, userRole } from '../api/client';
import { Modal, Table, Toast, Spinner, PageHeader } from '../components/shared';

export default function FacultyPage() {
  const [faculty, setFaculty] = useState([]);
  const [branches, setBranches] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ userId: '', employeeId: '', branchId: '' });

  const showToast = (msg, type = 'success') => setToast({ message: msg, type });

  const loadData = async () => {
    setLoading(true);
    try {
      const [f, b, u] = await Promise.all([getFaculty(), getBranches(), getUsers()]);
      setFaculty(f || []);
      setBranches(b || []);
      setUsers((u || []).filter(u => userRole(u) === 'FACULTY'));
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
      await createFaculty({ userId: +form.userId, employeeId: form.employeeId, branchId: +form.branchId });
      setModal(false);
      setForm({ userId: '', employeeId: '', branchId: '' });
      showToast('Faculty record created!');
      loadData();
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  return (
    <div className="animate-fade-in">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <PageHeader
        title="Faculty"
        subtitle="Manage faculty records and assignments"
        action={
          <button className="btn btn-primary" onClick={() => setModal(true)}>
            <Plus size={18} style={{ marginRight: '0.5rem' }} /> Add Faculty
          </button>
        }
      />
      <div className="glass-panel" style={{ padding: 0 }}>
        {loading ? <Spinner /> : (
          <Table
            columns={[
              { key: 'id', label: 'ID' },
              { key: 'employeeId', label: 'Employee ID' },
              { key: 'branch', label: 'Branch', render: r => r.branch?.name || '—' },
            ]}
            data={faculty}
          />
        )}
      </div>

      {modal && (
        <Modal title="Add Faculty Record" onClose={() => setModal(false)}>
          <form onSubmit={handleCreate}>
            <div className="input-group">
              <label>Select User (FACULTY role)</label>
              <select required value={form.userId} onChange={e => setForm({ ...form, userId: e.target.value })}>
                <option value="">-- Select User --</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.username})</option>)}
              </select>
            </div>
            <div className="input-group">
              <label>Employee ID</label>
              <input required value={form.employeeId} onChange={e => setForm({ ...form, employeeId: e.target.value })} placeholder="e.g. FAC001" />
            </div>
            <div className="input-group">
              <label>Branch</label>
              <select required value={form.branchId} onChange={e => setForm({ ...form, branchId: e.target.value })}>
                <option value="">-- Select Branch --</option>
                {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Add Faculty</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
