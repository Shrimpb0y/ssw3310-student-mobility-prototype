# Sprint 1 详细大纲（fork：Sprint 1 内容）

> **状态（1 Dec 晚）**：大纲已批，B1–B4 按建议执行。A1–A4 已完成：`SSW3310_Group5_Sprint1_Design_Baseline_v0.2.docx/.pdf`（21 页）、`prototype/`、`diagrams.html` + `img/`、`schema.sql`；A5 在 v0.2 附录 A。三条演示路径和 S12-A–E 已在 Edge 里测过。
> 还没做：放进 Google Doc 新 tab（需你手动）、组内审查、键盘操作和 Firefox/手机检查、TC-01–09。

> 版本：outline v1，2026-12-01（W8 周二）
> 依据：Requirements Analysis v0.1（Google Doc 第 1 个 tab）、Sprint 1 Design Baseline v0.1（docx/pdf）、main 线的 [Sprint1_Review_Outline.md](Sprint1_Review_Outline.md)
> 已定：**Prototype 工具 = HTML**（OI-14 关闭）
> 本文件只定"写什么、做什么、怎么验收"，正文和代码等你批准后再写。成文英文，放 Google Doc 新 tab。

---

## A. 本 fork 的交付物

| # | 交付物 | 形式 | 去向 |
|---|---|---|---|
| A1 | Sprint 1 Design Baseline **v0.2**（在 v0.1 基础上修正审查问题、写入 HTML 决定） | HTML 源 → Google Doc 新 tab「Sprint 1 – Design Baseline」；同时导出 docx/pdf 留档 | `sprint1-design/` + Google Doc |
| A2 | **可点击 HTML prototype**（S01–S12，sample data，三条流程走通） | 纯 HTML/CSS/JS，无构建步骤，双击 `index.html` 即可打开 | `sprint1-design/prototype/` |
| A3 | 图源 `diagrams.html`（sitemap、2 条 role flow、状态图、ERD）+ `render.sh` 出 PNG | HTML + PNG | `sprint1-design/` |
| A4 | `schema.sql`（MySQL 草案 + sample data，本学期不执行） | SQL | `sprint1-design/` |
| A5 | Requirements v0.2 变更清单（只列需要回写的地方，回写本身由 requirements fork / Req Lead 做） | 表格，作为 A1 的附录 | A1 附录 |

不在本 fork 内：TC-01–09 正文（QA Lead / F3）、访谈执行（F4）、A2 Risk Management。

---

## B. 先要你拍板的 4 件事（写正文前确定）

| # | 问题 | 选项 | 建议 |
|---|---|---|---|
| B1 | **NFR-02 计数冲突**：按 D5，Submitted 的申请做决定要 4 次点击 | ① R4 在 Submitted 状态也能直接 Approve/Reject，系统自动先写一条 Under Review 历史，再写决定 → 3 clicks，历史完整；② 改 NFR-02 计量起点为"从 Under Review 开始" | **①**：不用改需求，审计历史也不丢 |
| B2 | D3（R3 只看本 faculty）+ 新 `faculty` 表 | 保留 / 删掉（R3、R4 都看全部） | **保留**，作为假设 A2 写进 requirements v0.2，Q9/Q11 确认 |
| B3 | D5（要点 Start review 才进入 Under Review）和 UC-05 第 2 步冲突 | 改 UC-05 / 改设计 | **改 UC-05**：只是查看不应改变状态 |
| B4 | Prototype 状态保存 | ① 只在页面内存（刷新就复位）；② `sessionStorage`（同一标签页内保留，关掉就复位） | **②**：测试时可以跨页走完整流程，每位测试者开新标签页就是干净数据 |

---

## C. A1 文档 v0.2 详细大纲（Google Doc tab「Sprint 1 – Design Baseline」）

每节写明：内容要点 / 来源 / 相对 v0.1 的变化 / 验收。

### 0 Document control
- 版本表：v0.1（1 Dec，初稿）→ v0.2（本次）；owner Design Lead，scope Scope Lead，approval PM
- 输入：Requirements v0.1、proposal A2/A3；输出给 Sprint 2/3、TC-01–09
- Evidence status：未访谈，假设都标 OI 编号
- **变化**：加 change log（v0.1→v0.2 的 6 项修改）

### 1 Summary（≤ 200 词）
- 三项 Sprint 1 产出：screens、role flows、data model
- 覆盖：22/22 Must、7/7 Should；Later 不出现在屏幕上
- 进度说明：Sprint 1 原定 W6，W8 关闭，与 Sprint 3 并行；4 Dec 截止不变
- **变化**：写明"工具已定为 HTML，prototype 即本设计的可执行版本"

