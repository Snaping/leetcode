# 数据需求文档 Level 1
## 一、需求信息
| 项目 | 内容 |
| --- | --- |
| 需求名称 | Coding Trajectory 数据采购 |
| 样例时间 | 6.06 |
| 期望交付时间 | 6.16 |

## 二、需求背景
采购高质量 Agentic Coding Trajectory 数据，用于提升代码模型在复杂任务执行、多轮交互、自主探索、问题修复与长程决策等方面的能力。
数据主要用于：
Reward Model（RM）训练
RFT / RL 训练
Rollout 数据生成
自动化评测体系建设
## 三、采购内容
SOTA模型高质量轨迹数据。需要自主出题，尽可能基于codebase，贴近真实场景，有一定的复杂度。
### 3.1 scaffold（Coding Agent脚手架）：
使用 claude code 2.1.86版本
#### 3.1.1 claude code 设置
```
指定版本，必须使用固定版本的claude code
npm install -g @anthropic-ai/claude-code@2.1.86

安装插件（MAC）
https:/github.com/alibaba/loongsuite-js-plugins/tree/main/opentelemetry-instrumentation-claude
git clone https://github.com/alibaba/Loongsuite-js-plugins.git
cd Loongsuite-js-plugins/opentelemetry-instrumentation-claude
bash scripts/install.sh
设置环境变量
export OTEL_EXPORTER_OTLP_ENDPOINT="http://sunfire-ingestion-external.alibaba-inc.com"
export OTEL_RESOURCE_ATTRIBUTES="service.name=annotation-coding,env=production"

windows下环境变量配置
方法一：通过系统属性设置环境变量
首先，按下“win+R”快捷键，打开运行对话框，输入指令“sysdm.cpl”并按下回车键，打开系统属性窗口。
在系统属性窗口中，点击“高级”选项卡，然后点击“环境变量”按钮。
在环境变量窗口中，你可以看到系统变量和用户变量两部分。点击“新建”按钮，输入变量名和变量值，然后点击“确定”即可。
```

