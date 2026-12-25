# A2 §3.0 — Tool comparison（A1，2026-12-09）

> 报告正文（英文），可直接贴进 Google Doc A2 tab 的 3.0 节，替换旧草稿的 Table 7。
> 工具功能已于 9 Dec 2026 在各官网核实（见文末 References）。
> 选择 Irongate 的依据：3 Dec 已用它录入 R01–R05 并导出 CSV（`Irongate_Risk_Register_R01-R05_2026-12-03.csv`），本节把当时的选择写成正式理由。

---

## 3.0 Risk Management Tools

The team compared three free options for managing the Group 5 risk register. Each was judged on five criteria taken from the assignment and from the team's situation:

1. **Free to use** for the whole team, with no paid upgrade needed for the features this report uses.
2. **Little or no setup.** Six students with about 10 hours a week cannot spend a day installing a server (risk R05).
3. **Likelihood × impact scoring** that produces a ranked list, so the tool supports Sections 2.1.2 and 2.2.
4. **Visual output**, such as a heat map or matrix, to show the priorities.
5. **Export**, so the register can be kept as evidence and updated after each weekly review.

Table 7: Comparison of free risk management tools

| Criterion | Irongate Risk Register (free tool) | SimpleRisk Core (open source) | Spreadsheet risk register template (Google Sheets / Excel) |
|---|---|---|---|
| Cost | Free; a paid Pro version exists, but the free tool covers what this report needs | Free and open source, unlimited users | Free |
| Setup | None. Runs in a web browser; no sign-up, no installation | Must be installed on a server (scripted Linux install, virtual machine, Docker or manual); PHP and MySQL back end | None |
| Scoring | 5 × 5 likelihood × impact, scores 1–25, severity assigned automatically | Structured risk assessment questionnaires and a configurable risk appetite | Only what the team builds with formulas |
| Visual output | Heat map and live dashboard (counts by severity, treatment status and category) | Graphical dashboards and custom reports | Manual conditional formatting or charts |
| Treatment and tracking | Owner, treatment (Accept, Mitigate, Transfer, Avoid) and status for each risk | Mitigation planning with dates and effort, periodic management reviews, audit trail | Manual columns |
| Export and saving | Save as JSON; export to CSV | Built-in reports | Native file |
| Collaboration | None. Data stays in one browser, so one person maintains the register and shares the export | Multi-user with roles and permissions | Shared editing in Google Sheets |
| Fit for Group 5 | **Selected** | Too heavy to install and run for a one-semester student project | Fallback only; it is a table rather than a risk management tool |

**Selection: Irongate Risk Register (free tool).** It is the only option that is free, needs no installation and still provides likelihood × impact scoring, a heat map, a dashboard and CSV export. Its 1–5 scales match the team's rating scheme in Section 2.1.2, so the scores in Table 3 can be entered without conversion, and its published severity bands are adopted for the whole report (Table 8). The team first used it on 3 December 2026 to record the initial risks for the progress report.

SimpleRisk Core has the most complete risk management features (management reviews, audit trail, multi-user access), but it needs its own Linux server with PHP and MySQL. That would take time the team does not have (R05) and depends on the server skills the team is still building (R12). A spreadsheet template follows any formula exactly but adds no risk management function beyond what the team types in.

**Risk severity bands adopted from Irongate**

This report uses Irongate's severity bands throughout, in Section 2.2 as well as in the tool. Risk score = Likelihood × Impact, each rated 1–5, giving scores from 1 to 25.

Table 8: Risk severity bands (adopted from IRONGATE Risk Partners, 2026)

| Score range | Severity | Response |
|---|---|---|
| 20–25 | Critical | Immediate action required |
| 12–19 | High | Prioritised remediation |
| 6–11 | Medium | Planned mitigation |
| 1–5 | Low | Monitor and accept |

*Source: IRONGATE Risk Partners (2026), Free risk register tool, "Risk Severity Levels". Irongate states that these thresholds follow ISO 31000 and NIST SP 800-30 principles. The team did not set its own thresholds; using the published bands keeps the report's tables and the screenshots in Section 3.1 consistent.*

**Other differences the team had to handle**

- *Treatment options.* Irongate offers Accept, Mitigate, Transfer and Avoid. The course notes use avoidance, minimisation and contingency. The team records Avoid for avoidance and Mitigate for minimisation, and writes the contingency plan in the risk's notes field.
- *Single user.* Because the free tool keeps data in one browser, the Project Manager maintains the register and shares the exported CSV with the team after each weekly review.

## Statement for the report（放进 2.1.2 评分说明或 5.0 前，二选一）

> The risk severity bands used in this report (Critical 20–25, High 12–19, Medium 6–11, Low 1–5) are adopted from the IRONGATE Risk Partners free risk register tool (IRONGATE Risk Partners, 2026), which states that they follow ISO 31000 and NIST SP 800-30 principles. They are not thresholds set by the team.

## 对其他章节的影响（内部备注，不进报告）

改用 Irongate 分档后，按 Scope Lead 现有分数：Critical 1 条（R05 = 20）；High 9 条（R01、R12 = 16；R02、R03、R04、R06、R07、R08、R11 = 12）；Medium 2 条（R09 = 9、R10 = 6）；Low 0 条。需要同步：
- 2.2（Scope Lead）：分级表、阈值文字、排序表的级别列改为四档
- 2.1.3（UX Lead）：凡写 "High/Medium risk" 的地方按新级别核对
- 2.1.4（QA Lead）："reviews all High and Medium risks" 改为 Critical 和 High
- 1.2 / 4.0：提到优先级的地方

## References (add to 5.0)

- IRONGATE Risk Partners. (2026). *Free risk register tool* [Web application]. Retrieved 9 December 2026, from https://irongate-website.pages.dev/tools/risk-register/
- SimpleRisk. (2026). *SimpleRisk Core: Full GRC, free and open source*. Retrieved 9 December 2026, from https://www.simplerisk.com/deployment/open-source
- SimpleRisk. (2026). *Risk management*. Retrieved 9 December 2026, from https://www.simplerisk.com/grc/risk-management
