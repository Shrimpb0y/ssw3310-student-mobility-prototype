# #20 A2 2.1.4 Risk Monitoring


# 2.1.4 Risk Monitoring — Issue #20 (Due: Tue 8 Dec 2026)

**Author:** QA Lead (Testing & Quality Assurance Lead)  
**Target Section:** Assignment 2 — Risk Management Report (`§2.1.4 Risk Monitoring`)  
**Alignment Note:** Terminology aligns with `#17` (`project / product / business` categories), `#18` (`Probability`, `Impact`, `Risk Exposure`), and `#19` (`Avoidance / Minimisation / Contingency`). Once `#17`–`#19` and `#21` are finalised, insert the exact Risk IDs (`R-01`…) and selected tool name where marked.

---

## 2.1.4 Risk Monitoring

Risk monitoring runs continuously from **Week 8 through Week 14 (Showcase)** to track identified risks, detect early warning triggers, verify the effectiveness of `§2.1.3` response strategies (avoidance, minimisation, and contingency), and capture newly emerging risks during Sprint 4–5.

### 1. Monitoring Indicators and Early Warning Triggers

Each active risk in the register is mapped to observable project indicators tracked across the Group 5 GitHub repository (Issues, Milestones, Project Board) and Google Doc tabs:

| Risk Category (`#17`) | Key Monitoring Indicator | Warning Trigger (Threshold) | Escalation / Action |
|---|---|---|---|
| **Project** (Schedule, Scope, Team Sync) | Milestone burndown vs. due dates (`11 Dec`, `27 Dec`, `10 Jan`); participant recruitment count (`#10`); GitHub–Google Doc sync lag | `< 3` usability participants confirmed by **15 Dec**; any Sprint 4 task slips `> 3 days`; docs/board out of sync `> 48 hours` before a deadline | UX Lead (`UX Lead`) activates backup contacts / remote sessions; PM (`PM`) freezes scope and assigns sync owner |
| **Product** (Requirements, Prototype Quality, Technical) | Unresolved open issues (`OI-01`–`OI-13`) after `#9` interviews; open defects from `#4` click-checks & `#11` usability tests; `NFR-01` completion time (`<= 5 min`) | Any `OI` affecting `FR-01`–`FR-29` unresolved after **14 Dec**; `>= 1` blocking defect open within 48h of milestone; `> 1/5` participants fails `NFR-01` in dry-run | Requirements Lead (`Req Lead`) & Prototype Lead (`Design Lead`) triage impact on `rules.js`/`schema.sql`; QA Lead (`QA Lead`) logs blocker and blocks sign-off until `#12` passes |
| **Business** (Stakeholder Adoption, Privacy/Compliance Handover) | Staff/student interview validation rate (`#9`); prototype privacy/data-boundary compliance (`NFR-07`, no real student data); Semester 2 handover checklist (`NFR-08`, `NFR-10`) | Interview feedback rejects core workflow (`D2`/`D3`); any real personal data found in `data.js`/screenshots; handover items missing at W14 | PM (`PM`) & QA Lead (`QA Lead`) halt release of affected artifact, scrub sample data, and log mandatory Semester 2 backlog items |

### 2. Review Frequency and Governance

- **Weekly Sprint Risk Review (Every Friday / Sprint Boundary):** Conducted during the weekly team sync. The Testing & QA Lead reviews all **High** and **Medium** risks, checks whether `§2.1.3` mitigation owners are on track, and updates residual `Risk Exposure (P × I)`.
- **Event-Driven Ad-Hoc Reviews:** Triggered immediately when any warning threshold is crossed—specifically after `#9` stakeholder interviews, `#11` usability evaluation, or any blocking defect raised before `#12` / `#14`.
- **Closure & Handover Review (Week 14):** Before the final showcase (`#15`, `17 Jan 2027`), closed prototype risks are archived and remaining implementation-phase risks (e.g., `NFR-08` server-side auth, `NFR-10` PDPA) are formally handed over to the Semester 2 backlog.

### 3. Risk Register Tracking Columns

To operationalise monitoring in the chosen Risk Management Tool (`[insert tool from #16/#21]`), the following tracking columns are added to the Risk Register alongside the identification (`§2.1.1`), analysis (`§2.1.2`), and planning (`§2.1.3`) fields:

| Column Name | Purpose | Allowed Values / Format |
|---|---|---|
| `Risk ID` | Cross-reference to `§2.1.1`–`§2.1.3` | `R-01` – `R-12` (from `#17`) |
| `Risk Owner` | Member responsible for monitoring the indicator and executing the response | Team member name |
| `Key Indicator / Trigger` | Measurable signal that the risk is materialising | Short threshold statement (see Section 1 table) |
| `Monitoring Status` | Current lifecycle state of the risk | `Open` / `Monitoring` / `Triggered` / `Mitigated` / `Closed` |
| `Residual P × I (Exposure)` | Re-assessed Probability, Impact, and Risk Exposure after response actions | Numeric `P`, `I`, `P × I` + band (`Low` / `Medium` / `High`) |
| `Last Reviewed` | Date of the most recent status check | `YYYY-MM-DD` |
| `Evidence / Action Link` | Traceable proof of monitoring or mitigation | GitHub Issue `#`, commit hash, or test log |


