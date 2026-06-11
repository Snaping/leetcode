// 所有共享 TypeScript 类型定义

export type LanguageId =
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'java'
  | 'cpp'
  | 'csharp'
  | 'go'
  | 'rust'
  | 'php'
  | 'ruby'
  | 'json'
  | 'markdown'
  | 'html'
  | 'css'
  | 'sql'
  | 'shell'
  | 'yaml'
  | 'plaintext';

/** 一个代码片段 */
export interface Snippet {
  id: string;
  title: string;
  language: LanguageId;
  code: string;
  tagIds: string[];
  createdAt: number;
  updatedAt: number;
  /** gist 来源标识 `${gistId}/${filename}`，用于去重与增量同步 */
  sourceGistId?: string;
  /** 对应 gist 的 updated_at，用于判断是否需要更新 */
  gistUpdatedAt?: string;
}

/** 树状标签（扁平存储，parentId 表达层级） */
export interface Tag {
  id: string;
  name: string;
  parentId: string | null;
}

/** 运行时构建的标签树节点 */
export interface TagNode extends Tag {
  children: TagNode[];
}

/** 应用设置（单例） */
export interface Settings {
  id: 'singleton';
  githubToken?: string;
  githubUsername?: string;
  syncIntervalMin: number;
  lastSyncedAt?: number;
}

export type LogLevel = 'log' | 'info' | 'warn' | 'error';

/** 沙盒运行时捕获的一条 console 输出 */
export interface LogEntry {
  level: LogLevel;
  text: string;
}

/** 沙盒运行结果 */
export interface RunResult {
  logs: LogEntry[];
  error: string | null;
  durationMs: number;
  timedOut: boolean;
}

/** 依赖关系有向边：from 片段依赖 to 片段，因 module 而关联 */
export interface DepEdge {
  from: string;
  to: string;
  module: string;
}

/** 单个片段的依赖视图 */
export interface SnippetDependencies {
  /** 该片段 import 的、能匹配到其它片段的模块 */
  dependsOn: DepEdge[];
  /** import 了该片段的其它片段 */
  dependedBy: DepEdge[];
  /** 无法匹配到本地片段的外部模块名 */
  externalModules: string[];
}
