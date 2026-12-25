# A2 §3.1 Software Risk Management — body text (A4, 2026-12-09)

> Body text in English. Paste it into section 3.1 of the Google Doc A2 tab; the figure positions are marked with [Figure 3.x], and the captions are in `A2_3.1_Figures.md`.
> Data source: `Irongate_Risk_Register_R01-R12_2026-12-09.csv` (descriptions from 2.1.1, scores from 2.1.2, owners and responses from 2.1.3).
> Severity bands follow the Irongate standard (D6). **Section 2.2's ranking must use the same tie-break rule as this section** (see "Ranking risks with equal scores").

---

## 3.1 Software Risk Management

This section shows how the team applied the Irongate Risk Register to the twelve risks identified in Section 2.1.1. The free tool runs in a web browser, so the register was built in one session without installation. The six steps below follow the process in Section 2.0: risks identified in Section 2.1.1 are entered (Step 2), analysed (Step 3), assessed and ranked (Step 4), planned and monitored (Step 5), and reported (Step 6).

### Step 1: Set up the register

The tool opens with an empty register, a toolbar and three views: Risk Register, Heat Map and Dashboard [Figure 3.1]. Irongate has no project settings to configure. Its scales are fixed at 1 to 5 for likelihood and impact, which is the scale the team used in Section 2.1.2, so no conversion was needed.

Two fields needed a decision before data entry:

- **Category.** Irongate offers its own fixed list of categories. The team mapped its categories as follows: requirements and technical risks to *Technical*; scope and schedule risks to *Operational*; cost and estimation risks to *Financial*; stakeholder and participant risks to *Third-Party*; and the access-control risk to *Security*. The course classification into project, product and business risks stays in Table 1 of Section 2.1.1.
- **Treatment.** Irongate offers Accept, Mitigate, Transfer and Avoid, while the course notes use avoidance, minimisation and contingency. The team chose *Avoid* where avoidance is the main response (R02, R03 and R04) and *Mitigate* for the other nine risks. The full avoidance, minimisation and contingency actions from Section 2.1.3 are kept in each risk's Notes field.

### Step 2: Enter the risks

Each risk was entered through the Add Risk form [Figure 3.2]. Using R05 as the example:

| Field | Value entered for R05 | Source |
|---|---|---|
| Category | Operational | Mapping above |
| Description | "Because the reconciled estimate needs 11.80 PM but six students supply about 5.5 PM (840 h) over 14 weeks, if the full First Release must be built by the team, then the available effort is less than half of the required effort." | Section 2.1.1 |
| Risk owner | PM (Project Manager) | Section 2.1.3 |
| Date identified | 5 December 2026 | Risk register date |
| Likelihood | 5, Almost Certain | Section 2.1.2 |
| Impact | 4, Major | Section 2.1.2 |
| Treatment / status | Mitigate / Open | Section 2.1.3 |
| Notes | Avoidance, minimisation and contingency actions | Section 2.1.3 |

Each description begins with its R number, so the tool's IDs (RISK-001 to RISK-012) map one-to-one to R01–R12 in this report.

### Step 3: Assess the risks

Once a risk is saved, the tool calculates its score as likelihood × impact and assigns a severity band [Figure 3.3]:

| Score | Severity | Response given by the tool |
|---|---|---|
| 20–25 | Critical | Immediate action required |
| 12–19 | High | Prioritised remediation |
| 6–11 | Medium | Planned mitigation |
| 1–5 | Low | Monitor and accept |

**Worked example: R05.** Likelihood is rated 5 (Almost Certain) because the shortfall is not a forecast. Assignment 1 already showed that the team supplies about 840 hours against an estimated 11.80 person-months, or about 1,794 hours. Impact is rated 4 (Major) because, on the scale in Section 2.1.2, a gap of this size means a cost overrun of 15–30% or a delay of two to four weeks, and it affects the core functions. The tool calculates 5 × 4 = 20 and marks R05 as **Critical**. It is the only risk in that band, so it needs immediate action. The planned response is to limit this semester to the front-end prototype, to keep work in small weekly issues, and to move hours from documentation polish to core screens if progress falls behind.

