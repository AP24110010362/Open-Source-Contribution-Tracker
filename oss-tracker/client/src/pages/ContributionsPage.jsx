import { useEffect, useState } from 'react';
import { GitCommit, GitPullRequest, AlertCircle, ExternalLink } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import api from '../utils/api';
import PageHeader from '../components/PageHeader';
import styles from './ContributionsPage.module.css';

export default function ContributionsPage() {
  const [contributions, setContributions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('commits');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await api.get('/github/contributions');
      setContributions(res.data);
    } finally {
      setLoading(false);
    }
  };

  const sorted = [...contributions].sort((a, b) => b[sort] - a[sort]).slice(0, 50);
  const chartData = sorted.slice(0, 10).map(c => ({
    name: c.repoFullName.split('/')[1] || c.repoFullName,
    commits: c.commits,
    prs: c.pullRequests,
    issues: c.issues,
  }));

  return (
    <div className={styles.page}>
      <PageHeader title="Contributions" sub="Your contribution breakdown by repository" />

      {/* Sort tabs */}
      <div className={styles.tabs}>
        {['commits', 'pullRequests', 'issues'].map(k => (
          <button key={k} className={`${styles.tab} ${sort === k ? styles.active : ''}`} onClick={() => setSort(k)}>
            {k === 'commits' ? 'By Commits' : k === 'pullRequests' ? 'By PRs' : 'By Issues'}
          </button>
        ))}
      </div>

      {/* Top repos chart */}
      {chartData.length > 0 && (
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Top 10 Repositories by {sort === 'commits' ? 'Commits' : sort === 'pullRequests' ? 'PRs' : 'Issues'}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <XAxis dataKey="name" tick={{ fill: 'var(--text-3)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 12 }} />
              <Bar dataKey={sort === 'pullRequests' ? 'prs' : sort} radius={[4, 4, 0, 0]}>
                {chartData.map((_, i) => <Cell key={i} fill={i === 0 ? '#2ea043' : '#30363d'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className={styles.empty}>Loading contributions...</div>
      ) : sorted.length === 0 ? (
        <div className={styles.empty}>No contribution data. Sync your GitHub first.</div>
      ) : (
        <div className={styles.table}>
          <div className={styles.tableHeader}>
            <span>Repository</span>
            <span><GitCommit size={12} /> Commits</span>
            <span><GitPullRequest size={12} /> PRs</span>
            <span><AlertCircle size={12} /> Issues</span>
            <span>Last Updated</span>
          </div>
          {sorted.map(c => (
            <div key={c._id} className={styles.tableRow}>
              <span className={styles.repoName}>
                <a href={`https://github.com/${c.repoFullName}`} target="_blank" rel="noreferrer" className={styles.repoLink}>
                  {c.repoFullName}
                  <ExternalLink size={11} />
                </a>
              </span>
              <span className={`${styles.num} ${styles.accent}`}>{c.commits}</span>
              <span className={`${styles.num} ${styles.green}`}>{c.pullRequests}</span>
              <span className={`${styles.num} ${styles.orange}`}>{c.issues}</span>
              <span className={styles.date}>{c.lastUpdated ? new Date(c.lastUpdated).toLocaleDateString() : '—'}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
