import React, { useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, BookOpen, GraduationCap,
  Bell, FileText, LogOut, ChevronRight, Menu, X, BookOpenCheck
} from 'lucide-react';
import { logout, currentRole } from '../api/client';

import Overview from './Overview';
import UsersPage from './Users';
import AcademicSetup from './AcademicSetup';
import StudentsPage from './Students';
import FacultyPage from './Faculty';
import AssignmentsPage from './Assignments';
import NotesPage from './Notes';
import NoticesPage from './Notices';

const navConfig = {
  ADMIN: [
    { path: '', label: 'Overview', icon: LayoutDashboard, component: Overview },
    { path: 'users', label: 'Users', icon: Users, component: UsersPage },
    { path: 'academic', label: 'Academic Setup', icon: BookOpen, component: AcademicSetup },
    { path: 'students', label: 'Students', icon: GraduationCap, component: StudentsPage },
    { path: 'faculty', label: 'Faculty', icon: GraduationCap, component: FacultyPage },
    { path: 'assignments', label: 'Assignments', icon: FileText, component: AssignmentsPage },
    { path: 'notes', label: 'Notes', icon: BookOpenCheck, component: NotesPage },
    { path: 'notices', label: 'Notices', icon: Bell, component: NoticesPage },
  ],
  FACULTY: [
    { path: '', label: 'Overview', icon: LayoutDashboard, component: Overview },
    { path: 'assignments', label: 'Assignments', icon: FileText, component: AssignmentsPage },
    { path: 'notes', label: 'Notes', icon: BookOpenCheck, component: NotesPage },
    { path: 'notices', label: 'Notices', icon: Bell, component: NoticesPage },
  ],
  STUDENT: [
    { path: '', label: 'Overview', icon: LayoutDashboard, component: Overview },
    { path: 'assignments', label: 'Assignments', icon: FileText, component: AssignmentsPage },
    { path: 'notes', label: 'Notes', icon: BookOpenCheck, component: NotesPage },
    { path: 'notices', label: 'Notices', icon: Bell, component: NoticesPage },
  ],
};

export default function Dashboard() {
  const navigate = useNavigate();
  // Normalise role: strip "ROLE_" prefix if present (e.g. ROLE_ADMIN → ADMIN)
  const role = currentRole() || 'STUDENT';
  const [activePath, setActivePath] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navItems = navConfig[role] || navConfig.STUDENT;

  const handleNav = (path) => {
    setActivePath(path);
    navigate(`/dashboard/${path}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleColors = { ADMIN: '#f59e0b', FACULTY: '#8b5cf6', STUDENT: '#3b82f6' };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? '260px' : '0',
        minWidth: sidebarOpen ? '260px' : '0',
        overflow: 'hidden',
        background: 'rgba(10, 15, 30, 0.95)',
        backdropFilter: 'blur(20px)',
        borderRight: '1px solid var(--border-color)',
        display: 'flex', flexDirection: 'column',
        transition: 'all 0.3s ease',
        position: 'relative',
        zIndex: 10,
      }}>
        {/* Logo */}
        <div style={{ padding: '1.5rem 1.75rem', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            CampusConnect
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
            <span style={{
              padding: '0.15rem 0.6rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 700,
              background: `${roleColors[role]}22`, color: roleColors[role]
            }}>{role}</span>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '1rem 0', overflowY: 'auto' }}>
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activePath === item.path;
            return (
              <button key={item.path} onClick={() => handleNav(item.path)}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: '0.85rem',
                  padding: '0.85rem 1.75rem', background: isActive ? 'rgba(59,130,246,0.12)' : 'none',
                  border: 'none', borderLeft: isActive ? '3px solid #3b82f6' : '3px solid transparent',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer', textAlign: 'left', fontSize: '0.95rem', fontWeight: isActive ? 600 : 400,
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = 'var(--text-primary)'; } }}
                onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--text-secondary)'; } }}
              >
                <Icon size={18} /> {item.label}
                {isActive && <ChevronRight size={14} style={{ marginLeft: 'auto' }} />}
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--border-color)' }}>
          <button onClick={handleLogout} style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem',
            padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
            borderRadius: '8px', color: '#ef4444', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600
          }}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Topbar */}
        <header style={{
          padding: '1rem 1.5rem', background: 'rgba(10,15,30,0.8)', backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '1rem'
        }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '0.25rem' }}>
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {navItems.find(n => n.path === activePath)?.label || 'Overview'}
          </span>
        </header>

        {/* Content */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '2rem' }}>
          <Routes>
            <Route index element={<Overview />} />
            {navItems.filter(i => i.path).map(item => (
              <Route key={item.path} path={item.path} element={<item.component />} />
            ))}
          </Routes>
        </main>
      </div>
    </div>
  );
}