### 2 Requirements analysis for design
- 表：AF-01–08 → 设计处理（沿用 v0.1）
- 覆盖率检查：Must/Should 计数、NFR-02 三项任务的点击数（**按 B1 结果重算**）
- **变化**：加一段"设计对需求的反馈"，列 A5 变更清单的摘要（FR-16 追溯、UC-05、faculty 规则、NFR-02）

### 3 Design decisions and assumptions
- 表 D1–D10（决策 / 理由 / 确认途径）
- 新增 **D11 Prototype technology = HTML/CSS/JS**（理由：NFR-01 需要真实键入；与下学期技术栈一致；任何浏览器可开）
- 新增 **D12 Decision from Submitted**（若 B1 选①）
- 新增 **D13 Prototype state in sessionStorage**（B4）
- 每条标 Assumption / Firm

### 4 Information architecture
- 4.1 Sitemap 图（按角色分 Student / Staff 两棵树 + S12 错误态）
- 4.2 Screen inventory 表 S01–S12：role、purpose、关键元素、FR
- 4.3 Navigation rules：header（角色名、Sign out、返回 dashboard）、面包屑 / wizard 步骤条
- **变化**：追溯里 S04/S08 补 FR-16

### 5 Role flows
- 5.1 Student：New → S03 → S04 → S05 → S06 → S07；Draft 分支；Returned → S08 → S04 → 重新提交
- 5.2 Staff：S09 → S10 → Start review / remark → S11（Approve / Reject / Return）
- 5.3 Status model：6 状态表（stored value、label + icon、学生看到的说明文字）+ 状态图
- 5.4 Permission matrix（Student / R3 / R4 × 8 个动作）
- 每条 flow 写 happy path + 2–3 个 alternative（与 UC-02/05/06 编号对应）
- **变化**：UC-05 按 B3 改写；状态图加 B1 的自动转移

### 6 Screen designs
- 每屏一小节，固定格式：
  - Purpose / Role / Entry points / Exits
  - Layout（区域列表）
  - Fields & controls 表（标签、类型、必填、校验规则、错误文字）
  - States（empty / normal / error / role-limited）
  - Requirements & decisions covered
  - 截图（从 HTML prototype 渲染，替换 v0.1 的灰度图）
- S12 拆成 S12-A sign-in error、B field validation、C missing document、D reject without reason、E no permission
- **变化**：截图来源改为真实 prototype；每屏加 fields 表（v0.1 只有要点）

### 7 Data model
- 7.1 ERD（9 表：user、student_profile、application、required_document_type、document、remark、status_history、faculty、partner_institution）
- 7.2 每表：字段、类型、键、约束、对应 FR/BR
- 7.3 枚举：mobility_type、status、remark visibility、role
- 7.4 Sample dataset：6 条申请（每状态 1 条）、4 个学生、2 个 staff、4 个 partner、2 个 faculty；全部虚构，大学名仅作示例（NFR-07）
- 7.5 prototype `data.js` 与 `schema.sql` 的对应关系（同一份 sample data）

### 8 Traceability
- FR-01–29 → screen → 设计元素 → P/I → TC 编号（TC 留空给 QA Lead 填）
- NFR-01–05、07、09 → 设计措施
- **变化**：加 TC 列；FR-16 补齐

### 9 Prototype build notes（新节）
- 怎么打开、怎么切角色、怎么复位数据
- 文件结构（见 D 节）
- 已知限制：不上传真文件、不做真认证、不做 search/report

### 10 Open items, review and hand-over
- 访谈要确认的假设（Q7、Q8、Q9/Q11、Q10/Q14、OI-13）
- 组内 15 分钟审查清单（每人一项）
- 交接给 Sprint 2/3（Design Lead）、TC（QA Lead）、requirements v0.2（Req Lead）

### Appendix A Requirements v0.2 change list（A5）
| # | 位置 | 改动 | 原因 |
|---|---|---|---|
| 1 | 追溯表 S04、S08 | 加 FR-16 | 漏项 |
| 2 | UC-05 步骤 2 | "打开即 Under Review" → "点 Start review 才进入" | D5 / B3 |
| 3 | 新 BR-08 + Assumption A2 | R3 只看本 faculty | D3 / B2 |
| 4 | 数据实体 | 加 Faculty | D3 |
| 5 | NFR-02 | 按 B1 的结论补说明 | B1 |
| 6 | OI-14 | 关闭：HTML | D11 |

---

## D. A2 HTML prototype 详细大纲

### D1 技术约束
- 纯 HTML + CSS + 原生 JS，不用框架和构建工具；不依赖外部 CDN（离线也能测）
- 单页 `index.html`，用 hash 路由（`#/s02`）切屏，方便直接链接到某一屏
- 桌面优先，≥ 360 px 宽也不横向滚动（NFR-05）
- 无障碍：label 绑定、键盘可操作、状态 = 图标 + 文字、对比度 AA（NFR-04、D9）
- 只用 sample data，页面角落固定显示 "Prototype – sample data only"（NFR-07）

