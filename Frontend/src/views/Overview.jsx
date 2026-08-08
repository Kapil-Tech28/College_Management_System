import React, { useState, useEffect } from 'react';
import { Users, BookOpen, GraduationCap, Bell, TrendingUp, Calendar } from 'lucide-react';
import { getStudents, getFaculty, getBranches, getSemesters, getNotices, getAssignments, currentRole } from '../api/client';
import { Spinner } from '../components/shared';

const StatCard = ({ icon: Icon, label, value, color, subtitle }) => (
  <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
    <div style={{ width: 56, height: 56, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${color}22`, color, flexShrink: 0 }}>
      <Icon size={26} />
    </div>
    <div>
      <div style={{ fontSize: '2rem', fontWeight: 700, lineHeight: 1 }}>{value ?? '—'}</div>
      <div style={{ fontWeight: 600, marginTop: '0.25rem' }}>{label}</div>
      {subtitle && <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{subtitle}</div>}
    </div>
  </div>
);

export default function Overview() {
  const role = currentRole();
  const [stats, setStats] = useState({});
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        if (role === 'ADMIN') {
          const [students, faculty, branches, semesters, noticeList, assignments] = await Promise.all([
            getStudents(), getFaculty(), getBranches(), getSemesters(), getNotices(), getAssignments()
          ]);
          setStats({
            students: students?.length ?? 0,
            faculty: faculty?.length ?? 0,
            branches: branches?.length ?? 0,
            semesters: semesters?.length ?? 0,
            assignments: assignments?.length ?? 0,
          });
          setNotices((noticeList || []).slice(0, 3));
        } else {
          const noticeList = await getNotices();
          setNotices((noticeList || []).slice(0, 3));
        }
      } catch {}
      setLoading(false);
    };
    load();
  }, [role]);

  if (loading) return <Spinner />;

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h2>Dashboard Overview</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Welcome to CampusConnect — your academic management hub</p>
      </div>

      {role === 'ADMIN' && (
        <div className="grid-cards" style={{ marginBottom: '2rem' }}>
          <StatCard icon={Users} label="Students" value={stats.students} color="#3b82f6" subtitle="Enrolled students" />
          <StatCard icon={GraduationCap} label="Faculty" value={stats.faculty} color="#8b5cf6" subtitle="Teaching staff" />
          <StatCard icon={BookOpen} label="Branches" value={stats.branches} color="#10b981" subtitle="Academic programs" />
          <StatCard icon={Calendar} label="Semesters" value={stats.semesters} color="#f59e0b" subtitle="Configured semesters" />
          <StatCard icon={TrendingUp} label="Assignments" value={stats.assignments} color="#ef4444" subtitle="Total assignments" />
        </div>
      )}

      {/* Recent Notices */}
      <div>
        <h3 style={{ marginBottom: '1rem' }}>Recent Notices</h3>
        {notices.length === 0 ? (
          <div className="glass-panel" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
            <Bell size={36} style={{ opacity: 0.3 }} />
            <p style={{ marginTop: '0.75rem' }}>No notices available.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {notices.map(n => (
              <div key={n.id} className="glass-panel" style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{n.title}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{n.content?.substring(0, 80)}...</div>
                </div>
                <Bell size={18} style={{ color: 'var(--primary-color)', flexShrink: 0, marginLeft: '1rem' }} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
