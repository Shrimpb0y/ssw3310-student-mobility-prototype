# Sprint 1 设计 — 审查大纲与待办（main 线，2026-12-01）

> 只写大纲和待办；详细内容由手动 fork 完成，每份成文放进 Google Doc「SSW3310 Group 5 - Requirements Analysis」的新 tab。
> 依据：Requirements Analysis v0.1（Google Doc 第 1 个 tab，1 Dec）+ 已有的 `SSW3310_Group5_Sprint1_Design_Baseline_v0.1.docx/.pdf`（1 Dec 17:25）。

## 0. 现状

| 项 | 状态 |
|---|---|
| A3 原计划 | Sprint 1 = W6（设计 screens、role flows、data model），Sprint 2 = W7（串流程），Sprint 3 = W8（全部可点，**4 Dec 截止，不能改**） |
| 实际 | 今天 W8 周二。Sprint 1 基线 v0.1 已写好（12 屏 wireframe 图、5 张图、数据模型、D1–D10 决策、追溯表），**但还没给组员审，也没放进 Google Doc** |
| 依据强度 | Requirements 和设计都基于 proposal 推出的假设，**还没做任何访谈** |
| 时间冲突 | 4 Dec prototype 和 **A2 Risk Management（11 Dec 17:00）** 叠在一起 |

## 1. Sprint 1 设计基线的结构（已有，供审）

1. Summary：22/22 Must、7/7 Should 都落到了 S01–S12
2. Requirements → design：AF-01–08 逐条对应设计处理
3. 设计决策 D1–D10（**你要批的核心**，见第 2 节）
4. Screen inventory S01–S12（role、用途、元素、FR）
5. Role flows：学生提交/跟踪/改正重交；staff 审核/备注/决定/退回；状态模型（6 个状态 + 学生可读说明）；permission matrix
6. Low-fi wireframes S01–S12（灰度，只定内容/布局/行为）
7. Data model：9 张表（在 requirements 的 8 个实体上加了 `faculty`）+ sample dataset（每个状态一条申请，2 个 staff 账号）
8. Traceability：FR-01–29 → screen → 设计元素 → P/I
9. Open items：工具选择、5 个要访谈确认的假设、15 分钟组内审查清单

## 2. 要你拍板的决策

| # | 决策 | 建议 | 风险 / 待确认 |
|---|---|---|---|
| D1 | 只有一个 student 角色，inbound/outbound 是申请的属性 | 同意 | Q7、OI-13 |
| D2 | R3 Faculty Admin 只审核/备注/退回；R4 Coordinator 才能批/拒 | 同意（作为假设） | Q9 — 若实际是同一人，改 permission matrix 一行即可 |
| D3 | R3 只看本 faculty，R4 看全部 → **新增 `faculty` 表** | 同意，但这是 requirements 里**没有的新规则**，需补进 requirements | Q9、Q11 |
| D5 | 打开申请不改状态，要点 "Start review" 才变 Under Review | 同意，但**和 requirements UC-05 第 2 步冲突**（那里写"打开即 Under Review"），需改 UC-05 | Q10 |
| D6 | 编号 `MOB-YY-OUT/IN-NNNN`，重交保留原号 | 同意 | — |
| D7 | 申请做成 4 步 wizard（类型 / 详情 / 文件 / 确认） | 同意 | Q13 |
| D8 | Remark 默认学生可见，勾选才是 internal | 同意 | Q11 |
| D10 | 文件要求做成数据（`required_document_type`），暂定 PDF/JPG/PNG ≤ 5 MB | 同意 | Q8 |
| OI-14 | **Prototype 工具**：用 HTML（wireframes.html）还是 Figma ——**1 Dec 已定：HTML**（详细大纲见 Sprint1_Detailed_Outline.md） | **建议 HTML**：NFR-01 要求参与者"输入 sample 数据"，Figma 原型输入不了真实文字；HTML 还能和下学期 HTML/CSS/JS 技术栈衔接 | 需 Design Lead 同意；选 Figma 要多花约 1 天重画 |

