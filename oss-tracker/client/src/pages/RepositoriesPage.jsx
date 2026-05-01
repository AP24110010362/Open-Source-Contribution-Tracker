import { useEffect, useState } from 'react';
import { Star, GitFork, Globe, Lock, ExternalLink, Search } from 'lucide-react';
import api from '../utils/api';
import PageHeader from '../components/PageHeader';
import styles from './RepositoriesPage.module.css';

const LANGS = ['All', 'JavaScript', 'TypeScript', 'Python', 'Java', 'Go', 'Rust', 'C++', 'Other'];

export default function RepositoriesPage() {
  const [repos, setRepos] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [lang, setLang] = useState('All');

  useEffect(() => { fetchRepos(); }, []);

  useEffect(() => {
    let data = repos;
    if (search) data = data.filter(r => r.repoName.toLowerCase().includes(search.toLowerCase()) || r.description?.toLowerCase().includes(search.toLowerCase()));
    if (lang !== 'All') {
      if (lang === 'Other') data = data.filter(r => !LANGS.slice(1, -1).includes(r.language));
      else data = data.filter(r => r.language === lang);
    }
    setFiltered(data);
  }, [repos, search, lang]);

  const fetchRepos = async () => {
    try {
      const res = await api.get('/github/repos');
      setRepos(res.data);
      setFiltered(res.data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader title="Repositories" sub={`${repos.length} repositories tracked`} />

      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <Search size={14} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            placeholder="Search repositories..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className={styles.langFilters}>
          {LANGS.map(l => (
            <button key={l} className={`${styles.langBtn} ${lang === l ? styles.active : ''}`} onClick={() => setLang(l)}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className={styles.empty}>Loading repositories...</div>
      ) : filtered.length === 0 ? (
        <div className={styles.empty}>No repositories found. Sync your GitHub data first.</div>
      ) : (
        <div className={styles.grid}>
          {filtered.map(repo => (
            <RepoCard key={repo._id} repo={repo} />
          ))}
        </div>
      )}
    </div>
  );
}

function RepoCard({ repo }) {
  const timeAgo = (d) => {
    if (!d) return '';
    const diff = Date.now() - new Date(d);
    const days = Math.floor(diff / 86400000);
    if (days < 1) return 'today';
    if (days < 30) return `${days}d ago`;
    if (days < 365) return `${Math.floor(days / 30)}mo ago`;
    return `${Math.floor(days / 365)}y ago`;
  };

  return (
    <div className={styles.card}>
      <div className={styles.cardTop}>
        <div className={styles.repoName}>
          {repo.isPrivate ? <Lock size={12} className={styles.lockIcon} /> : <Globe size={12} className={styles.globeIcon} />}
          <span>{repo.repoName}</span>
          {repo.isFork && <span className={styles.forkBadge}>fork</span>}
        </div>
        <a href={repo.repoUrl} target="_blank" rel="noreferrer" className={styles.extLink}>
          <ExternalLink size={13} />
        </a>
      </div>

      {repo.description && <p className={styles.desc}>{repo.description}</p>}

      <div className={styles.cardBottom}>
        <div className={styles.meta}>
          {repo.language && (
            <span className={styles.lang}>
              <span className={styles.langDot} />
              {repo.language}
            </span>
          )}
          <span className={styles.metaItem}><Star size={11} /> {repo.starsCount}</span>
          <span className={styles.metaItem}><GitFork size={11} /> {repo.forksCount}</span>
        </div>
        <span className={styles.time}>{timeAgo(repo.pushedAt)}</span>
      </div>
    </div>
  );
}
