'use client';
import { Moon, Sun } from 'lucide-react';

/** 在 <head> 内联执行，首屏绘制前确定主题，避免闪烁。没有手动选择时跟随系统。 */
export const themeScript = `(function(){var r=document.documentElement;try{var m=localStorage.getItem('theme');if(m!=='light'&&m!=='dark')m=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';r.dataset.theme=m}catch(e){}try{var n=navigator,c=n.connection;if(n.deviceMemory<4||n.hardwareConcurrency<=2||(c&&c.saveData))r.dataset.lite=''}catch(e){}try{matchMedia('(prefers-color-scheme: light)').addEventListener('change',function(e){if(!localStorage.getItem('theme'))r.dataset.theme=e.matches?'light':'dark'})}catch(e){}})()`;

/** 单个图标按钮切换明暗；新主题从按钮位置以圆形扩散到全屏。 */
export function ThemeToggle() {
  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    const apply = () => {
      root.dataset.theme = next;
      try {
        localStorage.setItem('theme', next);
      } catch {}
    };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduced) return apply();

    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.dataset.themeSwitching = '';
    const transition = document.startViewTransition(apply);
    transition.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 'lite' in root.dataset ? 380 : 520, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
        ),
      )
      .catch(() => {});
    transition.finished.finally(() => delete root.dataset.themeSwitching);
  };

  return (
    <button type="button" className="icon-btn theme-btn" aria-label="切换明暗主题" title="切换主题" onClick={toggle}>
      <Sun className="i-sun" size={17} strokeWidth={1.75} aria-hidden="true" />
      <Moon className="i-moon" size={17} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
