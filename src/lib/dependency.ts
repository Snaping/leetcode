import type { DepEdge, Snippet, SnippetDependencies } from '../types';
import { slugify } from './slug';

const IMPORT_PATTERNS: RegExp[] = [
  // import x from 'm' / import {a} from 'm' / import * as n from 'm' / import 'm'
  /import\s+(?:[\w*\s{},]+\s+from\s+)?["']([^"']+)["']/g,
  // require('m')
  /require\(\s*["']([^"']+)["']\s*\)/g,
  // 动态 import('m')
  /import\(\s*["']([^"']+)["']\s*\)/g,
];

/** 从代码中提取所有被引入的模块标识（去重，保留原始写法） */
export function extractImports(code: string): string[] {
  const found = new Set<string>();
  for (const pattern of IMPORT_PATTERNS) {
    pattern.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = pattern.exec(code)) !== null) {
      if (m[1]) found.add(m[1]);
    }
  }
  return Array.from(found);
}

/** 归一化模块标识用于匹配片段标题：取末段路径、去扩展名、slug 化 */
function normalizeModuleName(mod: string): string {
  const base = mod.split('/').pop() ?? mod;
  const noExt = base.replace(/\.\w+$/, '');
  return slugify(noExt);
}

/** 基于"某片段 import 的模块名匹配另一片段标题"构建依赖有向边 */
export function buildDependencyEdges(snippets: Snippet[]): DepEdge[] {
  const bySlug = new Map<string, Snippet>();
  for (const s of snippets) {
    const slug = slugify(s.title);
    if (slug && !bySlug.has(slug)) bySlug.set(slug, s);
  }

  const edges: DepEdge[] = [];
  for (const s of snippets) {
    for (const mod of extractImports(s.code)) {
      const target = bySlug.get(normalizeModuleName(mod));
      if (target && target.id !== s.id) {
        edges.push({ from: s.id, to: target.id, module: mod });
      }
    }
  }
  return edges;
}

/** 计算单个片段的依赖视图（依赖、被依赖、未匹配的外部模块） */
export function getSnippetDependencies(
  snippetId: string,
  snippets: Snippet[],
): SnippetDependencies {
  const edges = buildDependencyEdges(snippets);
  const dependsOn = edges.filter((e) => e.from === snippetId);
  const dependedBy = edges.filter((e) => e.to === snippetId);

  const self = snippets.find((s) => s.id === snippetId);
  const allMods = self ? extractImports(self.code) : [];
  const matched = new Set(dependsOn.map((e) => e.module));
  const externalModules = allMods.filter((m) => !matched.has(m));

  return { dependsOn, dependedBy, externalModules };
}
