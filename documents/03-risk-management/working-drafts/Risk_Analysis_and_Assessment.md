# #18 A2 2.1.2-2.2 Risk Analysis and Assessment: P x I, matrix


## 2.1.2 Risk Analysis

### 2.1.2.1 Rating Criteria

This section quantifies each identified risk using a 5-point scale for **Probability (P)** and **Impact (I)**, aligned with the project baseline from Assignment 1 (total estimated effort 11.80 PM, budget RM 84,666, 14-week schedule, 15% contingency reserve).


| Score | Probability (Likelihood of Occurrence) | Impact (on Budget, Schedule and Quality) |
| --- | --- | --- |
| 1 | Very unlikely (<10%) | Negligible: no measurable effect on cost or schedule |
| 2 | Unlikely (10–30%) | Minor: <5% cost overrun, <1 week delay, no core function affected |
| 3 | Possible (30–60%) | Moderate: 5–15% cost overrun, 1–2 week delay, partial rework required |
| 4 | Likely (60–90%) | Major: 15–30% cost overrun, 2–4 week delay, core functions impacted |
| 5 | Almost certain (>90%) | Severe: >30% cost overrun, >4 week delay, project objectives at risk |

Risk score is calculated as:
**Risk Score = Probability (P) × Impact (I)**

### 2.1.2.2 Risk Analysis Results

Each risk is analysed against budget and schedule baselines from Assignment 1, with specific impact on the 27 December prototype deadline and the RM 84,666 estimated cost.


| ID | Probability (P) | Impact (I) | Risk Score (P×I) | Budget Impact | Schedule Impact |
| --- | --- | --- | --- | --- | --- |
| R01 | 4 | 4 | 16 | Requires rework across S04–S11 screens, rules.js and schema.sql; estimated 1.2 PM extra effort, consuming ~10% of contingency | Compresses Sprint 4 regression testing; high risk of slipping the 27 Dec deadline by 1–2 weeks |
| R02 | 4 | 3 | 12 | Scope creep adds 0.8–1.5 PM unplanned effort; exceeds 11.80 PM baseline and depletes 15% contingency | Delays milestone sign-off; pushes usability evaluation and SMART test into exam period |
| R03 | 4 | 3 | 12 | Inconsistent rules cause late defect fixes; adds 0.5–0.8 PM of rework and QA effort | Defects discovered late in Sprint 4; delays final prototype closure |
| R04 | 3 | 4 | 12 | RBAC redesign next semester adds 1.5+ PM of server-side rework; invalidates current security cost estimate | Extends Semester 2 build phase by 2–3 weeks; delays full system deployment |
| R05 | 5 | 4 | 20 | Available capacity (≈5.5 PM) is less than half of required effort (11.80 PM); massive effort gap guarantees budget and schedule pressure | Core deliverables will be rushed or incomplete; 27 Dec deadline is at severe risk |
| R06 | 4 | 3 | 12 | Compressed timeline forces rushed work, increasing defect rate and rework cost | Multiple December milestones overlap with exams; high chance of 1–2 week slip across deliverables |
| R07 | 3 | 4 | 12 | If contingency (RM 11,043) is exhausted by rework, any further issue causes direct budget overrun | No financial buffer left for late surprises; cost overrun directly delays remaining tasks |
| R08 | 4 | 3 | 12 | Hidden overhead (coordination, rework, defect fixing) adds ~15% unplanned hours; exceeds 780-hour WBS baseline | Underestimation creates constant schedule pressure throughout the semester |
| R09 | 3 | 3 | 9 | Delayed evaluation means missing usability data; prototype revisions are incomplete before SMART test | Puts W12–W13 SMART test (10 Jan 2027) at risk of delay or cancellation |
| R10 | 3 | 2 | 6 | Form redesign adds 0.3–0.5 PM effort; minor cost impact within contingency | Delays stakeholder sign-off by a few days; limited schedule impact |
| R11 | 4 | 3 | 12 | Prototype limitations produce unreliable usability metrics; security risks remain hidden until Semester 2, increasing later remediation cost | NFR-01 performance data may be invalid; server-side security testing slips to next semester |
| R12 | 4 | 4 | 16 | PHP + MySQL learning curve adds 1.5–2.0 PM of training and debugging effort next semester | Extends Semester 2 build timeline; increases risk of design errors and delayed delivery |

## 2.2 Risk Assessment

### 2.2.1 Risk Matrix and Risk Level Classification

Risks are classified into three priority tiers based on the P×I score:

- **High Risk (score ≥ 15)**: Requires immediate response planning and active monitoring
- **Medium Risk (score 8–14)**: Requires documented mitigation strategy and periodic review
- **Low Risk (score < 8)**: Monitored passively with no dedicated response plan


| Risk Level | Score Range | Risks in this Category |
| --- | --- | --- |
| **High** | 16–25 | R05 (20), R01 (16), R12 (16) |
| **Medium** | 8–15 | R02 (12), R03 (12), R04 (12), R06 (12), R07 (12), R08 (12), R11 (12), R09 (9) |
| **Low** | 1–7 | R10 (6) |

### 2.2.2 Prioritised Risk Ranking

Risks are ranked by total score to guide response planning in Section 2.1.3.


| Rank | Risk ID | Risk Score | Risk Category | Key Concern |
| --- | --- | --- | --- | --- |
| 1 | R05 | 20 | Resource / Schedule | Insufficient team capacity vs. required effort (5.5 PM available vs. 11.80 PM required) |
| 2 | R01 | 16 | Requirements / Scope | Stakeholder interviews invalidating baseline assumptions and causing Sprint 4 rework |
| 3 | R12 | 16 | Technical | PHP + MySQL learning curve slowing Semester 2 full system delivery |
| 4 | R02 | 12 | Scope | Scope creep from stakeholder feature requests exceeding First Release boundary |
| 5 | R03 | 12 | Requirements / Quality | Rule inconsistency across prototype, rules.js and schema.sql |
| 6 | R04 | 12 | Requirements | Unconfirmed RBAC boundaries requiring redesign in Semester 2 |
| 7 | R06 | 12 | Schedule | December deadline congestion with end-of-semester exams and holidays |
| 8 | R07 | 12 | Cost | 15% contingency buffer being exhausted with no remaining reserve |
| 9 | R08 | 12 | Estimation | WBS underestimation of hidden overhead and rework effort |
| 10 | R11 | 12 | Technical / Quality | Prototype limitations producing unreliable usability and security data |
| 11 | R09 | 9 | Stakeholder / Resource | Participant recruitment delays affecting usability evaluation and SMART test |
| 12 | R10 | 6 | Stakeholder / UX | Conflicting student–staff needs requiring minor form redesign |

### 2.2.3 Tie-back to Assignment 1 Baselines

All high-priority risks directly threaten the cost and schedule estimates established in Assignment 1:

- **Budget baseline (RM 84,666 / 11.80 PM)**: R05, R01 and R12 alone could add 3–4 PM of unplanned effort, consuming the full 15% contingency and causing a 25–35% cost overrun.
- **Schedule baseline (14 weeks, 27 Dec prototype deadline)**: Capacity shortage (R05) and Sprint 4 rework (R01) are the two largest threats to on-time delivery.
- **Contingency reserve**: Medium-tier risks combined are highly likely to exhaust the RM 11,043 buffer before the end of the semester, leaving no margin for later surprises (R07).


