import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowUp, Moon, Sun, Home, Pencil } from 'lucide-react';
import { chapters, type Section } from '../data/chapters';

const STORAGE_KEY = 'trig-hyper-progress';

function loadProgress(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const arr: string[] = JSON.parse(raw);
      if (Array.isArray(arr)) {
        return new Set(arr);
      }
    }
  } catch {
    // Ignore parse errors, fall through to empty set
  }
  return new Set<string>();
}

function saveProgress(set: Set<string>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    // Ignore storage errors (quota exceeded, etc.)
  }
}

const completedSections = loadProgress();

export function markCompleted(chapter: number, section: number) {
  completedSections.add(`${chapter}-${section}`);
  saveProgress(completedSections);
}

export function isCompleted(chapter: number, section: number): boolean {
  return completedSections.has(`${chapter}-${section}`);
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const t = localStorage.getItem('study-theme');
      if (t === 'dark' || t === 'light') return t;
    } catch { /* ignore */ }
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  });

  useEffect(() => {
    if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    try { localStorage.setItem('study-theme', theme); } catch { /* ignore */ }
  }, [theme]);

  const [, setProgressTick] = useState(0);
  const totalSections = chapters.reduce((n, ch) => n + ch.sections.length, 0);
  const doneCount = chapters.reduce(
    (n, ch) => n + ch.sections.filter((sec) => completedSections.has(`${sec.chapter}-${sec.section}`)).length,
    0,
  );
  const pct = totalSections ? Math.round((doneCount / totalSections) * 100) : 0;

  const resetProgress = () => {
    completedSections.clear();
    saveProgress(completedSections);
    setProgressTick((t) => t + 1);
  };
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentPath = location.pathname;
  const match = currentPath.match(/^\/chapter\/(\d+)\/(\d+)/);
  const currentChapter = match ? parseInt(match[1]) : null;
  const currentSection = match ? parseInt(match[2]) : null;

  const handleNav = (section: Section) => {
    navigate(`/chapter/${section.chapter}/${section.section}`);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-30 h-screen w-64 flex flex-col bg-white border-r border-gray-200 shadow-sm transform transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-4 pt-3.5 flex items-center justify-between gap-2">
          <a
            href="/"
            className="text-xs text-[#4c5f56] hover:underline underline-offset-4 decoration-2 decoration-[#f1d84a]"
          >
            ← study
          </a>
          <span className="flex items-center gap-1">
            <button
              type="button"
              className="theme-btn"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? '切换到浅色' : '切换到深色'}
              title={theme === 'dark' ? '切换到浅色' : '切换到深色'}
            >
              <Moon className="icon-moon" size={15} />
              <Sun className="icon-sun" size={15} />
            </button>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 hover:bg-black/5 rounded" aria-label="关闭目录">
              <X size={18} />
            </button>
          </span>
        </div>

        <div className="px-4 pt-4">
          <h1 className="side-name">三角函数与双曲函数</h1>
          <p className="side-sub">从单位圆走到双曲曲线</p>
          <div className="prog" aria-hidden="true"><i style={{ width: pct + '%' }} /></div>
          <div className="prog-txt">已读 {doneCount} / {totalSections} 节 · {pct}%</div>
        </div>

        <nav className="flex-1 overflow-y-auto sidebar-scroll pb-4 px-3">
          <button
            onClick={() => { navigate('/'); setSidebarOpen(false); }}
            className={`toc-link w-full ${currentPath === '/' ? 'is-active' : ''}`}
            aria-current={currentPath === '/' ? 'true' : undefined}
          >
            <Home size={14} className="flex-none" />
            <span>首页</span>
          </button>

          {chapters.map((ch) => (
            <div key={ch.id} className="toc-group">
              <div className="toc-group-title">{ch.title}</div>
              {ch.sections.map((sec) => {
                const isActive = currentChapter === sec.chapter && currentSection === sec.section;
                const done = isCompleted(sec.chapter, sec.section);
                return (
                  <button
                    key={sec.id}
                    onClick={() => handleNav(sec)}
                    className={`toc-link w-full ${done ? 'is-done' : ''} ${isActive ? 'is-active' : ''}`}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <span className="toc-no">{sec.chapter}-{sec.section}</span>
                    <span className="truncate">{sec.title}</span>
                  </button>
                );
              })}
            </div>
          ))}

          <div className="mt-4 pt-3 border-t border-[#c6d2c6]">
            <button
              onClick={() => { navigate('/practice'); setSidebarOpen(false); }}
              className={`toc-link w-full ${currentPath === '/practice' ? 'is-active' : ''}`}
              aria-current={currentPath === '/practice' ? 'true' : undefined}
            >
              <Pencil size={14} className="flex-none" />
              <span>随堂练习</span>
            </button>
          </div>

          <div className="side-foot">
            <span>进度存在本机浏览器。 </span>
            <button type="button" onClick={resetProgress}>清除进度</button>
          </div>
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Mobile header */}
        <div className="sticky top-0 z-10 lg:hidden bg-white border-b border-gray-200 h-14 flex items-center px-4 shadow-sm">
          <button onClick={() => setSidebarOpen(true)} className="p-1.5 hover:bg-gray-100 rounded-md text-gray-700">
            <Menu size={22} />
          </button>
          <span className="ml-3 font-medium text-[#17251f]">三角函数与双曲函数</span>
        </div>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
          {children}
        </main>

        {/* Back to top button */}
        {showScrollTop && (
          <button
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 z-40 w-10 h-10 bg-[#17251f] text-[#f8faf5] rounded-md hover:bg-[#2f6b4f] transition-all flex items-center justify-center"
            aria-label="回到顶部"
          >
            <ArrowUp size={20} />
          </button>
        )}
      </div>
    </div>
  );
}
