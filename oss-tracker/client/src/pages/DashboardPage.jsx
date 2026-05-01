import { useEffect, useState } from 'react';
import { GitCommit, GitPullRequest, AlertCircle, GitBranch, RefreshCw } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, CartesianGrid
} from 'recharts';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import PageHeader from '../components/PageHeader';
import styles from './DashboardPage.module.css';

const COLORS = ['#2ea043', '#58a6ff', '#a371f7', '#d29922', '#f85149', '#e3b341'];
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/github/stats');
      setStats(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      await api.post('/github/sync');
      await fetchStats();
    } finally {
      setSyncing(false);
    }
  };

  const monthlyData = stats?.activityByMonth?.map(m => ({
    name: MONTHS[m._id.month - 1],
    activity: m.count,
  })) || [];

  const langData = Object.entries(stats?.languages || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({ name, count }));

  const activityTypeData = stats?.activityByType?.map(t => ({
    name: t._id,
    value: t.count,
  })) || [];

  if (loading) {
    return (
      <div className={styles.loading}>
        <RefreshCw size={20} className="animate-spin" />
        <span>Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <PageHeader
        title={`Welcome back, ${user?.name?.split(' ')[0] || user?.username}`}
        sub="Here's an overview of your open-source contributions"
        action={
          <button className={styles.syncBtn} onClick={handleSync} disabled={syncing}>
            <RefreshCw size={13} className={syncing ? 'animate-spin' : ''} />
            {syncing ? 'Syncing...' : 'Sync Now'}
          </button>
        }
      />

      {/* Stat cards */}
      <div className={styles.statsGrid}>
        <StatCard icon={GitCommit} label="Total Commits" value={stats?.totalCommits?.toLocaleString()} color="accent" />
        <StatCard icon={GitPullRequest} label="Pull Requests" value={stats?.totalPRs?.toLocaleString()} color="green" />
        <StatCard icon={AlertCircle} label="Issues Filed" value={stats?.totalIssues?.toLocaleString()} color="orange" />
        <StatCard icon={GitBranch} label="Repositories" value={stats?.totalRepos?.toLocaleString()} color="blue" />
      </div>

      {/* Charts row */}
      <div className={styles.chartsRow}>
        {/* Activity over months */}
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Activity - Last 6 Months</h3>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2ea043" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#2ea043" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 12 }}
                  cursor={{ stroke: 'var(--border-2)' }}
                />
                <Area type="monotone" dataKey="activity" stroke="#2ea043" fill="url(#actGrad)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </div>

        {/* Activity type breakdown */}
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Activity by Type</h3>
          {activityTypeData.length > 0 ? (
            <div className={styles.pieRow}>
              <ResponsiveContainer width="60%" height={180}>
                <PieChart>
                  <Pie data={activityTypeData} dataKey="value" cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3}>
                    {activityTypeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className={styles.legend}>
                {activityTypeData.map((d, i) => (
                  <div key={d.name} className={styles.legendItem}>
                    <span className={styles.legendDot} style={{ background: COLORS[i % COLORS.length] }} />
                    <span className={styles.legendLabel}>{d.name}</span>
                    <span className={styles.legendVal}>{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <EmptyChart />}
        </div>
      </div>

      {/* Languages bar */}
      <div className={styles.chartCard}>
        <h3 className={styles.chartTitle}>Top Languages</h3>
        {langData.length > 0 ? (
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={langData} layout="vertical">
              <XAxis type="number" tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fill: 'var(--text-2)', fontSize: 12 }} axisLine={false} tickLine={false} width={80} />
              <Tooltip contentStyle={{ background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 12 }} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {langData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : <EmptyChart label="Sync to load language data" />}
      </div>

      {!stats?.totalCommits && (
        <div className={styles.emptyBanner}>
          <span>No data yet. Click <strong>Sync Now</strong> to fetch your GitHub contributions.</span>
        </div>
      )}
    </div>
  );
}

function EmptyChart({ label = 'No data yet - sync your GitHub' }) {
  return (
    <div style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', fontSize: 13, fontFamily: 'var(--font-mono)' }}>
      {label}
    </div>
  );
}