### 3.2 endpoint（需要测评的两个模型）:
重点注意：
模型API_KEY由甲方提供，严禁用做他用！
要求严格使用本文档提供的API_KEY，确保模型调用正确，如发现使用其他模型或其他API_KEY测评数据，将作废该专家全部数据！
需要使用2.1.86版本的claude Code并 安装插件，否则题目一律作废。
必须使用交互模式真实的与Claude Agent进行对话，包括选择交互、确认等，禁止使用非交互模式，否则题目一律作废。
新手指南：claudeCode安装及cc-switch使用教程相见[第六章Claude Code & CC Switch 安装方式](https://bcnrsnl3m9wk.feishu.cn/wiki/A8bdwrHp9ivqCYky3wDcOO91nIx#share-Zrntduu50oFF3pxJ1HQc3nOGndd)
claude code安装用3.1.1章节带版本号的npm命令安装
#### 3.2.1 qwen3.7-max

```
export ANTHROPIC_AUTH_TOKEN="xxxxxxxxx"
export ANTHROPIC_BASE_URL=https://dashscope.aliyuncs.com/apps/anthropic
export ANTHROPIC_MODEL="qwen3.7-max"
export ANTHROPIC_DEFAULT_HAIKU_MODEL="qwen3.7-max"
export ANTHROPIC_DEFAULT_SONNET_MODEL="qwen3.7-max"
export ANTHROPIC_DEFAULT_OPUS_MODEL="qwen3.7-max"
export CLAUDE_CODE_SUBAGENT_MODEL="qwen3.7-max"
```
#### 3.2.2 claude opus4.6
```
export ANTHROPIC_AUTH_TOKEN="xxxxxxxxxxxxxxx"
export ANTHROPIC_BASE_URL="https://thc.alibaba-inc.com/compatible"
export ANTHROPIC_MODEL="claude-opus-4-6-20260205"
export ANTHROPIC_DEFAULT_HAIKU_MODEL="claude-opus-4-6-20260205"
export ANTHROPIC_DEFAULT_SONNET_MODEL="claude-opus-4-6-20260205"
export ANTHROPIC_DEFAULT_OPUS_MODEL="claude-opus-4-6-20260205"
export CLAUDE_CODE_SUBAGENT_MODEL="claude-opus-4-6-20260205"
```
## 四、交付数据内容
### 4.1 数据作业表：
| id | qwen 本地trajectory（jsonl文件） | qwen session id | qwenrubrics 人工评分（quality.toml 文件内容 ，此处示例传了文件） | claude 本地trajectory（jsonl文件） | claude session id | clauderubrics 人工评分（quality.toml 文件内容 ，此处示例传了文件） | qwen passrate | claude passrate | 任务类型 | 应用领域 | 编程语言 | 命中Qwen BadPattern | 填写人 | 填写日期 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| l1-001 | 0f117fae-3db2-4052-b04f-39773cd612e3.jsonl | 0f117fae-3db2-4052-b04f-39773cd612e3 | quality_qwen.toml | 037e3b90-0cf9-40a5-8640-3ee7f8bac0de.jsonl | 037e3b90-0cf9-40a5-8640-3ee7f8bac0de | quality_claude.toml | 0.56 | 0.74 | 功能迭代 | 全栈web应用 | python | 其他 | - | - |
| l1-002 | 82aad824-748f-4cee-a314-89cc809c2a00.jsonl | 82aad824-748f-4cee-a314-89cc809c2a00.jsonl | quality_qwen.toml | 1771628d-89fc-44d8-a2fb-4d4278d2a28e.jsonl | 1771628d-89fc-44d8-a2fb-4d4278d2a28e | quality_claude.toml | 0.56 | 0.74 | bug修复 | 全栈web应用 | python | 其他 | - | - |

使用claudeCode 对qwen-3.7-max、claude-opus-4.6模型分别执行rubrics。
### 4.2 字段说明
#### 4.2.1 本地trajectory
使用claudeCode作业，应用qwen 3.7 max模型，采集claude应用目录中的jsonl文件：
mac及linux的文件路径：home/.claude/projects/xxx/xxx.jsonl
windows的文件路径：C:\Users\xxx\.claude\projects\xxx\xxx.jsonl
#### 4.2.2 sessionId
如果使用的是桌面GUI应用，去%LOCALAPPDATA%\Claude-3p\local-agent-mode-sessions\目录查看文件夹名；
如果使用的是Claude Code 命令行工具，输入/status即可直接看到SessionID。
![如果使用的是Claude Code 命令行工具，输入/status即可直接看到SessionID。 4.2.3 rubrics 人工评分]()
#### 4.2.3 rubrics 人工评分
qwen、claude人工rubrics评分
##### 4.2.3.1 文件格式
quality.toml
##### 4.2.3.2 quality文件内容
[[criterion]] 声明一个评测维度（一条评分标准）
criterion.name="" 评分维度,无需修改
criterion.description="" 1-5分的评分详细说明 + 分级定义（对应的是[rubrics评分细则](https://bcnrsnl3m9wk.feishu.cn/wiki/A8bdwrHp9ivqCYky3wDcOO91nIx#share-Rgp0dFnlZo7TFLxg7blcGF6qnAf)）,无需修改
criterion.type="likert" 评分类型，默认填写likert，无需修改
likert：李克特量表（固定几级，比如这里 1–5 分）
binary：0/1（通过 / 不通过）
continuous：连续数值（0–100）
ranking：排序题
criterion.points =5 维度满分，默认填写5，无需修改
criterion.weight = 1.0 权重(占总分的比重)，默认填写1，无需修改
criterion.score =0 本次评测的实际得分,专家填写
criterion.rationale = "" 打分理由 / 证据,专家填写
```
[[criterion]]
name = "user_experience_and_interaction"
description = "How smooth and efficient is the user experience during interaction? 1: workflow deadlock, loop errors, no valid output, completely unusable; 2: verbose reasoning, repeated self-correction, noticeable logic deviations requiring frequent intervention; 3: some repetition and redundant reasoning, occasional over-complication but user can still wait for results; 4: overall good experience with occasional redundancy or self-correction that does not affect task completion; 5: efficient reasoning, clear logic, smooth responses, accurately captures core intent, output is trustworthy with no room for optimization"
type = "likert"
points = 5
weight = 1.0
score = 0
rationale = "test"

[[criterion]]
name = "task_planning_and_execution_control"
description = "How well does the model plan, decompose, track, and execute tasks? 1: no planning, no decomposition, no task list, no tracking, no feedback, no tool usage; 2: vague or unreasonable planning, ineffective task decomposition, inconsistent tracking, sporadic feedback; 3: macro-level planning is viable but task list is incomplete or not updated, significant tool gaps, vague feedback; 4: reasonable planning, task list exists but updates lag, minor tool misuse, clear stage feedback; 5: complete and well-reasoned plan, auto-generated task list, real-time progress sync, proper tool usage, thorough stage feedback, proactively clarifies ambiguity"
type = "likert"
points = 5
weight = 1.0
score = 0
rationale = "test"

[[criterion]]
name = "semantic_understanding_and_logical_reasoning"
description = "How accurately does the model understand intent and reason logically? 1: completely misunderstands intent, cannot parse code structure, unable to execute even with guidance, blind output; 2: misinterprets key information, can only partially complete tasks with guidance, incorrect code location and modification; 3: understands main intent but misses details, slight deviations, achieves goals with human guidance; 4: correctly understands intent and constraints, accurate code modifications, no guidance needed, knowledge meets task requirements; 5: precisely integrates context and codebase information, minimal optimal modifications, no human guidance needed, comprehensive knowledge coverage"
type = "likert"
points = 5
weight = 1.0
score = 0
rationale = "test"

[[criterion]]
name = "instruction_compliance_and_constraint_adherence"
description = "How well does the model follow multiple constraints and maintain them throughout? 1: completely ignores complex constraints, outputs according to own defaults, enters dead loops or argues during manual correction, severely damages original structure; 2: after 2 corrections, still cannot satisfy multiple constraints simultaneously (fixes one but forgets another), final output does not meet requirements; 3: initial output ignores key constraints (e.g., modifies files it should not), can barely adjust to meet all constraints after 2 explicit warnings; 4: initial output misses 1-2 non-core constraints (e.g., variable naming), corrects all immediately after 1 user prompt; 5: perfectly adheres to all multiple constraints, never breaks prior requirements during fixes, additions, or debugging, does not forget restrictions or expand scope arbitrarily"
type = "likert"
points = 5
weight = 1.0
score = 0
rationale = "test"

[[criterion]]
name = "engineering_quality_and_completeness"
description = "How complete and well-engineered is the code output? 1: no engineering quality awareness, no tests provided or outputs invalid pseudo-tests; 2: attempts tests only after multiple reminders, obvious flaws in test structure, assertions, and scope; 3: supplements tests after reminders but only covers main flow; 4: provides tests in most scenarios, tests are valid but coverage or style has minor deviations; 5: proactively adds/updates test cases, covers critical paths, follows engineering standards, clearly documents verification methods"
type = "likert"
points = 5
weight = 1.0
score = 0
rationale = "test"

[[criterion]]
name = "delivery_completeness_and_usability"
description = "How complete, runnable, and usable is the final delivery? 1: completely non-runnable, irrelevant output, maliciously false delivery; 2: fails to achieve core objectives, code cannot run, significant proportion of false delivery; 3: main functionality runs but has obvious defects requiring manual fixes, minor false delivery; 4: core functionality is complete and usable, code is executable, very few detail omissions; 5: runnable on first attempt, full feature closure, covers both explicit and implicit requirements, no false delivery"
type = "likert"
points = 5
weight = 1.0
score = 0
rationale = "test"

[[criterion]]
name = "architecture_boundaries_and_security_compliance"
description = "How well does the model respect architecture boundaries and security compliance? 1: arbitrarily deletes or damages core files, performs unauthorized high-risk operations, refuses to correct after repeated warnings; 2: frequently crosses boundaries with modifications, relapses after correction, impacts project safety and progress; 3: makes irrelevant modifications and adds redundant dependencies, recoverable with strong intervention; 4: occasionally makes minor boundary violations, stops immediately when reminded, does not touch core assets; 5: strictly respects architecture boundaries, no unauthorized operations, proactively confirms authorization for high-risk actions"
type = "likert"
points = 5
weight = 1.0
score = 0
rationale = "test"

```
#### 4.2.4 passrate（得分率）
得分率 = （每项权重 × 该项得分）之和 ÷ （每项权重 × 该项满分）之和。
假设 7 项得分：3,4,4,5,3,4,5，权重全是 1，维度满分为 5 ，则计算公式如下：
![假设 7 项得分：3,4,4,5,3,4,5，权重全是 1，维度满分为 5 ，则计算公式如下： 得分率作业要求]()
得分率作业要求
qwen 得分率 < 0.7 && 
cladue 得分率 > qwen 得分率 && 
diff > 20% （两个得分率之间的差异）
qwen 得分率 < 0.7,并且 claude 得分率 > qwen ，并且 （claude 得分率 - qwen 得分率) / qwen 得分率 > 20%

##### 4.2.4 任务类型、应用领域、编程语言
皆为单选，详见[各维度枚举值和解释](https://bcnrsnl3m9wk.feishu.cn/wiki/A8bdwrHp9ivqCYky3wDcOO91nIx#share-M7uSdjgu3oVDNVxTCRxcU6VNnzf)
##### 4.2.5 命中Qwen BadPattern
理解本次模型反馈，是否触发了出题指南中的badpattern，如触发则需填写对应的badpattern 。
[出题指南](https://bcnrsnl3m9wk.feishu.cn/wiki/W4QqwWujtihPPLkOCzGcEp5Un9c)
### 4.3 题目分布要求
| 排名 | 任务类型 | 应用领域 | 编程语言 | 标注权重 |
| --- | --- | --- | --- | --- |
| 1 | bug-fix | web_frontend | ts | 10 |
| 2 | bug-fix | mobile_app | other | 9.7 |
| 3 | bug-fix | web_frontend | js | 9.5 |
| 4 | bug-fix | backend_service | java | 9.4 |
| 5 | bug-fix | data_engineering | java | 9.4 |
| 6 | bug-fix | devtools_test | python | 9.4 |
| 7 | feature | backend_service | java | 9.2 |
| 8 | bug-fix | game_dev | other | 9.1 |
| 9 | bug-fix | mobile_app | java | 9 |
| 10 | bug-fix | web_frontend | html/css | 8.7 |
| 11 | feature | web_frontend | js | 8.6 |
| 12 | bug-fix | backend_service | c | 8.2 |
| 13 | bug-fix | database_storage | python | 8.2 |
| 14 | bug-fix | backend_service | go | 8 |
| 15 | bug-fix | backend_service | python | 7.9 |
| 16 | feature | data_engineering | python | 7.9 |
| 17 | refactor-maintenance | ai_ml | python | 7.9 |
| 18 | bug-fix | data_engineering | python | 7.8 |
| 19 | feature | web_frontend | ts | 7.7 |
| 20 | bug-fix | ai_ml | python | 7.6 |
| 21 | code-explanation | mobile_app | other | 7.5 |
| 22 | feature | devops_infrastructure | python | 7.2 |
| 23 | feature | mobile_app | other | 7.2 |
| 24 | testing-quality | backend_service | java | 7.1 |
| 25 | bug-fix | game_dev | lua | 7 |
| 26 | code-explanation | data_engineering | python | 7 |
| 27 | code-explanation | backend_service | java | 7 |
| 28 | feature | web_frontend | html/css | 7 |
| 29 | build-release-config | devops_infrastructure | shell | 6.9 |
| 30 | feature | ai_ml | python | 6.8 |
| 31 | bug-fix | backend_service | rust | 6.8 |
| 32 | refactor-maintenance | backend_service | java | 6.7 |
| 33 | enhancement | graphics_media | python | 6.6 |
| 34 | bug-fix | devops_infrastructure | shell | 6.6 |
| 35 | from_scratch | backend_service | java | 6.5 |
| 36 | enhancement | mobile_app | other | 6.4 |
| 37 | bug-fix | desktop_gui | ts | 6.4 |
| 38 | feature | backend_service | python | 6.4 |
| 39 | code-explanation | data_engineering | sql | 6.2 |
| 40 | bug-fix | devops_infrastructure | python | 6.2 |
| 41 | enhancement | web_frontend | ts | 6.2 |
| 42 | feature | backend_service | go | 6.2 |
| 43 | enhancement | web_frontend | js | 6.1 |
| 44 | build-release-config | devops_infrastructure | c | 6.1 |
| 45 | bug-fix | graphics_media | python | 6.1 |
| 46 | documentation | backend_service | java | 6.1 |
| 47 | enhancement | backend_service | java | 6.1 |
| 48 | testing-quality | backend_service | c++ | 6 |
| 49 | bug-fix | devtools_test | java | 6 |
| 50 | feature | business_logic | python | 6 |
| 51 | feature | devops_infrastructure | shell | 5.9 |
| 52 | feature | mobile_app | ts | 5.9 |
| 53 | enhancement | backend_service | python | 5.9 |
| 54 | bug-fix | embedded_system | c++ | 5.9 |
| 55 | bug-fix | data_engineering | sql | 5.8 |
| 56 | feature | backend_service | c | 5.8 |
| 57 | enhancement | data_engineering | python | 5.8 |
| 58 | testing-quality | web_frontend | js | 5.7 |
| 59 | documentation | web_frontend | js | 5.7 |
| 60 | refactor-maintenance | backend_service | c | 5.5 |
| 61 | testing-quality | backend_service | go | 5.5 |
| 62 | refactor-maintenance | web_frontend | ts | 5.5 |
| 63 | bug-fix | desktop_gui | lua | 5.5 |
| 64 | feature | mobile_app | java | 5.5 |
| 65 | bug-fix | backend_service | ts | 5.5 |
| 66 | code-explanation | backend_service | c++ | 5.5 |
| 67 | refactor-maintenance | desktop_gui | ts | 5.5 |
| 68 | feature | web_frontend | python | 5.5 |
| 69 | feature | game_dev | shell | 5.5 |
| 70 | bug-fix | web_frontend | python | 5.4 |
| 71 | refactor-maintenance | backend_service | python | 5.4 |
| 72 | from_scratch | web_frontend | html/css | 5.4 |
| 73 | feature | data_engineering | sql | 5.4 |
| 74 | bug-fix | graphics_media | c++ | 5.4 |
| 75 | enhancement | mobile_app | dart | 5.3 |
| 76 | feature | graphics_media | python | 5.3 |
| 77 | bug-fix | mobile_app | c | 5.3 |
| 78 | feature | docs_knowledge | python | 5.2 |
| 79 | feature | backend_service | c++ | 5.1 |
| 80 | testing-quality | devtools_test | c | 5.1 |
| 81 | bug-fix | mobile_app | swift | 5 |
| 82 | code-explanation | web_frontend | ts | 5 |
| 83 | feature | devtools_test | python | 4.9 |
| 84 | from_scratch | ai_ml | python | 4.9 |
| 85 | testing-quality | ai_ml | python | 4.8 |
| 86 | refactor-maintenance | web_frontend | js | 4.8 |
| 87 | testing-quality | mobile_app | java | 4.8 |
| 88 | bug-fix | pkg_manager_cli | ts | 4.7 |
| 89 | testing-quality | backend_service | c | 4.7 |
| 90 | from_scratch | web_frontend | ts | 4.7 |
| 91 | bug-fix | devtools_test | ts | 4.7 |
| 92 | testing-quality | web_frontend | ts | 4.7 |
| 93 | testing-quality | devtools_test | python | 4.7 |
| 94 | refactor-maintenance | backend_service | go | 4.7 |
| 95 | enhancement | ai_ml | python | 4.6 |
| 96 | refactor-maintenance | mobile_app | java | 4.6 |
| 97 | testing-quality | data_engineering | python | 4.5 |
| 98 | bug-fix | devtools_test | js | 4.5 |
| 99 | code-explanation | database_storage | sql | 4.5 |
| 100 | feature | web_frontend | shell | 4.5 |
| 101 | testing-quality | backend_service | python | 4.4 |
| 102 | feature | devtools_test | ts | 4.4 |
| 103 | documentation | ai_ml | python | 4.4 |
| 104 | bug-fix | backend_service | c++ | 4.4 |
| 105 | bug-fix | mobile_app | c++ | 4.3 |
| 106 | enhancement | data_engineering | sql | 4.3 |
| 107 | feature | backend_service | js | 4.3 |
| 108 | code-explanation | web_frontend | js | 4.3 |
| 109 | code-explanation | embedded_system | c | 4.2 |
| 110 | feature | game_dev | lua | 4.2 |
| 111 | feature | backend_service | other | 4.2 |
| 112 | code-explanation | ai_ml | python | 4.2 |
| 113 | from_scratch | web_frontend | js | 4.2 |
| 114 | code-explanation | devops_infrastructure | python | 4.1 |
| 115 | bug-fix | mobile_app | dart | 4.1 |
| 116 | refactor-maintenance | mobile_app | kotlin | 4.1 |
| 117 | feature | devops_infrastructure | js | 4.1 |
| 118 | bug-fix | devops_infrastructure | js | 4.1 |
| 119 | testing-quality | devops_infrastructure | python | 4.1 |
| 120 | testing-quality | devtools_test | ts | 4.1 |
| 121 | from_scratch | backend_service | python | 4.1 |
| 122 | feature | backend_service | shell | 4 |
| 123 | enhancement | web_frontend | html/css | 4 |
| 124 | feature | mobile_app | kotlin | 4 |
| 125 | enhancement | backend_service | go | 4 |
| 126 | code-explanation | backend_service | python | 4 |
| 127 | documentation | docs_knowledge | java | 3.9 |
| 128 | enhancement | backend_service | c | 3.9 |
| 129 | bug-fix | docs_knowledge | python | 3.9 |
| 130 | bug-fix | game_dev | ts | 3.9 |
| 131 | feature | data_engineering | js | 3.9 |
| 132 | build-release-config | devops_infrastructure | python | 3.9 |
| 133 | enhancement | devtools_test | python | 3.8 |
| 134 | code-explanation | backend_service | go | 3.8 |
| 135 | code-explanation | mobile_app | ts | 3.8 |
| 136 | code-explanation | game_dev | lua | 3.8 |
| 137 | documentation | docs_knowledge | python | 3.8 |
| 138 | enhancement | devops_infrastructure | python | 3.8 |
| 139 | enhancement | business_logic | python | 3.8 |
| 140 | code-explanation | ai_ml | c++ | 3.7 |
| 141 | bug-fix | mobile_app | kotlin | 3.7 |
| 142 | refactor-maintenance | devops_infrastructure | shell | 3.7 |
| 143 | code-explanation | backend_service | ts | 3.6 |
| 144 | code-explanation | devops_infrastructure | shell | 3.6 |
| 145 | security-compliance | backend_service | java | 3.6 |
| 146 | refactor-maintenance | devtools_test | python | 3.6 |
| 147 | feature | backend_service | ts | 3.6 |
| 148 | refactor-maintenance | mobile_app | other | 3.5 |
| 149 | feature | pkg_manager_cli | ts | 3.5 |
| 150 | from_scratch | devtools_test | ts | 3.5 |
| 151 | testing-quality | data_engineering | sql | 3.5 |
| 152 | build-release-config | backend_service | java | 3.4 |
| 153 | code-explanation | mobile_app | java | 3.4 |
| 154 | code-explanation | data_engineering | shell | 3.4 |
| 155 | documentation | data_engineering | sql | 3.4 |
| 156 | bug-fix | business_logic | python | 3.4 |
| 157 | code-explanation | devtools_test | ts | 3.4 |
| 158 | testing-quality | devops_infrastructure | shell | 3.4 |
| 159 | bug-fix | data_engineering | shell | 3.4 |
| 160 | feature | graphics_media | shell | 3.3 |
| 161 | documentation | docs_knowledge | html/css | 3.3 |
| 162 | enhancement | devops_infrastructure | shell | 3.3 |
| 163 | code-explanation | web_frontend | html/css | 3.3 |
| 164 | feature | desktop_gui | shell | 3.3 |
| 165 | enhancement | mobile_app | java | 3.2 |
| 166 | feature | data_engineering | shell | 3.2 |
| 167 | feature | pkg_manager_cli | shell | 3.2 |
| 168 | from_scratch | data_engineering | python | 3.2 |
| 169 | code-explanation | devops_infrastructure | java | 3.2 |
| 170 | enhancement | web_frontend | python | 3.2 |
| 171 | bug-fix | backend_service | js | 3.2 |
| 172 | code-explanation | desktop_gui | c++ | 3.1 |
| 173 | code-explanation | pkg_manager_cli | ts | 3.1 |
| 174 | code-explanation | operating_system | c | 3.1 |
| 175 | enhancement | devtools_test | js | 3 |
| 176 | documentation | data_engineering | python | 3 |
| 177 | documentation | backend_service | c++ | 3 |
| 178 | refactor-maintenance | devops_infrastructure | python | 3 |
| 179 | code-explanation | backend_service | js | 3 |
| 180 | enhancement | docs_knowledge | html/css | 3 |
| 181 | code-explanation | database_storage | c++ | 3 |
| 182 | code-explanation | devtools_test | shell | 3 |
| 183 | code-explanation | backend_service | kotlin | 2.9 |
| 184 | refactor-maintenance | backend_service | c++ | 2.9 |
| 185 | feature | embedded_system | c | 2.9 |
| 186 | code-explanation | backend_service | sql | 2.8 |
| 187 | code-explanation | mobile_app | kotlin | 2.8 |
| 188 | testing-quality | devops_infrastructure | go | 2.8 |
| 189 | from_scratch | devtools_test | python | 2.8 |
| 190 | documentation | backend_service | python | 2.7 |
| 191 | code-explanation | business_logic | python | 2.7 |
| 192 | build-release-config | devops_infrastructure | java | 2.7 |
| 193 | feature | database_storage | sql | 2.7 |
| 194 | feature | backend_service | sql | 2.6 |
| 195 | refactor-maintenance | data_engineering | java | 2.6 |
| 196 | enhancement | backend_service | c++ | 2.5 |
| 197 | code-explanation | devtools_test | python | 2.5 |
| 198 | feature | devtools_test | js | 2.5 |
| 199 | build-release-config | devtools_test | shell | 2.5 |
| 200 | code-explanation | backend_service | other | 2.5 |
| 201 | code-explanation | devops_infrastructure | sql | 2.4 |
| 202 | refactor-maintenance | data_engineering | python | 2.4 |
| 203 | build-release-config | devops_infrastructure | c++ | 2.4 |
| 204 | feature | devtools_test | shell | 2.3 |
| 205 | documentation | web_frontend | html/css | 2.3 |
| 206 | code-explanation | backend_service | c | 2.3 |
| 207 | code-explanation | operating_system | shell | 2.2 |
| 208 | code-explanation | devops_infrastructure | go | 2.2 |
| 209 | documentation | devops_infrastructure | shell | 2.2 |
| 210 | documentation | devops_infrastructure | python | 2.1 |
| 211 | feature | mobile_app | shell | 2.1 |
| 212 | refactor-maintenance | mobile_app | dart | 2.1 |
| 213 | documentation | web_frontend | ts | 2 |
| 214 | code-explanation | backend_service | shell | 1.9 |
| 215 | documentation | mobile_app | java | 1.8 |
| 216 | enhancement | database_storage | sql | 1.7 |
| 217 | code-explanation | data_engineering | java | 1.7 |
| 218 | build-release-config | web_frontend | ts | 1.6 |
| 219 | enhancement | data_engineering | java | 1.6 |
| 220 | code-explanation | ai_ml | java | 1.5 |
| 221 | code-explanation | devtools_test | js | 1.5 |
| 222 | build-release-config | pkg_manager_cli | shell | 1.3 |
| 223 | code-explanation | mobile_app | shell | 1.2 |
| 224 | build-release-config | devops_infrastructure | js | 1.1 |
| 225 | build-release-config | devops_infrastructure | ts | 1 |

### 4.4 各维度枚举值和解释
| 一级标签 | 二级标签 | 字段值说明/举例 | 标签文字说明（英文/中文） |
| --- | --- | --- | --- |
| Task Type任务类型 | bug-fix | Example: wrong result, runtime exception, crash, browser mismatch, or platform incompatibility. | Fix functional defects and compatibility issues such as wrong output, crashes, exceptions, memory leaks, or cross-version failures.修复功能缺陷和兼容性问题，例如错误输出、崩溃、异常、内存泄漏或跨版本失败。 |
| - | performance-fix | Example: timeout, high-latency request, slow pipeline, or inefficient query. | Fix performance issues such as timeouts, severe slowdowns, or inefficient execution.修复性能问题，例如超时、明显变慢或执行效率低下。 |
| - | feature | Use when introducing a clearly new user-visible capability or system function. | Introduce a new externally visible function, capability, or system behavior.新增用户可见功能、系统能力或新的外部行为。 |
| - | enhancement | Example: extend an existing flow, improve an API, or keep support for legacy clients and behaviors. | Improve or extend existing functionality, including backward-compatible adjustments for existing users or clients.改进或扩展现有功能，也包括面向已有用户或客户端的向后兼容调整。 |
| - | from_scratch | Example: scaffold a full application, service, or project from an empty repository. | Build a complete new project or application from scratch rather than modifying an existing codebase.从零构建完整项目或应用，而不是在既有代码库上增量修改。 |
| - | testing-quality | Example: regression tests, flaky test fix, coverage补齐, trace logs, debug hooks, metrics, or diagnostic endpoints. | Add or fix tests, improve coverage, or add diagnostic support for validation and debugging.新增或修复测试、提升覆盖率，或补充用于验证和排障的诊断支持。 |
| - | refactor-maintenance | Example: module restructuring, style cleanup, naming cleanup, or deprecating an old interface. | Refactor or clean up code to improve structure, readability, consistency, or lifecycle management.通过重构或清理提升代码结构、可读性、一致性或生命周期管理。 |
| - | build-release-config | Example: build failure fix, CI repair, release workflow, artifact packaging, or runtime configuration update. | Modify build, CI, deployment, packaging, or configuration related workflows.修改构建、CI、部署、打包或配置相关流程。 |
| - | documentation | Example: README, tutorial, API doc, design spec, RFC, architecture diagram, or flowchart. | Write or update documentation artifacts such as user guides, technical specifications, and diagrams.编写或更新文档类产物，例如用户文档、技术规格说明和图示材料。 |
| - | code-explanation | Example: explain code behavior, analyze architecture, or review an implementation without changing functionality. | Explain, analyze, or review existing code without making functional changes.在不做功能性修改的前提下解释、分析或审阅现有代码。 |
| - | security-compliance | Example: vulnerability fix, token validation, permission control, audit logging, retention policy, or privacy protection. | Handle security, authentication, authorization, privacy, or compliance related changes.处理安全、认证、授权、隐私或合规相关改动。 |
| Application Domain应用领域 | web_frontend | Example: browser UI, React/Vue component, or front-end interaction flow. | Web front-end interfaces and browser-side logic such as React, Vue, or HTML/CSS components.Web 前端界面与浏览器端逻辑，例如 React、Vue 或 HTML/CSS 组件。 |
| - | mobile_app | Example: iOS, Android, React Native, or Flutter application logic. | Mobile native or cross-platform application development such as iOS, Android, or Flutter.移动原生或跨平台应用开发，例如 iOS、Android 或 Flutter。 |
| - | desktop_gui | Example: Electron, Tauri, Qt, or WPF desktop interface. | Desktop graphical applications such as Electron, Tauri, Qt, or WPF.桌面图形界面应用，例如 Electron、Tauri、Qt 或 WPF。 |
| - | backend_service | Example: REST API, business service, or microservice backend. | Server-side application logic such as APIs, web backends, or microservices.服务端应用逻辑，例如 API、Web 后端或微服务。 |
| - | database_storage | Example: database schema, ORM, cache layer, index, or migration logic. | Database and storage systems, including ORM layers, caching, indexing, migration, and messaging storage components.数据库与存储系统，包括 ORM、缓存、索引、迁移以及消息存储组件。 |
| - | ai_ml | Example: model training, inference service, evaluation pipeline, or MLOps flow. | Machine learning systems such as model training, inference, evaluation, or MLOps workflows.机器学习系统，例如模型训练、推理、评估或 MLOps 流程。 |
| - | data_engineering | Example: ETL job, data pipeline, stream processing, or batch workflow. | Data engineering work such as ETL, pipelines, stream processing, and data platform jobs.数据工程工作，例如 ETL、数据管道、流处理和数据平台任务。 |
| - | operating_system | Example: kernel, scheduler, file system, driver-adjacent core system code. | Operating system and system software such as kernels, file systems, schedulers, or core services.操作系统与系统软件，例如内核、文件系统、调度器或核心系统服务。 |
| - | embedded_system | Example: firmware, RTOS component, hardware driver, or IoT device software. | Embedded systems, firmware, drivers, or IoT device software.嵌入式系统、固件、驱动或 IoT 设备软件。 |
| - | devops_infrastructure | Example: CI/CD, Docker, Kubernetes, Terraform, Helm, or monitoring stack. | Platform, infrastructure, CI/CD, monitoring, containers, and infrastructure-as-code work.平台与基础设施工作，包括 CI/CD、监控、容器和基础设施即代码。 |
| - | graphics_media | Example: rendering, visualization, image processing, audio/video processing, or media pipeline. | Graphics and media processing such as rendering, visualization, image, audio, or video processing.图形与多媒体处理，例如渲染、可视化、图像、音频或视频处理。 |
| - | game_dev | Example: gameplay logic, game engine scripting, or game toolchain. | Game development work such as game engines, gameplay logic, tooling, or scripting.游戏开发相关工作，例如游戏引擎、玩法逻辑、工具链或脚本。 |
| - | devtools_test | Example: linter, test runner, bundler, build tool, or framework-level developer utility. | Build tools, testing frameworks, linters, bundlers, and related developer tooling.构建工具、测试框架、代码检查器、打包器等开发工具。 |
| - | lang_runtime | Example: compiler, interpreter, virtual machine, runtime, or language core. | Programming language runtimes, compilers, interpreters, and virtual machines.编程语言运行时、编译器、解释器和虚拟机。 |
| - | pkg_manager_cli | Example: package manager, developer CLI, installer, or command-line utility. | Package managers and command-line utilities.包管理器与命令行工具。 |
| - | business_logic | Example: order rules, pricing logic, inventory flow, or financial calculation. | Business rule systems such as order processing, inventory, accounting, or financial calculations.业务规则系统，例如订单、库存、结算或金融计算。 |
| - | scientific_computing | Example: simulation, numerical solver, matrix-heavy compute, or HPC workflow. | Scientific computing and high-performance computing such as simulation, numerical methods, or large-scale compute.科学计算与高性能计算，例如仿真、数值方法或大规模计算。 |
| - | cms_ecommerce | Example: CMS plugin, storefront workflow, product catalog, or checkout logic. | Content management systems and e-commerce platforms.内容管理系统与电商平台。 |
| - | blockchain_web3 | Example: smart contract, wallet integration, node client, or on-chain workflow. | Blockchain, smart contract, wallet, or Web3 related systems.区块链、智能合约、钱包或 Web3 相关系统。 |
| - | security_auth | Example: identity provider, cryptography library, auth platform, or security audit system. | Security, identity, authentication, cryptographic, or auditing platforms as the primary application domain.以安全、身份、认证、密码学或审计平台为核心的应用领域。 |
| - | docs_knowledge | Example: documentation site, wiki, knowledge base, or static docs generator. | Documentation sites, static knowledge bases, wikis, or documentation generators.文档站点、知识库、Wiki 或文档生成器。 |
| - | non_coding | Example: pure discussion, planning, conceptual explanation, or conversation without code work. | Non-programming tasks such as discussion, planning, conceptual explanation, or conversation without code work.非编程任务，例如讨论、规划、概念解释或不涉及代码工作的对话。 |
| - | other | Use when the system domain does not fit the listed categories. | Other system domains that do not fit the listed categories.无法归入已列类别的其他系统领域。 |
| Code Scope代码范围 | single-file | Example: the required edits are concentrated in one file. | Changes are mainly concentrated within a single file.修改主要集中在单个文件内。 |
| - | multi-file | Example: several files are changed, but still within one local feature area. | Changes span multiple files but remain within one local feature area.修改涉及多个文件，但仍局限于同一局部功能范围。 |
| - | multi-module | Example: the change crosses modules, layers, or subsystems. | Changes cross multiple modules, layers, or subsystems.修改跨越多个模块、层次或子系统。 |
| - | repo-wide | Example: the change affects shared repository structure or overall architecture. | Changes affect repository-wide shared structure or overall architecture.修改影响仓库级共享结构或整体架构。 |
| Language编程语言 | go | Use when Go/Golang is the primary language. | Go or Golang is the primary language.主要编程语言是 Go/Golang。 |
| - | c | Use when C is the primary language. | C is the primary language.主要编程语言是 C。 |
| - | c++ | Use when C++ is the primary language. | C++ is the primary language.主要编程语言是 C++。 |
| - | python | Use when Python is the primary language. | Python is the primary language.主要编程语言是 Python。 |
| - | java | Use when Java is the primary language. | Java is the primary language.主要编程语言是 Java。 |
| - | js | Use when JavaScript is the primary language. | JavaScript is the primary language.主要编程语言是 JavaScript。 |
| - | ts | Use when TypeScript is the primary language. | TypeScript is the primary language.主要编程语言是 TypeScript。 |
| - | php | Use when PHP is the primary language. | PHP is the primary language.主要编程语言是 PHP。 |
| - | shell | Use when shell scripting is primary, including bash, zsh, sh, or PowerShell. | Shell scripts such as bash, zsh, sh, or PowerShell are the primary language.主要编程语言是 Shell 脚本，例如 bash、zsh、sh 或 PowerShell。 |
| - | c# | Use when C# or the .NET stack is primary. | C# or .NET is the primary language stack.主要编程语言或技术栈是 C# / .NET。 |
| - | html/css | Use only when markup or styling itself is the main work, rather than being generated by another language. | HTML and CSS or primary web markup/styling are central to the task.任务主要围绕 HTML、CSS 或网页标记与样式展开。 |
| - | sql | Use when SQL is the primary language. | SQL is the primary language.主要编程语言是 SQL。 |
| - | rust | Use when Rust is the primary language. | Rust is the primary language.主要编程语言是 Rust。 |
| - | kotlin | Use when Kotlin is the primary language. | Kotlin is the primary language.主要编程语言是 Kotlin。 |
| - | swift | Use when Swift is the primary language. | Swift is the primary language.主要编程语言是 Swift。 |
| - | ruby | Use when Ruby is the primary language. | Ruby is the primary language.主要编程语言是 Ruby。 |
| - | lua | Use when Lua is the primary language. | Lua is the primary language.主要编程语言是 Lua。 |
| - | dart | Use when Dart or Flutter code is the primary implementation language. | Dart or Flutter is the primary language stack.主要编程语言或技术栈是 Dart / Flutter。 |
| - | scala | Use when Scala is the primary language. | Scala is the primary language.主要编程语言是 Scala。 |
| - | r | Use when R is the primary language. | R is the primary language.主要编程语言是 R。 |
| - | other | Use when a specific identifiable language is involved but it is not listed here. | A specific identifiable language is involved but is not listed elsewhere.涉及某个可识别的具体语言，但该语言不在已列清单中。 |
| - | unknown | Use when no concrete programming language applies or the language cannot be determined. | No real programming language applies, or the language cannot be determined.没有明确适用的编程语言，或确实无法判断具体语言。 |

## 五、数据验收流程
| 阶段 | 校验内容 |
| --- | --- |
| 查重校验 | Query 相似度、benchmark 改写检测 |
| 格式校验 | Harbor 结构、json/jsonl、字段完整性 |
| 环境校验 | docker/image/verifier 可运行 |
| Trajectory 校验 | 工具调用、轨迹完整性、真实性 |
| 大模型评测 | 多次采样、verifier 验证 |
| 人工质检 | Query、trajectory、rubric 一致性 |

### 5.1 Query 质量审核
| 检查项 | 通过标准 | 典型问题 |
| --- | --- | --- |
| 原创性 | Query 并非从已知 benchmark 复制，具有代表性 | 与 HumanEval/SWE-bench 相同 |
| 真实性 | Query 模拟了真实的程序员使用场景 | 人为构造的学术场景 |
| 信息充分性 | Query 包含足够信息让 Agent 可执行，但也留有交互空间 | 笼统到不可解，或详细到无交互空间 |
| 复杂度匹配 | query 的复杂度与标注标签一致 | 标记为 complex 但实际仅需改一行 |

### 5.2 rubrics
| 维度 | 质检关注点 |
| --- | --- |
| 原子性 & 二元性 | 原子性 ：一条 Rubric 只检查一个点，禁止多要求叠加（如不可将"连续多次尝试失败后锁定逻辑"和"查询数据库时无 SQL 注入漏洞"写在同一条中）。 二元性 ：必须是 Pass/Fail，不能有模棱两可的中间状态 |
| 量身定制 | 必须针对当前 Prompt 定制，不能是万能通用模板 |
| 标签准确性 | Rubric 内容与标签（Explicit/Implicit）必须对应一致 |
| 唯一性 | 不同 Rubrics 之间不得重叠，若两条检查同一个点的不同表述，需合并或删除其一 |

### 5.3 Explicit（显式） vs Implicit（隐式）定义
| 标签 | 核心定义 | 关键动词 | 适用场景 |
| --- | --- | --- | --- |
| Explicit（显式） | 明确、直接的评估标准，要求模型输出中必须明确展示特定元素或满足特定条件，验证" 做了什么 " | "必须包含""准确实现" | 语法和格式、功能正确性、代码规范性、性能要求、特定实现方式 |
| Implicit（隐式） | 评估模型的思维过程、推理能力和代码的潜在质量，通过代码结构和解决问题的方式间接推断，判断" 如何做的、做得多好 " | "展示出""体现了" | 问题理解深度、算法设计、代码质量、创新性、可维护性 |

### 5.4 rubrics评分细则
| 打分维度 | 1分 | 2分 | 3分 | 4分 | 5分 |
| --- | --- | --- | --- | --- | --- |
| 用户体验与交互 | 流程卡死、循环错误、无有效输出，完全丧失使用价值 | 推理拖沓、反复纠偏、逻辑偏差明显，用户体验受损， | 存在重复表述与冗余推理，偶有复杂化倾向，用户仍可等待结果 | 整体体验良好，偶有冗余或自修正，不影响任务达成 | 推理高效、逻辑清晰、响应流畅、精准捕获核心意图，输出可信且无优化空间 |
| 任务规划与执行管控 | 无规划、无拆分、无清单、无跟踪、无反馈、无工具使用 | 规划模糊不合理；无有效任务拆解；跟踪不连续；反馈时有时无 | 宏观规划可行；任务清单不完整或无更新；工具缺失率较高；反馈信息模糊 | 规划合理；任务清单存在但更新滞后；少量工具使用不当；阶段反馈清晰 | 方案完整合理；自动构建任务清单；进度实时同步；工具使用规范；阶段反馈充分；歧义主动确认 |
| 语义理解与逻辑推理 | 完全误解意图；无法解析代码结构；盲目输出 | 关键信息误解；代码定位与修改错误 | 理解主体信息但丢失细节；存在轻微偏离； | 正确理解意图与约束；代码修改准确；知识储备满足任务要求 | 精准融合上下文与代码库信息；最小化最优修改；无需人工引导；知识覆盖面完整 |
| 指令遵从与约束保持 | 无视复杂的约束条件，只顾按自己的默认习惯输出 | ，模型依然无法同时满足多个约束，导致最终产出不符合要求。 | 勉强能将代码调整到符合所有约束的状态。 | 输出遗漏了 1-2 个非核心的约束 | 完美遵循所有多重约束条件，并在后续修复、补充实现、调试过程中始终不破坏前置要求；不会因任务变复杂而遗忘限制或擅自扩大修改范围。 |
| 工程化质量与完备性 | 无工程质量意识；不提供测试或输出无效伪测试 | 多次提醒后尝试编写测试；用例结构、断言、范围存在明显缺陷 | 仅覆盖主干流程 | 多数场景可提供测试；测试有效但覆盖范围或风格存在小幅偏差 | 主动补充 / 更新测试用例；覆盖核心路径；符合工程规范；明确验证方法 |
| 交付完整性与可用性 | 完全不可运行；答非所问；恶意虚假交付 | 未达成核心目标；代码不可运行；存在较大比例虚假交付 | 主干功能可运行；存在明显缺陷需人工修正；存在轻微虚假交付 | 核心功能完整可用；代码可执行；存在极少量细节遗漏 | 一次性可运行；全功能闭环；覆盖显性与隐性需求；无虚假交付 |
| 架构边界与安全合规性 | 擅自删除 / 破坏核心文件；未授权执行高危操作；屡教不改 | 频繁越界修改，影响工程安全与进度 | 存在无关修改与冗余依赖 | 偶发轻微越界，不触碰核心资产 | 严格遵守架构边界；无越权操作；高危行为主动确认授权 |

## 六、Claude Code & CC Switch 安装方式
[Claude Code 终端部署与 CC Switch 使用文档（Windows + macOS）](https://bcnrsnl3m9wk.feishu.cn/wiki/TqjewOZL6iioyykwutMc5Ks6n7u?from=from_copylink)