### D2 文件结构
```
prototype/
  index.html        外壳 + 路由
  css/style.css     布局、组件、状态徽章
  js/data.js        sample dataset（和 schema.sql 同一份）
  js/store.js       sessionStorage 读写、复位
  js/screens.js     S01–S12 渲染
  js/rules.js       校验、状态转移、权限（permission matrix 单一来源）
  README.md         打开方式、角色切换、复位、已知限制
```

### D3 逐屏交互规格（要实现的行为）
| 屏 | 必须能做的事 | 状态 / 错误 |
|---|---|---|
| S01 | 输入 ID 或 email + 密码；4 个 "Sign in as" 按钮（2 学生、R3、R4） | 空字段 / 错误 → S12-A 通用提示 |
| S02 | 只列本人申请；New application；按状态显示 Continue / View / Correct | Returned 时顶部 Action needed 横幅；无申请时空状态 |
| S03 | 选 inbound / outbound，卡片列出所需文件 | — |
| S04 | 个人信息预填；按类型切换字段；Save draft；Next | 必填 / 格式错误逐字段提示（S12-B）；Returned 时顶部显示审核备注 |
| S05 | 清单来自 `required_document_type`；Attach 生成示例文件名；Replace / Remove | 缺文件时 Continue 禁用并点名（S12-C）；非 PDF/JPG/PNG 或 > 5 MB 的示例提示 |
| S06 | 汇总卡片 + 每块 Edit 链接；声明勾选；Submit | 未勾选声明不能提交 |
| S07 | 显示编号、时间、Submitted；回 dashboard | 计时任务在此结束 |
| S08 | 状态说明 + 下一步；学生可见备注；时间线；Correct and resubmit | 不显示 internal note |
| S09 | R3 看本 faculty、R4 看全部；newest first；waiting 计数 | 学生访问 → S12-E |
| S10 | Details / Documents / History 三个 tab；Start review；加备注（可选 internal）；决定面板 | R3 的 Approve/Reject 禁用并说明原因 |
| S11 | Approve / Reject / Return 三个确认框 | Reject、Return 不填原因不能确认（S12-D） |
| S12 | A–E 五种错误态都能触发 | — |

### D4 必须走通的 3 条演示路径（= 4 Dec 验收）
1. **学生提交（SMART 路径）**：S01 学生 → S02 → S03 → S04 → S05 → S06 → S07 → S02 看到新 Submitted
2. **Staff 决定**：S01 R4 → S09 → S10 Start review → 备注 → S11 Approve → 换学生登录在 S08 看到 Approved + 备注 + 时间线
3. **退回重交**：R3 → S10 → Return（填原因）→ 学生 S02 横幅 → S08 → S04 改正 → 重新提交，编号不变

### D5 验收清单（4 Dec 前 QA Lead 用）
- 12 屏都能从导航到达，没有死链
- 3 条路径各走 1 次无报错（浏览器 console 无错误）
- 每个 Must FR 在至少一屏可见
- NFR-02：三项任务点击数符合
- 360 px 宽可用；只用键盘能完成路径 1
- 复位按钮能恢复 sample data

---

## E. A4 schema.sql 大纲
- 9 张表的 `CREATE TABLE`（InnoDB、utf8mb4），主外键、`CHECK`/`ENUM`、唯一约束（application + document type）
- `status_history` 只追加（注释说明，下学期用 trigger / 应用层保证）
- `INSERT` sample data，与 `data.js` 一致
- 文件头注明：本学期不执行，仅作下学期起点

---

## F. 执行顺序与时间（你批准后）

| 时间 | 步骤 | 产出 |
|---|---|---|
| 1 Dec 晚 | 你审本大纲，定 B1–B4 | 批准的大纲 |
| 2 Dec | `data.js` + `rules.js` + S01–S08（学生侧） | 路径 1 能走通 |
| 2–3 Dec | S09–S12（staff 侧 + 错误态） | 路径 2、3 能走通 |
| 3 Dec | `diagrams.html` + 渲染截图；`schema.sql` | 图和 SQL |
| 3 Dec | 文档 v0.2 正文（HTML 源 → docx/pdf） | A1 |
| 3 Dec 晚 | 你导入 Google Doc 新 tab；组内 15 分钟审查 | 反馈 |
| 4 Dec | 按反馈修改；QA Lead 跑 D5 验收清单 | **Clickable mockup 交付** |

风险：如果 2 Dec 结束时路径 1 还走不通，就砍 Should 级功能（Draft、internal note、Return 流程），保住 4 个 Must 流程。
