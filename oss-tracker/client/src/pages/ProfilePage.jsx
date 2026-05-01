import { useAuth } from '../context/AuthContext';
import { Github, MapPin, Link, Users, BookOpen, Calendar, Mail } from 'lucide-react';
import styles from './ProfilePage.module.css';

export default function ProfilePage() {
  const { user } = useAuth();

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : null;

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Profile</h1>

      <div className={styles.layout}>
        {/* Left: Profile card */}
        <div className={styles.profileCard}>
          <div className={styles.avatarWrap}>
            <img src={user?.avatarUrl} alt={user?.username} className={styles.avatar} />
            <div className={styles.onlineDot} />
          </div>

          <h2 className={styles.name}>{user?.name || user?.username}</h2>
          <span className={styles.handle}>@{user?.username}</span>

          {user?.bio && <p className={styles.bio}>{user.bio}</p>}

          <div className={styles.metaList}>
            {user?.location && (
              <div className={styles.metaItem}>
                <MapPin size={13} />
                <span>{user.location}</span>
              </div>
            )}
            {user?.email && (
              <div className={styles.metaItem}>
                <Mail size={13} />
                <span>{user.email}</span>
              </div>
            )}
            {user?.profileUrl && (
              <div className={styles.metaItem}>
                <Link size={13} />
                <a href={user.profileUrl} target="_blank" rel="noreferrer" className={styles.profileLink}>
                  View on GitHub
                </a>
              </div>
            )}
            {joinedDate && (
              <div className={styles.metaItem}>
                <Calendar size={13} />
                <span>Joined {joinedDate}</span>
              </div>
            )}
          </div>

          <a href={user?.profileUrl} target="_blank" rel="noreferrer" className={styles.githubBtn}>
            <Github size={15} />
            Open GitHub Profile
          </a>
        </div>

        {/* Right: Stats */}
        <div className={styles.statsSection}>
          <h3 className={styles.sectionTitle}>GitHub Stats</h3>
          <div className={styles.statsGrid}>
            <StatBox icon={BookOpen} label="Public Repos" value={user?.publicRepos ?? '—'} color="accent" />
            <StatBox icon={Users} label="Followers" value={user?.followers ?? '—'} color="green" />
            <StatBox icon={Users} label="Following" value={user?.following ?? '—'} color="blue" />
          </div>

          <div className={styles.infoCard}>
            <h4 className={styles.infoTitle}>About This Account</h4>
            <div className={styles.infoRows}>
              <InfoRow label="GitHub ID" value={user?.githubId} mono />
              <InfoRow label="Username" value={user?.username} mono />
              <InfoRow label="Last Synced" value={user?.lastSynced ? new Date(user.lastSynced).toLocaleString() : 'Never'} />
              <InfoRow label="Account Created" value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'} />
            </div>
          </div>

          <div className={styles.scopeCard}>
            <h4 className={styles.scopeTitle}>OAuth Permissions</h4>
            <p className={styles.scopeDesc}>This app has been granted the following GitHub scopes:</p>
            <div className={styles.scopes}>
              {['repo (read)', 'user (read)', 'read:org'].map(s => (
                <span key={s} className={styles.scope}>{s}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatBox({ icon: Icon, label, value, color }) {
  return (
    <div className={`${styles.statBox} ${styles[color]}`}>
      <Icon size={16} />
      <span className={styles.statValue}>{value}</span>
      <span className={styles.statLabel}>{label}</span>
    </div>
  );
}

function InfoRow({ label, value, mono }) {
  return (
    <div className={styles.infoRow}>
      <span className={styles.infoLabel}>{label}</span>
      <span className={`${styles.infoValue} ${mono ? styles.mono : ''}`}>{value}</span>
    </div>
  );
}
