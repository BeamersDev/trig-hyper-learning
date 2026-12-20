import { useNavigate } from 'react-router-dom';
import { BookOpen, FunctionSquare, BarChart3, BrainCircuit } from 'lucide-react';
import { chapters } from '../data/chapters';

const paths = [
  {
    icon: BookOpen,
    title: '从零开始',
    desc: '从单位圆出发，系统学习三角函数的基础概念与公式（第1-3章）',
    to: '/chapter/1/1',
  },
  {
    icon: FunctionSquare,
    title: '反函数与双曲',
    desc: '三角方程、反三角函数、双曲函数及其恒等式（第4-5章）',
    to: '/chapter/4/1',
  },
  {
    icon: BarChart3,
    title: '微积分直通车',
    desc: '导数、积分、泰勒展开、欧拉公式的统一视角（第6-7章）',
    to: '/chapter/6/1',
  },
  {
    icon: BrainCircuit,
    title: '随堂练习',
    desc: '97 道自测题 · 章节筛选 · 错题本',
    to: '/practice',
  },
];

export default function Homepage() {
  const navigate = useNavigate();

  return (
    <div className="max-w-3xl">
      <header className="pt-4 pb-10">
        <h1 className="text-4xl sm:text-5xl leading-tight mb-5">三角函数与双曲函数</h1>
        <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-2xl">
          从单位圆到欧拉公式：29 节交互课程、97 道练习题、8 个 Canvas 可视化，系统学习三角函数、双曲函数与微积分应用。
        </p>
        <div className="flex flex-wrap items-center gap-4 mt-7">
          <button
            onClick={() => navigate('/chapter/1/1')}
            className="px-5 py-2.5 bg-[#17251f] text-[#f8faf5] hover:bg-[#2f6b4f] transition-colors font-medium"
          >
            开始学习
          </button>
          <button
            onClick={() => navigate('/practice')}
            className="px-1 py-2 font-medium underline underline-offset-4 decoration-2 decoration-[#f1d84a] hover:decoration-[#17251f] transition-colors"
          >
            自测练习
          </button>
        </div>
      </header>

      <section>
        <h2 className="text-xl mb-4">学习路径</h2>
        <ul className="border-t border-[#c6d2c6]">
          {paths.map((path) => (
            <li key={path.title} className="border-b border-[#c6d2c6]">
              <button onClick={() => navigate(path.to)} className="w-full text-left py-4 flex items-start gap-4 group">
                <path.icon size={18} className="mt-1 flex-shrink-0 text-[#2f6b4f]" aria-hidden="true" />
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold group-hover:underline underline-offset-4 decoration-2 decoration-[#f1d84a]">
                    {path.title}
                  </span>
                  <span className="block text-sm text-gray-600 mt-1 leading-relaxed">{path.desc}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-xl mb-4">课程概览</h2>
        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
          {chapters.map((ch) => (
            <li key={ch.id}>
              <button onClick={() => navigate(`/chapter/${ch.id}/1`)} className="text-left group w-full">
                <span className="block font-semibold group-hover:underline underline-offset-4 decoration-2 decoration-[#f1d84a]">
                  第{ch.id}章 · {ch.title}
                </span>
                <span className="block text-sm text-gray-600 leading-relaxed mt-1">
                  {ch.sections.map((s) => s.title).join('、')}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      <footer className="mt-14 pt-6 border-t border-[#c6d2c6] text-sm text-gray-500">
        全部内容以 HTML5 Canvas 实现 · 8 个交互式可视化 · 97 道练习题 · KaTeX 公式渲染
      </footer>
    </div>
  );
}