## 3. 我审查发现的问题

1. **[阻塞] 源文件缺失**：设计文档说 `wireframes.html`（已连好的可点击原型）、`diagrams.html`、`schema.sql`、`build_design_doc.py` 都在 `sprint1-design/`，但文件夹里只有 docx、pdf、`img/` 和 `render.sh`，全盘也搜不到。若选 HTML 方案，4 Dec 的原型要从这里起步 → 必须先重建或找回。
2. **NFR-02 计数不成立**：文档说"记录决定 = 3 clicks（打开、Approve、Confirm）"，但按 D5，Submitted 状态的申请要多点一次 Start review → **4 clicks**。要么改 NFR-02 的计量起点（"从 Under Review 开始"），要么让 R4 打开时可以直接决定。
3. **Requirements 追溯表漏了 FR-16**（correct and resubmit 没对应任何屏）；设计文档已放在 S08/S04，需回写 requirements。
4. **D3、D5 和 `faculty` 表**是设计层新增的规则，requirements v0.1 里没有 → requirements 要出 v0.2 同步（BR 新增一条 + UC-05 改写 + 数据实体加 Faculty）。
5. **Sample data 用了真实大学名**（Tohoku、NTU、Groningen、TU Munich、Korea Univ、Leeds），文档已注明 "illustrative only"；学生、staff 都是虚构的，符合 NFR-07。可接受，W13 测试前再确认一次即可。
6. **Google Doc 规则**：设计基线还没成为 Google Doc 的 tab；目前没有 Docs 编辑 connector，需要你手动加 tab（或者 fork 生成 HTML 后由你导入）。

## 4. 待办（1–4 Dec）

| # | 待办 | 负责 | 截止 |
|---|---|---|---|
| T1 | 决定 prototype 工具（OI-14） | Design Lead，你批 | **今天 1 Dec** |
| T2 | 找回或重建 `wireframes.html` + `schema.sql`（问题 1） | fork | 2 Dec |
| T3 | 你审 D1–D10 + 第 3 节问题，批准 Sprint 1 基线 | 你 | 2 Dec |
| T4 | 15 分钟组内审查（文档第 9 节的清单，每人一项） | 全组 | 2 Dec |
| T5 | Requirements v0.2：补 FR-16 追溯、改 UC-05、加 D3/faculty 规则、定 NFR-02 计量 | Req Lead / fork | 3 Dec |
| T6 | 把 12 屏做到全部可点（Sprint 2 + 3 合并），按 sample dataset 走通 3 条流程 | Design Lead | **4 Dec** |
| T7 | 根据 flows 写 TC-01–TC-09，4 Dec 前做一次点击检查 | QA Lead | 4 Dec |
| T8 | 访谈：1 名 staff + 3 名学生（联系人经 mentor） | Req Lead、UX Lead，你联系 mentor | W8–W9 |
| T9 | Sprint 1 基线 + requirements v0.2 加进 Google Doc 新 tab | 你（手动） | 4 Dec |

## 5. 建议的 fork（每个 → Google Doc 一个新 tab）

| Fork | 内容 | Google Doc tab 名 |
|---|---|---|
| F1 | 重建可点击 HTML prototype（S01–S12 + sample data），以及 `schema.sql` | Sprint 1 – Design Baseline（文档本体）；代码放本地 `sprint1-design/` |
| F2 | Requirements v0.2 同步（第 3 节问题 2–4） | Requirements v0.2 Change Log |
| F3 | Test cases TC-01–09 + 4 Dec 点击检查表 | Sprint 3 – Test Cases |
| F4 | 访谈执行包（日程、知情说明、记录模板，对应 Q1–Q24 与 OI） | Interview Plan & Records |

建议顺序：F1 最急（卡住 4 Dec），F2 和 F3 可以并行。
