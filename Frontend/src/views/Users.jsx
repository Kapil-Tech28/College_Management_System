import React, { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { getUsers, registerUser, deleteUser } from '../api/client';
import { Modal, Table, Toast, Spinner, PageHeader } from '../components/shared';

const ROLES = ['ADMIN', 'FACULTY', 'STUDENT'];

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(null);
  const emptyForm = { username: '', password: '', email: '', firstName: '', lastName: '', role: 'STUDENT' };
  const [form, setForm] = useState(emptyForm);

  const showToast = (message, type = 'success') => setToast({ message, type });

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await getUsers();
      setUsers(data || []);
    } catch {
      showToast('Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadUsers(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await registerUser(form);
      setModal(false);
      setForm(emptyForm);
      showToast('User created successfully!');
      loadUsers();
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this user? This action cannot be undone.')) return;
    try {
      await deleteUser(id);
      showToast('User deleted');
      loadUsers();
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  const roleColors = { ADMIN: '#f59e0b', FACULTY: '#8b5cf6', STUDENT: '#3b82f6' };

  return (
    <div className="animate-fade-in">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <PageHeader
        title="User Management"
        subtitle="Create and manage all system users"
        action={
          <button className="btn btn-primary" onClick={() => setModal(true)}>
            <Plus size={18} style={{ marginRight: '0.5rem' }} /> Add User
          </button>
        }
      />

      <div className="glass-panel" style={{ padding: 0 }}>
        {loading ? <Spinner /> : (
          <Table
            columns={[
              { key: 'id', label: 'ID' },
              { key: 'username', label: 'Username' },
              { key: 'email', label: 'Email' },
              { key: 'name', label: 'Name', render: row => [row.firstName, row.lastName].filter(Boolean).join(' ') || '—' },
              {
                key: 'role', label: 'Role',
                render: (row) => {
                  const displayRole = (row.role || '').replace(/^ROLE_/, '');
                  return (
                    <span style={{
                      padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.8rem',
                      fontWeight: 600, background: `${roleColors[displayRole] || '#888'}22`,
                      color: roleColors[displayRole] || '#888'
                    }}>{displayRole}</span>
                  );
                }
              },
            ]}
            data={users}
            actions={(row) => [
              <button key="del" onClick={() => handleDelete(row.id)}
                style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', border: 'none', padding: '0.4rem 0.75rem', borderRadius: '6px', cursor: 'pointer' }}>
                <Trash2 size={14} />
              </button>
            ]}
          />
        )}
      </div>

      {modal && (
        <Modal title="Create New User" onClose={() => setModal(false)}>
          <form onSubmit={handleCreate}>
            <div className="input-group"><label>Username</label><input required value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} /></div>
            <div className="input-group"><label>Email</label><input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
            <div className="input-group"><label>First Name</label><input value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} /></div>
            <div className="input-group"><label>Last Name</label><input value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} /></div>
            <div className="input-group"><label>Password</label><input required type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></div>
            <div className="input-group">
              <label>Role</label>
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create User</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
