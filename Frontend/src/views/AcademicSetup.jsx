import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Link } from 'lucide-react';
import {
  getBranches, createBranch, deleteBranch,
  getSemesters, createSemester, deleteSemester,
  getSubjects, createSubject, deleteSubject,
  getBranchSubjects, assignBranchSubject,
  getFaculty, getFacultySubjects, assignFacultySubject
} from '../api/client';
import { Modal, Table, Toast, Spinner, PageHeader } from '../components/shared';

export default function AcademicSetup() {
  const [tab, setTab] = useState('branches');
  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [facultySubjects, setFacultySubjects] = useState([]);
  const [branchSubjects, setBranchSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({});

  // For branch-subject filter
  const [filterBranch, setFilterBranch] = useState('');
  const [filterSemester, setFilterSemester] = useState('');

  const showToast = (message, type = 'success') => setToast({ message, type });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [b, s, sub, f, fs] = await Promise.all([getBranches(), getSemesters(), getSubjects(), getFaculty(), getFacultySubjects()]);
      setBranches(b || []);
      setSemesters(s || []);
      setSubjects(sub || []);
      setFaculty(f || []);
      setFacultySubjects(fs || []);
    } catch {
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const loadBranchSubjects = async (branchId, semesterId) => {
    if (!branchId || !semesterId) { setBranchSubjects([]); return; }
    try {
      const data = await getBranchSubjects(branchId, semesterId);
      setBranchSubjects(data || []);
    } catch {
      setBranchSubjects([]);
    }
  };

  useEffect(() => {
    if (tab === 'branch-subjects') loadBranchSubjects(filterBranch, filterSemester);
  }, [tab, filterBranch, filterSemester]);

  const handleCreateBranch = async (e) => {
    e.preventDefault();
    try {
      await createBranch({ name: form.name, code: form.code });
      setModal(null); setForm({});
      showToast('Branch created!');
      loadAll();
    } catch (e) { showToast(e.message, 'error'); }
  };

  const handleDeleteBranch = async (id) => {
    if (!confirm('Delete this branch? This cannot be undone.')) return;
    try {
      await deleteBranch(id);
      showToast('Branch deleted');
      loadAll();
    } catch (e) { showToast(e.message, 'error'); }
  };

  const handleCreateSemester = async (e) => {
    e.preventDefault();
    try {
      await createSemester({ semesterNumber: parseInt(form.semesterNumber), name: form.name });
      setModal(null); setForm({});
      showToast('Semester created!');
      loadAll();
    } catch (e) { showToast(e.message, 'error'); }
  };

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    try {
      await createSubject({ name: form.name, code: form.code, credits: parseInt(form.credits) });
      setModal(null); setForm({});
      showToast('Subject created!');
      loadAll();
    } catch (e) { showToast(e.message, 'error'); }
  };

  const handleDeleteSemester = async (id) => {
    if (!confirm('Delete this semester? Linked records may prevent deletion.')) return;
    try { await deleteSemester(id); showToast('Semester deleted'); loadAll(); }
    catch (e) { showToast(e.message, 'error'); }
  };

  const handleDeleteSubject = async (id) => {
    if (!confirm('Delete this subject? Linked records may prevent deletion.')) return;
    try { await deleteSubject(id); showToast('Subject deleted'); loadAll(); }
    catch (e) { showToast(e.message, 'error'); }
  };

  const handleAssignBranchSubject = async (e) => {
    e.preventDefault();
    try {
      await assignBranchSubject({ branchId: +form.branchId, semesterId: +form.semesterId, subjectId: +form.subjectId });
      setModal(null); setForm({});
      showToast('Subject assigned to branch & semester!');
      loadBranchSubjects(filterBranch, filterSemester);
    } catch (e) { showToast(e.message, 'error'); }
  };

  const handleAssignFacultySubject = async (e) => {
    e.preventDefault();
    try {
      await assignFacultySubject({ facultyId: +form.facultyId, subjectId: +form.subjectId, branchId: +form.branchId, semesterId: +form.semesterId });
      setModal(null); setForm({});
      showToast('Subject assigned to faculty!');
    } catch (e) { showToast(e.message, 'error'); }
  };

  const tabs = [
    { key: 'branches', label: 'Branches' },
    { key: 'semesters', label: 'Semesters' },
    { key: 'subjects', label: 'Subjects' },
    { key: 'branch-subjects', label: 'Branch Subjects' },
    { key: 'faculty-subjects', label: 'Faculty Subjects' },
  ];

  const addLabel = {
    branches: 'Branch',
    semesters: 'Semester',
    subjects: 'Subject',
    'branch-subjects': 'Assign Subject',
    'faculty-subjects': 'Assign to Faculty',
  };

  return (
    <div className="animate-fade-in">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <PageHeader
        title="Academic Setup"
        subtitle="Manage branches, semesters, subjects and assignments"
        action={
          <button className="btn btn-primary" onClick={() => { setModal(tab); setForm({}); }}>
            <Plus size={18} style={{ marginRight: '0.5rem' }} />
            {addLabel[tab] || 'Add'}
          </button>
        }
      />

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', overflowX: 'auto' }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            style={{
              padding: '0.75rem 1.25rem', background: 'none', border: 'none', whiteSpace: 'nowrap',
              color: tab === t.key ? 'var(--primary-color)' : 'var(--text-secondary)',
              borderBottom: tab === t.key ? '2px solid var(--primary-color)' : '2px solid transparent',
              cursor: 'pointer', fontWeight: 600, transition: 'all 0.2s', fontSize: '0.95rem'
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Branch-Subjects filter */}
      {tab === 'branch-subjects' && (
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
          <div style={{ flex: 1 }}>
            <select value={filterBranch} onChange={e => setFilterBranch(e.target.value)} style={{ width: '100%' }}>
              <option value="">-- Filter by Branch --</option>
              {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <select value={filterSemester} onChange={e => setFilterSemester(e.target.value)} style={{ width: '100%' }}>
              <option value="">-- Filter by Semester --</option>
              {semesters.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        </div>
      )}

      <div className="glass-panel" style={{ padding: '0' }}>
        {loading ? <Spinner /> : (
          <>
            {tab === 'branches' && (
              <Table
                columns={[
                  { key: 'id', label: 'ID' },
                  { key: 'name', label: 'Branch Name' },
                  { key: 'code', label: 'Code' },
                  { key: 'active', label: 'Status', render: r => <span style={{ color: r.active ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>{r.active ? 'Active' : 'Inactive'}</span> },
                ]}
                data={branches}
                actions={(row) => [
                  <button key="del" onClick={() => handleDeleteBranch(row.id)} style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', border: 'none', padding: '0.4rem 0.75rem', borderRadius: '6px', cursor: 'pointer' }}>
                    <Trash2 size={14} />
                  </button>
                ]}
              />
            )}
            {tab === 'semesters' && (
              <Table
                columns={[
                  { key: 'id', label: 'ID' },
                  { key: 'semesterNumber', label: 'Number' },
                  { key: 'name', label: 'Semester Name' },
                  { key: 'active', label: 'Status', render: r => <span style={{ color: r.active ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>{r.active ? 'Active' : 'Inactive'}</span> },
                ]}
                data={semesters}
                actions={(row) => [
                  <button key="del" onClick={() => handleDeleteSemester(row.id)} style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', border: 'none', padding: '0.4rem 0.75rem', borderRadius: '6px', cursor: 'pointer' }}><Trash2 size={14} /></button>
                ]}
              />
            )}
            {tab === 'subjects' && (
              <Table
                columns={[
                  { key: 'id', label: 'ID' },
                  { key: 'name', label: 'Subject Name' },
                  { key: 'code', label: 'Code' },
                  { key: 'credits', label: 'Credits' },
                ]}
                data={subjects}
                actions={(row) => [
                  <button key="del" onClick={() => handleDeleteSubject(row.id)} style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', border: 'none', padding: '0.4rem 0.75rem', borderRadius: '6px', cursor: 'pointer' }}><Trash2 size={14} /></button>
                ]}
              />
            )}
            {tab === 'branch-subjects' && (
              <>
                {!filterBranch || !filterSemester ? (
                  <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <Link size={32} style={{ marginBottom: '1rem', opacity: 0.4 }} />
                    <p>Select a branch and semester above to view assigned subjects.</p>
                  </div>
                ) : (
                  <Table
                    columns={[
                      { key: 'id', label: 'ID' },
                      { key: 'subject', label: 'Subject', render: r => r.subject?.name || '—' },
                      { key: 'code', label: 'Code', render: r => r.subject?.code || '—' },
                      { key: 'credits', label: 'Credits', render: r => r.subject?.credits || '—' },
                    ]}
                    data={branchSubjects}
                  />
                )}
              </>
            )}
            {tab === 'faculty-subjects' && (
              <Table
                columns={[
                  { key: 'faculty', label: 'Faculty', render: r => r.faculty?.employeeId ? `Employee ${r.faculty.employeeId}` : `ID ${r.faculty?.id || '—'}` },
                  { key: 'subject', label: 'Subject', render: r => r.subject?.name || '—' },
                  { key: 'branch', label: 'Branch', render: r => r.branch?.name || '—' },
                  { key: 'semester', label: 'Semester', render: r => r.semester?.name || '—' },
                ]}
                data={facultySubjects}
              />
            )}
          </>
        )}
      </div>

      {/* Modals */}
      {modal === 'branches' && (
        <Modal title="Add Branch" onClose={() => setModal(null)}>
          <form onSubmit={handleCreateBranch}>
            <div className="input-group"><label>Branch Name</label><input required value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Computer Science Engineering" /></div>
            <div className="input-group"><label>Code</label><input required value={form.code || ''} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="e.g. CSE" /></div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Branch</button>
          </form>
        </Modal>
      )}

      {modal === 'semesters' && (
        <Modal title="Add Semester" onClose={() => setModal(null)}>
          <form onSubmit={handleCreateSemester}>
            <div className="input-group"><label>Semester Number</label><input required type="number" min="1" max="12" value={form.semesterNumber || ''} onChange={e => setForm({ ...form, semesterNumber: e.target.value })} placeholder="e.g. 1" /></div>
            <div className="input-group"><label>Name</label><input required value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Semester 1" /></div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Semester</button>
          </form>
        </Modal>
      )}

      {modal === 'subjects' && (
        <Modal title="Add Subject" onClose={() => setModal(null)}>
          <form onSubmit={handleCreateSubject}>
            <div className="input-group"><label>Subject Name</label><input required value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Data Structures" /></div>
            <div className="input-group"><label>Code</label><input required value={form.code || ''} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="e.g. CS301" /></div>
            <div className="input-group"><label>Credits</label><input required type="number" min="1" max="10" value={form.credits || ''} onChange={e => setForm({ ...form, credits: e.target.value })} placeholder="e.g. 4" /></div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Subject</button>
          </form>
        </Modal>
      )}

      {modal === 'branch-subjects' && (
        <Modal title="Assign Subject to Branch & Semester" onClose={() => setModal(null)}>
          <form onSubmit={handleAssignBranchSubject}>
            <div className="input-group">
              <label>Branch</label>
              <select required value={form.branchId || ''} onChange={e => setForm({ ...form, branchId: e.target.value })}>
                <option value="">-- Select Branch --</option>
                {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label>Semester</label>
              <select required value={form.semesterId || ''} onChange={e => setForm({ ...form, semesterId: e.target.value })}>
                <option value="">-- Select Semester --</option>
                {semesters.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label>Subject</label>
              <select required value={form.subjectId || ''} onChange={e => setForm({ ...form, subjectId: e.target.value })}>
                <option value="">-- Select Subject --</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Assign Subject</button>
          </form>
        </Modal>
      )}

      {modal === 'faculty-subjects' && (
        <Modal title="Assign Subject to Faculty" onClose={() => setModal(null)}>
          <form onSubmit={handleAssignFacultySubject}>
            <div className="input-group">
              <label>Faculty</label>
              <select required value={form.facultyId || ''} onChange={e => setForm({ ...form, facultyId: e.target.value })}>
                <option value="">-- Select Faculty --</option>
                {faculty.map(f => <option key={f.id} value={f.id}>ID: {f.id} — Employee {f.employeeId} ({f.branch?.name})</option>)}
              </select>
            </div>
            <div className="input-group">
              <label>Branch</label>
              <select required value={form.branchId || ''} onChange={e => setForm({ ...form, branchId: e.target.value })}>
                <option value="">-- Select Branch --</option>
                {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label>Semester</label>
              <select required value={form.semesterId || ''} onChange={e => setForm({ ...form, semesterId: e.target.value })}>
                <option value="">-- Select Semester --</option>
                {semesters.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label>Subject</label>
              <select required value={form.subjectId || ''} onChange={e => setForm({ ...form, subjectId: e.target.value })}>
                <option value="">-- Select Subject --</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Assign to Faculty</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
