import {
  Rocket, CircleCheck, Settings, Puzzle, Info, Star, File, Check, Undo2, Laptop, Server, Smartphone, MessageSquare,
  Trash2, Shuffle, Heart, Lightbulb, TriangleAlert, OctagonAlert, type LucideIcon,
} from 'lucide-react';
import { Logo } from './Logo';

const map: Record<string, LucideIcon> = {
  rocket: Rocket, 'check-circle': CircleCheck, settings: Settings, puzzle: Puzzle, info: Info, star: Star, file: File,
  check: Check, undo: Undo2, laptop: Laptop, server: Server, phone: Smartphone, message: MessageSquare, trash: Trash2,
  shuffle: Shuffle, heart: Heart, tip: Lightbulb, caution: TriangleAlert, danger: OctagonAlert, note: Info,
};

/** 项目的真实标志。单色标志跟随文字颜色，位图标志按主题切换。 */
function ProjectLogo({ name, size }: { name: string; size: number }) {
  const box = Math.round(size * 1.15);
  if (name === 'acagent')
    return (
      <svg className="plogo" aria-hidden="true" width={box} height={Math.round((box * 200) / 281)} viewBox="20 51 281 200" fill="currentColor">
        <path d="M26 181.5 97.5 72.5 C104 62.5 114.5 57 127 57 H236 L216.5 86.5 C212 93.2 206.5 96.5 198 96.5 H145 C135.5 96.5 129 100.5 123.5 109 L82 172 C78 178.2 72.3 181.5 64.5 181.5 Z" />
        <path d="M98 168.5 106 157 H136.5 L141.5 165 166.2 114.5 184.5 157 H216 L208 168.5 H176.5 L165 141.8 141.5 189 129 168.5 Z" />
        <path d="M74 245 93.5 215.7 C98 209 104.5 206.5 112 206.5 H181 C190.1 206.5 196.4 202.7 202.2 194 L242.4 132.2 C247.5 124.4 254.5 120.7 263 120.7 H285 C292.8 120.7 297.4 127.3 293.2 134 L230 229.5 C222.8 240.5 214 245 201.5 245 Z" />
      </svg>
    );
  if (name === 'axt') return <Logo size={box} />;
  if (name === 'uapi')
    return (
      <span className="plogo" aria-hidden="true" style={{ width: box, height: box }}>
        <img className="only-light" src="/logos/uapi.webp" alt="" width={box} height={box} decoding="async" />
        <img className="only-dark" src="/logos/uapi-dark.webp" alt="" width={box} height={box} decoding="async" />
      </span>
    );
  return (
    <span className="plogo plogo-photo" aria-hidden="true" style={{ width: box, height: box }}>
      <img src="/logos/axtbot.webp" alt="" width={box} height={box} decoding="async" />
    </span>
  );
}

const logos = new Set(['uapi', 'axtbot', 'acagent', 'axt']);

export function Icon({ name, size = 16 }: { name: string; size?: number }) {
  if (logos.has(name)) return <ProjectLogo name={name} size={size} />;
  const C = map[name] ?? File;
  return <C size={size} strokeWidth={1.75} aria-hidden="true" />;
}

export function GitHubMark({ size = 18 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}
