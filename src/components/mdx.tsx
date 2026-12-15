import Link from 'next/link';
import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import { ArrowRight, File, Folder } from 'lucide-react';
import { Icon } from './icons';
import { TabsClient } from './TabsClient';

const ASIDE = { note: '注意', tip: '提示', caution: '警告', danger: '危险' } as const;

function Aside({ type = 'note', title, children }: { type?: keyof typeof ASIDE; title?: string; children: ReactNode }) {
  return (
    <aside className={`aside ${type}`} aria-label={title ?? ASIDE[type]}>
      <p className="aside-title">
        <Icon name={type} />
        {title ?? ASIDE[type]}
      </p>
      <div className="aside-body">{children}</div>
    </aside>
  );
}

function Badge({ text, variant = 'default' }: { text: string; variant?: string }) {
  return <span className={`badge ${variant}`}>{text}</span>;
}

function CardGrid({ children }: { children: ReactNode }) {
  return <div className="card-grid">{children}</div>;
}

function Card({ title, icon, children }: { title: string; icon?: string; children: ReactNode }) {
  return (
    <div className="card">
      <p className="card-title">
        {icon && <Icon name={icon} size={18} />}
        {title}
      </p>
      <div className="card-body">{children}</div>
    </div>
  );
}

function LinkCard({ title, description, href }: { title: string; description?: string; href: string }) {
  return (
    <Link className="link-card" href={href}>
      <span>
        <strong>{title}</strong>
        {description && <span>{description}</span>}
      </span>
      <ArrowRight size={16} aria-hidden="true" />
    </Link>
  );
}

function LinkButton({ href, variant = 'primary', children }: { href: string; variant?: string; children: ReactNode }) {
  return (
    <Link className={`btn ${variant}`} href={href}>
      {children}
    </Link>
  );
}

function Steps({ children }: { children: ReactNode }) {
  return <div className="steps">{children}</div>;
}

type El = ReactElement<{ children?: ReactNode; label?: string }>;

function TabItem({ children }: { label: string; children: ReactNode }) {
  return <>{children}</>;
}

function Tabs({ syncKey, children }: { syncKey?: string; children: ReactNode }) {
  const items = Children.toArray(children).filter(isValidElement) as El[];
  return <TabsClient syncKey={syncKey} labels={items.map((i) => i.props.label ?? '')} panels={items.map((i) => i.props.children)} />;
}

/** 把 Markdown 列表渲染成文件树：以 / 结尾的是目录，加粗的是高亮文件，名称后的文字是注释。 */
function FileTree({ children }: { children: ReactNode }) {
  const list = (nodes: ReactNode): ReactNode =>
    Children.map(nodes, (n) => {
      if (!isValidElement(n)) return null;
      const el = n as El;
      if (el.type === 'ul') return <ul>{list(el.props.children)}</ul>;
      if (el.type !== 'li') return list(el.props.children);
      const parts = Children.toArray(el.props.children);
      const sub = parts.filter((p) => isValidElement(p) && (p as El).type === 'ul');
      const inline = parts.filter((p) => !sub.includes(p)).flatMap((p) => (isValidElement(p) && (p as El).type === 'p' ? Children.toArray((p as El).props.children) : [p]));
      const first = inline[0];
      const highlight = isValidElement(first);
      const raw = highlight ? String((first as El).props.children) : String(first ?? '').trim();
      const [name, ...note] = highlight ? [raw] : raw.split(/\s+/);
      const comment = highlight ? inline.slice(1) : note.join(' ');
      const dir = sub.length > 0 || name.endsWith('/');
      return (
        <li>
          <span className={`ft-entry${highlight ? ' hl' : ''}`}>
            {dir ? <Folder size={14} aria-hidden="true" /> : <File size={14} aria-hidden="true" />}
            <span className="ft-name">{name}</span>
            {comment && <span className="ft-note">{comment}</span>}
          </span>
          {sub.map((s) => list(s))}
        </li>
      );
    });
  return <div className="file-tree">{list(children)}</div>;
}

function A({ href = '', children, ...rest }: { href?: string; children?: ReactNode }) {
  if (href.startsWith('/')) return <Link href={href} {...rest}>{children}</Link>;
  const external = /^https?:/.test(href);
  return <a href={href} {...rest} {...(external ? { rel: 'noopener' } : {})}>{children}</a>;
}

export const components = { Aside, Badge, Card, CardGrid, LinkCard, LinkButton, Steps, Tabs, TabItem, FileTree, a: A };
