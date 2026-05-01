import { useEffect, useState } from 'react';
import { GitCommit, GitPullRequest, AlertCircle, GitFork, Star, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import api from '../utils/api';
import PageHeader from '../components/PageHeader';
import styles from './ActivityPage.module.css';

const TYPE_META = {
  commit:       { icon: GitCommit,      color: 'accent',  label: 'Commit' },
  pull_request: { icon: GitPullRequest, color: 'green',   label: 'Pull Request' },
  issue:        { icon: AlertCircle,    color: 'orange',  label: 'Issue' },
  fork:         { icon: GitFork,        color: 'blue',    label: 'Fork' },
  star:         { icon: Star,           color: 'yellow',  label: 'Star' },
  review:       { icon: GitPullRequest, color: 'accent',  label: 'Review' },
};

export default function ActivityPage() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, [page, typeFilter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 25 };
      if (typeFilter) params.type = typeFilter;
      const res = await api.get('/github/activity', { params });
      setLogs(res.data.logs);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (d) => {
    const date = new Date(d);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (d) => new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const groupedLogs = logs.reduce((acc, log) => {
    const key = formatDate(log.date);
    if (!acc[key]) acc[key] = [];
    acc[key].push(log);
    return acc;
  }, {});

  return (
    <div className={styles.page}>
      <PageHeader title="Activity Log" sub={`${total} events tracked`} />

      {/* Type filters */}
      <div className={styles.filters}>
        <button className={`${styles.filterBtn} ${!typeFilter ? styles.active : ''}`} onClick={() => { setTypeFilter(''); setPage(1); }}>
          All
        </button>
        {Object.entries(TYPE_META).map(([key, { label }]) => (
          <button key={key} className={`${styles.filterBtn} ${typeFilter === key ? styles.active : ''}`} onClick={() => { setTypeFilter(key); setPage(1); }}>
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className={styles.empty}>Loading activity...</div>
      ) : logs.length === 0 ? (
        <div className={styles.empty}>No activity found. Sync your GitHub data.</div>
      ) : (
        <div className={styles.timeline}>
          {Object.entries(groupedLogs).map(([date, items]) => (
            <div key={date} className={styles.dayGroup}>
              <div className={styles.dayLabel}>{date}</div>
              <div className={styles.events}>
                {items.map(log => {
                  const meta = TYPE_META[log.type] || TYPE_META.commit;
                  const Icon = meta.icon;
                  return (
                    <div key={log._id} className={styles.event}>
                      <div className={`${styles.eventIcon} ${styles[meta.color]}`}>
                        <Icon size={13} />
                      </div>
                      <div className={styles.eventBody}>
                        <div className={styles.eventTop}>
                          <span className={styles.eventType}>{meta.label}</span>
                          <span className={styles.eventRepo}>{log.repoName}</span>
                          {log.url && (
                            <a href={log.url} target="_blank" rel="noreferrer" className={styles.eventLink}>
                              <ExternalLink size={11} />
                            </a>
                          )}
                        </div>
                        {log.title && <p className={styles.eventTitle}>{log.title}</p>}
                      </div>
                      <span className={styles.eventTime}>{formatTime(log.date)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className={styles.pagination}>
          <button className={styles.pageBtn} onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
            <ChevronLeft size={14} />
          </button>
          <span className={styles.pageInfo}>Page {page} of {pages}</span>
          <button className={styles.pageBtn} onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}>
            <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
