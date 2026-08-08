const API_BASE_URL = '';

export const normalizeRole = (role) => {
  const value = typeof role === 'object' && role !== null ? role.name : role;
  return String(value || '').replace(/^ROLE_/, '').toUpperCase();
};

export const currentRole = () => normalizeRole(localStorage.getItem('role'));

export const userRole = (user) => normalizeRole(user?.role);

const authFetch = async (url, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${url}`, { ...options, headers });

  if (response.status === 401) {
    localStorage.clear();
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  if (!response.ok) {
    const err = await response.text();
    throw new Error(err || 'Request failed');
  }

  const text = await response.text();
  return text ? JSON.parse(text) : null;
};

// Auth
export const login = async (username, password) => {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!response.ok) throw new Error('Invalid credentials');
  const data = await response.json();
  localStorage.setItem('token', data.token);
  localStorage.setItem('role', data.role);
  localStorage.setItem('userId', data.userId);
  return data;
};

export const logout = () => localStorage.clear();

// Users
export const getUsers = () => authFetch('/api/auth/users');
export const registerUser = (data) => authFetch('/api/auth/users', { method: 'POST', body: JSON.stringify(data) });
export const deleteUser = (id) => authFetch(`/api/auth/users/${id}`, { method: 'DELETE' });

// Branches
export const getBranches = () => authFetch('/api/academic/branches');
export const createBranch = (data) => authFetch('/api/academic/branches', { method: 'POST', body: JSON.stringify(data) });
export const updateBranch = (id, data) => authFetch(`/api/academic/branches/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteBranch = (id) => authFetch(`/api/academic/branches/${id}`, { method: 'DELETE' });

// Semesters
export const getSemesters = () => authFetch('/api/academic/semesters');
export const createSemester = (data) => authFetch('/api/academic/semesters', { method: 'POST', body: JSON.stringify(data) });
export const deleteSemester = (id) => authFetch(`/api/academic/semesters/${id}`, { method: 'DELETE' });

// Subjects
export const getSubjects = () => authFetch('/api/academic/subjects');
export const createSubject = (data) => authFetch('/api/academic/subjects', { method: 'POST', body: JSON.stringify(data) });
export const deleteSubject = (id) => authFetch(`/api/academic/subjects/${id}`, { method: 'DELETE' });

// Students
export const getStudents = () => authFetch('/api/academic/students');
export const createStudent = (data) => authFetch('/api/academic/students', { method: 'POST', body: JSON.stringify(data) });

// Faculty
export const getFaculty = () => authFetch('/api/academic/faculty');
export const createFaculty = (data) => authFetch('/api/academic/faculty', { method: 'POST', body: JSON.stringify(data) });

// Branch Subjects
export const getBranchSubjects = (branchId, semesterId) =>
  authFetch(`/api/academic/branch-subjects?branchId=${branchId}&semesterId=${semesterId}`);
export const assignBranchSubject = (data) =>
  authFetch('/api/academic/branch-subjects', { method: 'POST', body: JSON.stringify(data) });

// Faculty Subjects
export const getFacultySubjects = () => authFetch('/api/academic/faculty-subjects');
export const assignFacultySubject = (data) =>
  authFetch('/api/academic/faculty-subjects', { method: 'POST', body: JSON.stringify(data) });

// Assignments
export const getAssignments = () => authFetch('/api/assignments');
export const createAssignment = (formData) => {
  const token = localStorage.getItem('token');
  return fetch(`${API_BASE_URL}/api/assignments`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  }).then(async r => {
    const payload = await r.json().catch(() => null);
    if (!r.ok) throw new Error(payload?.message || payload?.error || 'Assignment creation failed');
    return payload;
  });
};
export const getStudentAssignments = () => authFetch('/api/assignments');
export const submitAssignment = (assignmentId, formData) => {
  const token = localStorage.getItem('token');
  return fetch(`${API_BASE_URL}/api/assignments/${assignmentId}/submissions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  }).then(async r => {
    const payload = await r.json().catch(() => null);
    if (!r.ok) throw new Error(payload?.message || payload?.error || 'Assignment submission failed');
    return payload;
  });
};

// Notes
export const getNotes = () => authFetch('/api/assignments/notes');
export const createNote = (formData) => {
  const token = localStorage.getItem('token');
  return fetch(`${API_BASE_URL}/api/assignments/notes`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  }).then(async r => {
    const payload = await r.json().catch(() => null);
    if (!r.ok) throw new Error(payload?.message || payload?.error || 'Note upload failed');
    return payload;
  });
};
export const getStudentNotes = () => authFetch('/api/assignments/notes');

// Notices
export const getNotices = () => authFetch('/api/notices');
export const createNotice = (data) => authFetch('/api/notices', { method: 'POST', body: JSON.stringify(data) });
export const deleteNotice = (id) => authFetch(`/api/notices/${id}`, { method: 'DELETE' });
