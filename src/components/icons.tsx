import {
  Rocket, CircleCheck, Settings, Puzzle, Info, Star, File, Check, Undo2, Laptop, Server, Smartphone, MessageSquare,
  Trash2, Shuffle, Heart, Lightbulb, TriangleAlert, OctagonAlert, type LucideIcon,
} from 'lucide-react';

const map: Record<string, LucideIcon> = {
  rocket: Rocket, 'check-circle': CircleCheck, settings: Settings, puzzle: Puzzle, info: Info, star: Star, file: File,
  check: Check, undo: Undo2, laptop: Laptop, server: Server, phone: Smartphone, message: MessageSquare, trash: Trash2,
  shuffle: Shuffle, heart: Heart, tip: Lightbulb, caution: TriangleAlert, danger: OctagonAlert, note: Info,
};

export function Icon({ name, size = 16 }: { name: string; size?: number }) {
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
