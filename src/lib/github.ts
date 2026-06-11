import { v4 as uuidv4 } from 'uuid';
import type { Snippet } from '../types';
import { languageFromGist } from './languages';

const API = 'https://api.github.com';

export interface GistFile {
  filename: string;
  language: string | null;
  content?: string;
  raw_url: string;
}

export interface Gist {
  id: string;
  description: string | null;
  updated_at: string;
  html_url: string;
  files: Record<string, GistFile>;
}

export interface SyncResult {
  toUpsert: Snippet[];
  imported: number;
  updated: number;
}

function buildHeaders(token?: string): Record<string, string> {
  const h: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  if (token) h.Authorization = `token ${token}`;
  return h;
}

function checkRateLimit(res: Response): void {
  if (res.headers.get('X-RateLimit-Remaining') === '0') {
    const reset = res.headers.get('X-RateLimit-Reset');
    const at = reset
      ? `，将在 ${new Date(Number(reset) * 1000).toLocaleTimeString()} 重置`
      : '';
    throw new Error(`GitHub API 速率限制已用尽${at}。配置 Token 可提高额度。`);
  }
}

async function errorText(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { message?: string };
    return body.message ?? res.statusText;
  } catch {
    return res.statusText;
  }
}

/** 列出 gists：有 token 时拉取当前用户的；否则按 username 拉取公开 gists */
export async function fetchGists(
  token?: string,
  username?: string,
): Promise<Gist[]> {
  const url =
    token && !username
      ? `${API}/gists?per_page=100`
      : `${API}/users/${username}/gists?per_page=100`;
  const res = await fetch(url, { headers: buildHeaders(token) });
  checkRateLimit(res);
  if (!res.ok) throw new Error(`GitHub API ${res.status}：${await errorText(res)}`);
  return (await res.json()) as Gist[];
}

/** 获取单个 gist（含文件 content） */
export async function fetchGist(id: string, token?: string): Promise<Gist> {
  const res = await fetch(`${API}/gists/${id}`, { headers: buildHeaders(token) });
  checkRateLimit(res);
  if (!res.ok) throw new Error(`GitHub API ${res.status}：${await errorText(res)}`);
  return (await res.json()) as Gist;
}

/**
 * 同步 gists：与现有片段对比，产出需要新增/更新的片段列表（不直接写库）。
 * - 去重：以 `${gistId}/${filename}` 作为 sourceGistId
 * - 增量：gistUpdatedAt 变化才更新；更新时保留用户已修改的标题
 */
export async function syncGists(
  opts: { token?: string; username?: string },
  existing: Snippet[],
): Promise<SyncResult> {
  const gists = await fetchGists(opts.token, opts.username);

  const bySource = new Map<string, Snippet>();
  for (const s of existing) {
    if (s.sourceGistId) bySource.set(s.sourceGistId, s);
  }

  const toUpsert: Snippet[] = [];
  let imported = 0;
  let updated = 0;

  for (const meta of gists) {
    const needContent = Object.values(meta.files).some(
      (f) => f.content == null,
    );
    const full = needContent ? await fetchGist(meta.id, opts.token) : meta;

    for (const file of Object.values(full.files)) {
      const sourceGistId = `${full.id}/${file.filename}`;
      const language = languageFromGist(file.language, file.filename);
      const code = file.content ?? '';
      const ex = bySource.get(sourceGistId);

      if (ex) {
        if (ex.gistUpdatedAt !== full.updated_at) {
          toUpsert.push({
            ...ex,
            code,
            language,
            gistUpdatedAt: full.updated_at,
            updatedAt: Date.now(),
          });
          updated++;
        }
      } else {
        const now = Date.now();
        toUpsert.push({
          id: uuidv4(),
          title: file.filename,
          language,
          code,
          tagIds: [],
          createdAt: now,
          updatedAt: now,
          sourceGistId,
          gistUpdatedAt: full.updated_at,
        });
        imported++;
      }
    }
  }

  return { toUpsert, imported, updated };
}
