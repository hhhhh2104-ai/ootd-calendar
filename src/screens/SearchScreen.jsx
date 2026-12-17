// 일정 검색: 구글 캘린더 전체 기간에서 찾고, 그날 착용샷과 함께 보여준다
import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../components/Icon.jsx';
import PhotoImg from '../components/PhotoImg.jsx';
import { TopBar } from '../components/ui.jsx';
import { useStore, searchCalendar, requireConnection, friendlyError } from '../store.js';
import { goBack, navigate } from '../router.js';
import { groupPhotosByDate } from '../lib/data.js';
import { formatKoreanDate } from '../lib/dates.js';

// 상세 화면에 갔다가 돌아와도 결과가 남아 있게 한다
let last = { query: '', results: null };

export default function SearchScreen() {
  const { data } = useStore();
  const [query, setQuery] = useState(last.query);
  const [st, setSt] = useState(last.results ? { status: 'ok', results: last.results } : { status: 'idle' });
  const inputRef = useRef(null);
  const byDate = useMemo(() => groupPhotosByDate(data), [data]);

  useEffect(() => {
    if (!last.results) inputRef.current?.focus();
  }, []);

  const run = async (e) => {
    e?.preventDefault();
    const q = query.trim();
    if (!q) return;
    inputRef.current?.blur();
    if (!(await requireConnection())) return;
    setSt({ status: 'loading' });
    try {
      const results = await searchCalendar(q);
      last = { query: q, results };
      setSt({ status: 'ok', results });
    } catch (err) {
      setSt({ status: 'error', message: friendlyError(err) });
    }
  };

  return (
    <div className="screen search">
      <TopBar title="일정 검색" onBack={() => goBack()} />
      <form className="search-bar" onSubmit={run}>
        <input
          ref={inputRef}
          type="search"
          enterKeyHint="search"
          placeholder="예: 회식, 우가, 결혼식"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" className="icon-btn" aria-label="검색" disabled={!query.trim()}>
          <Icon name="search" size={22} />
        </button>
      </form>

      {st.status === 'loading' && <p className="hint">찾는 중…</p>}
      {st.status === 'error' && <p className="hint">{st.message}</p>}
      {st.status === 'ok' && (
        <>
          <p className="hint">{st.results.length ? `${st.results.length}개 찾았어요` : '찾은 일정이 없어요'}</p>
          <ul className="search-list">
            {st.results.map((r) => {
              const photo = byDate.get(r.date)?.[0];
              return (
                <li key={`${r.id}-${r.date}`}>
                  <button className="search-item" onClick={() => navigate(`/day/${r.date}`)}>
                    <div className="search-thumb">
                      {photo ? (
                        <PhotoImg fileId={photo.thumbId || photo.fileId} />
                      ) : (
                        <span className="no-photo">사진 없음</span>
                      )}
                    </div>
                    <div className="search-meta">
                      <span className="search-date">{formatKoreanDate(r.date)}</span>
                      <span className="search-title">{r.title}</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
