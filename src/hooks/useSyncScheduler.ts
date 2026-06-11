import { useEffect } from 'react';
import { useSettingsStore } from '../store/useSettingsStore';
import { useSnippetStore } from '../store/useSnippetStore';
import { syncGists } from '../lib/github';

/**
 * gist 定期同步定时器（应用内，非真后台）。
 * 仅在配置了 token 或 username 且 syncIntervalMin > 0 时启动。
 * 到达间隔时拉取 gists 并增量更新片段。
 */
export function useSyncScheduler() {
  const settings = useSettingsStore((s) => s.settings);
  const setSyncState = useSettingsStore((s) => s.setSyncState);
  const save = useSettingsStore((s) => s.save);
  const bulkUpsert = useSnippetStore((s) => s.bulkUpsert);

  const token = settings?.githubToken;
  const username = settings?.githubUsername;
  const intervalMin = settings?.syncIntervalMin ?? 0;

  useEffect(() => {
    if (!token && !username) return;
    if (!intervalMin || intervalMin <= 0) return;

    let cancelled = false;

    const run = async () => {
      try {
        setSyncState('syncing');
        const existing = useSnippetStore.getState().snippets;
        const { toUpsert } = await syncGists({ token, username }, existing);
        if (cancelled) return;
        if (toUpsert.length) await bulkUpsert(toUpsert);
        await save({ lastSyncedAt: Date.now() });
        setSyncState('idle');
      } catch (e) {
        if (!cancelled) {
          setSyncState('error', e instanceof Error ? e.message : String(e));
        }
      }
    };

    const id = setInterval(run, intervalMin * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [token, username, intervalMin, setSyncState, save, bulkUpsert]);
}
