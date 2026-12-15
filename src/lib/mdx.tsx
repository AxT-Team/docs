import { compileMDX } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import { createHighlighter, type Highlighter } from 'shiki';
import { components } from '@/components/mdx';

export type TocItem = { id: string; text: string; depth: number };
type Node = { type: string; tagName?: string; value?: string; properties?: Record<string, any>; children?: Node[]; data?: { meta?: string } };

const LANGS = ['css', 'go', 'html', 'js', 'json', 'jsx', 'tsx', 'mdx', 'md', 'powershell', 'sh', 'swift', 'toml', 'ts', 'yaml', 'rust', 'python', 'diff'];
const TERMINAL = new Set(['sh', 'bash', 'shell', 'powershell', 'console']);
let highlighter: Promise<Highlighter> | undefined;
const shiki = () => (highlighter ??= createHighlighter({ themes: ['github-light-default', 'github-dark-default'], langs: LANGS }));

const text = (n: Node): string => (n.type === 'text' ? (n.value ?? '') : (n.children ?? []).map(text).join(''));
const h = (tagName: string, properties: Record<string, any>, children: (Node | string)[] = []): Node => ({
  type: 'element', tagName, properties, children: children.map((c) => (typeof c === 'string' ? { type: 'text', value: c } : c)),
});

function visit(node: Node, fn: (n: Node, parent: Node, i: number) => void) {
  (node.children ?? []).forEach((c, i) => {
    fn(c, node, i);
    visit(c, fn);
  });
}

/** `{2,4-5}` → Set{2,4,5} */
function range(s?: string) {
  const out = new Set<number>();
  for (const part of (s ?? '').split(',')) {
    const [a, b] = part.split('-').map(Number);
    if (a) for (let i = a; i <= (b || a); i++) out.add(i);
  }
  return out;
}

/** 代码块：语法高亮、标题栏、行高亮 `{2}`、增删标记 `ins={4}` `del={5}`、复制按钮。 */
function rehypeCode(hl: Highlighter) {
  return () => (tree: Node) => {
    visit(tree, (node, parent, i) => {
      const code = node.tagName === 'pre' && node.children?.[0];
      if (!code || code.tagName !== 'code') return;
      const lang = String(code.properties?.className?.[0] ?? '').replace('language-', '') || 'txt';
      const meta = code.data?.meta ?? '';
      const title = /title="([^"]*)"/.exec(meta)?.[1];
      const rest = meta.replace(/\w+="[^"]*"/g, '');
      const ins = range(/ins=\{([^}]*)\}/.exec(rest)?.[1]);
      const del = range(/del=\{([^}]*)\}/.exec(rest)?.[1]);
      const mark = range(/(?:^|\s)\{([^}]*)\}/.exec(rest)?.[1]);
      const source = text(code).replace(/\n$/, '');
      const terminal = TERMINAL.has(lang) || /frame="terminal"/.test(meta);
      const pre = hl.codeToHast(source, {
        lang: hl.getLoadedLanguages().includes(lang) ? lang : 'txt',
        themes: { light: 'github-light-default', dark: 'github-dark-default' },
        defaultColor: false,
        transformers: [
          {
            pre(n) {
              delete n.properties.tabindex;
              n.properties.tabIndex = 0;
            },
            line(n, line) {
              const cls = ins.has(line) ? 'ins' : del.has(line) ? 'del' : mark.has(line) ? 'mark' : '';
              if (cls) n.properties['data-line'] = cls;
            },
          },
        ],
      }).children[0] as Node;
      parent.children![i] = h('figure', { className: ['code', terminal ? 'terminal' : ''] }, [
        ...(title ? [h('figcaption', {}, [title])] : []),
        pre,
        h('button', { type: 'button', className: ['code-copy'], 'data-copy': source, 'aria-label': '复制代码' }, []),
      ]);
    });
  };
}

/** 收集 h2 / h3 作为页内目录，并给标题加锚点链接。 */
function rehypeToc(toc: TocItem[]) {
  return () => (tree: Node) => {
    visit(tree, (node) => {
      const depth = node.tagName === 'h2' ? 2 : node.tagName === 'h3' ? 3 : 0;
      const id = node.properties?.id;
      if (!depth || !id) return;
      const label = text(node);
      toc.push({ id, text: label, depth });
      node.children = [...(node.children ?? []), h('a', { href: `#${id}`, className: ['anchor'], 'data-pagefind-ignore': '', 'aria-label': `“${label}”的链接` }, ['#'])];
    });
  };
}

/** 表格包一层可横向滚动的容器。 */
function rehypeTable() {
  return (tree: Node) => {
    visit(tree, (node, parent, i) => {
      if (node.tagName === 'table') parent.children![i] = h('div', { className: ['table-wrap'], tabIndex: 0, role: 'region', 'aria-label': '表格' }, [node]);
    });
  };
}

export async function renderMdx(source: string) {
  const toc: TocItem[] = [];
  const hl = await shiki();
  const { content } = await compileMDX({
    source,
    components,
    options: {
      blockJS: false,
      mdxOptions: { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeSlug, rehypeToc(toc), rehypeCode(hl), rehypeTable] as any },
    },
  });
  return { content, toc };
}
