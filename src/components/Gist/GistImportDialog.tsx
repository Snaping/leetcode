import { useState } from 'react';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useSnippetStore } from '../../store/useSnippetStore';
import { syncGists } from '../../lib/github';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function GistImportDialog({ open, onClose }: Props) {
  const settings = useSettingsStore((s) => s.settings);
  const save = useSettingsStore((s) => s.save);
  const syncState = useSettingsStore((s) => s.syncState);
  const lastError = useSettingsStore((s) => s.lastError);
  const setSyncState = useSettingsStore((s) => s.setSyncState);
  const bulkUpsert = useSnippetStore((s) => s.bulkUpsert);

  const [token, setToken] = useState(settings?.githubToken ?? '');
  const [username, setUsername] = useState(settings?.githubUsername ?? '');
  const [intervalMin, setIntervalMin] = useState(
    settings?.syncIntervalMin ?? 30,
  );
  const [result, setResult] = useState<string | null>(null);

  if (!open) return null;

  const handleSaveSettings = async () => {
    await save({
      githubToken: token.trim() || undefined,
      githubUsername: username.trim() || undefined,
      syncIntervalMin: intervalMin,
    });
    setResult('设置已保存');
  };

  const handleImport = async () => {
    setResult(null);
    if (!token.trim() && !username.trim()) {
      setResult('请填写 Token 或用户名');
      return;
    }
    await save({
      githubToken: token.trim() || undefined,
      githubUsername: username.trim() || undefined,
      syncIntervalMin: intervalMin,
    });
    try {
      setSyncState('syncing');
      const existing = useSnippetStore.getState().snippets;
      const { toUpsert, imported, updated } = await syncGists(
        { token: token.trim() || undefined, username: username.trim() || undefined },
        existing,
      );
      if (toUpsert.length) await bulkUpsert(toUpsert);
      await save({ lastSyncedAt: Date.now() });
      setSyncState('idle');
      setResult(`完成：新增 ${imported} 个，更新 ${updated} 个`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setSyncState('error', msg);
      setResult(`出错：${msg}`);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>GitHub Gist 导入 / 同步</h3>
          <button className="icon-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="modal-body">
          <label className="field">
            <span>Personal Access Token（可选，拉取私有 gist 需要）</span>
            <input
              className="input"
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="ghp_..."
            />
          </label>

          <label className="field">
            <span>GitHub 用户名（仅拉取公开 gist 时填写）</span>
            <input
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="octocat"
            />
          </label>

          <label className="field">
            <span>自动同步间隔（分钟，0 表示关闭）</span>
            <input
              className="input"
              type="number"
              min={0}
              value={intervalMin}
              onChange={(e) => setIntervalMin(Number(e.target.value))}
            />
          </label>

          <p className="warn-note">
            ⚠ Token 以明文形式保存在浏览器本地 IndexedDB 中，仅建议在个人设备使用。
            “定期同步”依赖应用保持打开（应用内定时器），并非真正的后台同步。
          </p>

          {settings?.lastSyncedAt && (
            <p className="dim-note">
              上次同步：{new Date(settings.lastSyncedAt).toLocaleString()}
            </p>
          )}
          {result && <p className="result-note">{result}</p>}
          {syncState === 'error' && lastError && (
            <p className="error-note">{lastError}</p>
          )}
        </div>

        <div className="modal-foot">
          <button className="btn btn-sm" onClick={handleSaveSettings}>
            仅保存设置
          </button>
          <button
            className="btn btn-sm btn-primary"
            onClick={handleImport}
            disabled={syncState === 'syncing'}
          >
            {syncState === 'syncing' ? '同步中…' : '立即导入 / 同步'}
          </button>
        </div>
      </div>
    </div>
  );
}
