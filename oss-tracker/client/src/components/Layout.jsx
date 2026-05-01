import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, GitBranch, GitPullRequest, Activity, User, LogOut, RefreshCw, Github } from 'lucide-react';
import { useState } from 'react';
import api from '../utils/api';
import styles from './Layout.module.css';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/repositories', icon: GitBranch, label: 'Repositories' },
  { to: '/contributions', icon: GitPullRequest, label: 'Contributions' },
  { to: '/activity', icon: Activity, label: 'Activity' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');

  const handleSync = async () => {
    setSyncing(true);
    setSyncMsg('');
    try {
      const res = await api.post('/github/sync');
      setSyncMsg(`Synced ${res.data.repoCount} repos`);
      setTimeout(() => setSyncMsg(''), 3000);
    } catch {
      setSyncMsg('Sync failed');
      setTimeout(() => setSyncMsg(''), 3000);
    } finally {
      setSyncing(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={styles.shell}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        {/* Brand */}
        <div className={styles.brand}>
          <Github size={20} className={styles.brandIcon} />
          <span className={styles.brandName}>os<span>tracker</span></span>
        </div>

        {/* User mini-card */}
        <div className={styles.userCard}>
          <img src={user?.avatarUrl} alt={user?.username} className={styles.avatar} />
          <div className={styles.userInfo}>
            <span className={styles.userName}>{user?.name || user?.username}</span>
            <span className={styles.userHandle}>@{user?.username}</span>
          </div>
        </div>

        {/* Nav */}
        <nav className={styles.nav}>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
            >
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom actions */}
        <div className={styles.sidebarBottom}>
          <button className={styles.syncBtn} onClick={handleSync} disabled={syncing}>
            <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
            <span>{syncing ? 'Syncing...' : 'Sync GitHub'}</span>
          </button>
          {syncMsg && <p className={styles.syncMsg}>{syncMsg}</p>}
          <button className={styles.logoutBtn} onClick={handleLogout}>
            <LogOut size={14} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