The register's summary row shows the result for all twelve risks: one Critical, nine High, two Medium and no Low, with an average score of 12.6.

### Step 4: Prioritise the risks

The heat map [Figure 3.4] places each risk on the 5 × 5 likelihood–impact grid. Ten of the twelve risks sit at likelihood 3–4 and impact 3–4, which shows that the project's risk is spread across many moderate-to-high risks rather than a few extreme ones. R05 stands alone in the Critical cell at likelihood 5 and impact 4. The dashboard [Figure 3.5] lists the five highest scores and breaks the register down by category, treatment and status. Technical (four risks) and Operational (three risks) are the largest categories.

**Ranking risks with equal scores.** Seven risks share a score of 12, and the dashboard lists tied risks in the order they were entered. The team does not accept entry order as a priority. Tied risks are ranked by **impact first**, because impact decides how much budget and time a risk costs if it happens. R04 and R07 (likelihood 3, impact 4) therefore rank above R02, R03, R06, R08 and R11 (likelihood 4, impact 3). The final priority order is:

| Priority | Risks | Score | Severity |
|---|---|---|---|
| 1 | R05 Capacity shortfall | 20 | Critical |
| 2 | R01 Unvalidated requirements; R12 PHP + MySQL learning curve | 16 | High |
| 3 | R04 Unclear RBAC boundaries; R07 Contingency depletion | 12 (impact 4) | High |
| 4 | R02 Scope creep; R03 Rule inconsistency; R06 Overlapping deadlines; R08 WBS underestimation; R11 Prototype simulation gaps | 12 (impact 3) | High |
| 5 | R09 Participant and interview scheduling | 9 | Medium |
| 6 | R10 Conflicting student and staff needs | 6 | Medium |

### Step 5: Record and track the responses

Each risk's owner, treatment, status and response plan are kept in its record and updated through the edit form [Figure 3.6]. At each weekly risk review (Section 2.1.4), the owner updates the status (Open, In Treatment, Closed or Accepted). When an action changes the likelihood or impact, the owner re-scores the risk and the tool recalculates its severity. For example, once the stakeholder interviews (#9) confirm the access rules, R04's likelihood can be lowered and its severity will fall from High.

### Step 6: Export and share

The free tool keeps data only in the browser where it was entered. After each review the Project Manager saves the register as a JSON file, so it can be loaded again later, and exports it to CSV [Figure 3.7]. The CSV is shared with the team and kept as the record of that review. The export used in this report is `Irongate_Risk_Register_R01-R12_2026-12-09.csv`.

### Value and limitations of the tool

**What the tool added.** It turned the register into a single scored list with no installation or cost. It applied the same calculation and bands to every risk, so the ratings in Section 2.1.2 were checked automatically. The heat map and dashboard made it clear at a glance that R05 is the one critical risk and that most of the remaining exposure sits in the High band.

**Limitations found while using it:**

- **Single user.** Data stays in one browser, and there is no shared editing. The team relies on the Project Manager to maintain the register and on exported files to share it.
- **No residual risk or history.** The free version records only one (inherent) score per risk, with no audit trail. Changes between reviews are tracked through the dated CSV exports rather than in the tool. Residual scoring and an audit trail are available only in the paid Pro version.
- **Fixed lists.** The categories and treatment options do not match the course's project / product / business types or its avoidance / minimisation / contingency strategies, so the team had to map them (Step 1).
- **Ranking.** The register table cannot be sorted by score, and ties in the dashboard follow entry order, so the team applied its own tie-break rule (Step 4).
- **Display.** In the free version the heat map grid was rendered as a narrow strip in both browsers the team tried. The grid was widened for Figure 3.4, but the data was not changed.

Despite these limits, the tool suits a student team of six for one semester. A larger or longer project would need a multi-user tool with residual scoring and an audit trail, such as SimpleRisk (Section 3.0).
