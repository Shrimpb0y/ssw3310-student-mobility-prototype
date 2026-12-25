# SSW3310 Assignment 1 — Software Cost Estimation: Calculations and Results (Draft v2)

> **Team review copy.** This is the report section "Cost estimation calculation techniques and results". All numbers match `a1_cost_calc.py` and the tool outputs recorded in `screenshots/`.
> **[CONFIRM]** marks a team assumption that still needs agreement. **[VERIFY]** marks a figure to check against its official source before submission. Remove both markers in the final report.

---

## 3.0 Estimation Scope, Approach and Common Assumptions

### 3.0.1 Scope

The estimate covers the **full working system for the First Release**, which will be built next semester. The First Release has four must-have functions:

1. User Authentication and Role-Based Access
2. Online Application and Document Submission
3. Application Review and Approval
4. Application Status Tracking

The Later enhancements are excluded: record search and summary reports, automatic email notifications, and AI document verification. This semester's clickable prototype is used as an input, because it fixes the screens and the data. It is not itself costed.

### 3.0.2 Techniques and Tools

Five estimates are produced with four free tools and then reconciled:

| # | Technique | Tool applied | Output |
|---|---|---|---|
| 1 | Function Point Analysis (sizing) | FP Calculator spreadsheet built by the team in Excel [T3] | UFP, FP, KLOC |
| 2 | Basic COCOMO 81 | Tiny Tools Basic COCOMO Calculator [T1] | Effort, duration, staffing |
| 3 | Intermediate COCOMO 81 | Course-note formula with team-rated cost drivers (Tiny Tools supports Basic only) | Adjusted effort |
| 4 | COCOMO II (Post-Architecture) | COCOMO II online tool by R. Madachy [T2] | Effort, schedule, cost, phase distribution |
| 5 | Bottom-up (WBS) estimation | WBS costing table, role-based rates | Effort and cost per work package |

Function Point Analysis gives the **size** of the system. Techniques 2–4 turn that size into **effort, schedule and cost**. Technique 5 is a separate cross-check built up from the task list. Section 3.7 reconciles all five.

### 3.0.3 Common Assumptions

| Parameter | Value | Basis |
|---|---|---|
| Development mode | Organic | Small team, familiar business application, flexible requirements, < 50 KLOC [M2] |
| Implementation language | Java **[CONFIRM]** | Planned technology for next semester |
| Language productivity (AVC) | 53 LOC per FP | COCOMO II tool's Java conversion (90 UFP → 4,770 SLOC) [T2, M4] |
| Hours per person-month | 152 | COCOMO convention [M3] |
| Labour rates | Role-based (Table 3.0.4) | Malaysian advertised salaries plus employer statutory contributions [S1–S6] |
| Blended labour rate | RM 6,203.09 per person-month | Loaded rates weighted by WBS hours per role (Section 3.5); used to cost the COCOMO and PERT effort |
| Contingency | 15% | Covers estimation uncertainty; linked to the risks in Assignment 2 |

### 3.0.4 Labour Rates by Role

The salary rates are advertised monthly basic pay in Malaysia (Table 3.0.4).
- **Primary source:** the Seekers.my medians, from 3,853 tech postings over the six months to October 2026 [S1, S2].
- **UI/UX Designer:** Seekers has no figure for this role, so the rate is the mean of Indeed (RM 52,668 per year ÷ 12 ≈ RM 4,389) [S3] and the JobStreet sample (RM 4,900) [S4].

The loaded rate is the employer's full monthly cost:
- **Salary**
- **\+ EPF:** 13% if the salary is RM 5,000 or less, otherwise 12%
- **\+ SOCSO 1.75% and EIS 0.2%,** both charged on salary up to a ceiling of RM 6,000 [S6] **[VERIFY]**

**Table 3.0.4 — Labour rates**

| Project role | Salary (RM/month) | Loaded rate (RM/PM) | Hourly rate (RM/h = loaded ÷ 152) |
|---|---|---|---|
| Project Manager | 8,800 | 9,973.00 | 65.61 |
| Business Analyst (requirements, scope) | 6,000 | 6,837.00 | 44.98 |
| Developer | 5,000 | 5,747.50 | 37.81 |
| QA Engineer | 4,800 | 5,517.60 | 36.30 |
| UI/UX Designer (UX research, prototype, documentation) | 4,644 | 5,338.28 | 35.12 |

*Worked example (Project Manager):* 8,800 + 8,800 × 12% + 6,000 × (1.75% + 0.2%) = 8,800 + 1,056 + 117 = **RM 9,973.00 per PM**

**Table 3.0.5 — Cross-check of salary sources (RM/month)**

| Role | Seekers.my median [S1, S2] | Indeed average [S3] | JobStreet sample median [S4] | job.my range [S5] |
|---|---|---|---|---|
| IT Project Manager | 8,800 | 9,404 | 10,000 | 10,000–25,000 |
| Business Analyst | 6,000 | 5,771 | 6,000 | — |
| Software Engineer | 5,000 | 5,333 | 6,000 | 4,500–15,000 |
| QA / Tester | 4,800 | 3,925 | 5,250 | — |
| UI/UX Designer | — | ≈ 4,389 | 4,900 | — |

All sources rank the roles in the same order: PM > BA > Developer ≈ QA ≈ UI/UX. The Seekers medians are used as the primary figures because Seekers has the largest recent sample and states its method.

---

## 3.1 Technique 1 — Function Point Analysis (Sizing)

**Tool applied:** the team's FP Calculator spreadsheet [T3] (`A1_FP_Calculator.xlsx`). It has three sheets:
- **FP Count** lists each function. Type and complexity are chosen from drop-down lists, and the weight is looked up automatically from the IFPUG table.
- **GSC** holds the 14 general system characteristic ratings (0–5).
- **Weights** reproduces the weight table from the course notes [M1].

UFP, TDI, CAV, FP, LOC and KLOC are all calculated by formula, so a change to any count or rating updates the size at once.

### Step 1 — Identify and classify the functions

The functions come from the First Release requirements and the prototype screens. Each one is rated Low, Average or High and weighted with the standard table [M1].

| # | Type | Function | Complexity | Weight |
|---|---|---|---|---|
| 1 | EI | Log in with university credentials | Low | 3 |
| 2 | EI | Create / update user account and role (admin) | Average | 4 |
| 3 | EI | Submit mobility application form | High | 6 |
| 4 | EI | Upload supporting document | Average | 4 |
| 5 | EI | Edit or withdraw draft application | Average | 4 |
| 6 | EI | Record review decision (approve / reject / return) | Average | 4 |
| 7 | EI | Add reviewer remark | Low | 3 |
| 8 | EO | Decision notice to student (derived status and remarks) | Average | 5 |
| 9 | EO | Application progress timeline (derived stage and dates) | Low | 4 |
| 10 | EQ | View own application status | Low | 3 |
| 11 | EQ | Staff list of applications with filter | Average | 4 |
| 12 | EQ | View application detail | Average | 4 |
| 13 | EQ | View / download supporting document | Low | 3 |
| 14 | EQ | View own profile and role | Low | 3 |
| 15 | ILF | User and Role | Low | 7 |
| 16 | ILF | Application | Average | 10 |
| 17 | ILF | Supporting Document | Low | 7 |
| 18 | ILF | Review Decision and Remark | Low | 7 |
| 19 | EIF | University student record (read-only lookup) **[CONFIRM integration]** | Low | 5 |

The two outputs (rows 8–9) are counted as EO rather than EQ because each one presents **derived** data. For example, the current application stage is worked out from the review records. The five queries (rows 10–14) only retrieve and display stored data.

### Step 2 — Unadjusted Function Points (UFP)

| Parameter | Count | Weighted subtotal |
|---|---|---|
| External Inputs (EI) | 7 | 28 |
| External Outputs (EO) | 2 | 9 |
| External Inquiries (EQ) | 5 | 17 |
| Internal Logical Files (ILF) | 4 | 31 |
| External Interface Files (EIF) | 1 | 5 |
| **UFP (count-total)** | **19** | **90** |

### Step 3 — Complexity Adjustment Value (CAV)

Each of the 14 GSCs is rated 0 (no influence) to 5 (essential) **[CONFIRM ratings]**:

| # | General System Characteristic | DI | Justification |
|---|---|---|---|
| 1 | Data communications | 4 | Web-based; used over the campus network and the Internet |
| 2 | Distributed data processing | 1 | Single central database |
| 3 | Performance | 2 | Peak load near application deadlines |
| 4 | Heavily used configuration | 1 | Standard cloud hosting |
| 5 | Transaction rate | 2 | Moderate and seasonal |
| 6 | Online data entry | 5 | All applications and reviews are entered online |
| 7 | End-user efficiency | 4 | Students must complete an application unaided (SMART target) |
| 8 | Online update | 4 | Status and decisions are updated in real time |
| 9 | Complex processing | 2 | Rule-based workflow with no heavy computation |
| 10 | Reusability | 2 | Some components could be reused by other faculty systems |
| 11 | Installation ease | 2 | Web deployment; nothing to install on the client |
| 12 | Operational ease | 3 | Administrators manage users and roles |
| 13 | Multiple sites | 3 | Used by several faculties and offices |
| 14 | Facilitate change | 3 | Later enhancements are already planned |
| | **TDI = Σ fi** | **38** | |

CAV = 0.65 + 0.01 × TDI = 0.65 + 0.01 × 38 = **1.03**

### Step 4 — Adjusted FP and size in lines of code

FP = UFP × CAV = 90 × 1.03 = **92.70 FP**

LOC = AVC × FP = 53 × 92.70 = **4,913 LOC = 4.913 KLOC**

The size of **4.913 KLOC** is the input for Basic and Intermediate COCOMO. The **90 UFP** is the input for COCOMO II, because COCOMO II applies its own adjustment.

*[Figure 3.1 — FP Calculator, "FP Count" sheet: function list, summary (UFP = 90) and size (FP = 92.70, KLOC = 4.913). Take the screenshot after opening `A1_FP_Calculator.xlsx` in Excel.]*
*[Figure 3.2 — FP Calculator, "GSC" sheet: 14 ratings, TDI = 38, CAV = 1.03.]*

---

## 3.2 Technique 2 — Basic COCOMO 81 (Organic)

**Tool applied:** Tiny Tools Basic COCOMO Calculator [T1], which is linked in the course notes. The inputs were Mode = **Organic** and KLOC = **4.913**.

Organic-mode coefficients [M2]: a = 2.4, b = 1.05, c = 2.5, d = 0.38

| Quantity | Formula | Manual result | Tool output |
|---|---|---|---|
| Effort | E = 2.4 × (4.913)^1.05 | **12.77 PM** | 12.768 PM |
| Development time | TDEV = 2.5 × (12.77)^0.38 | **6.58 months** | 6.581 months |
| Average staffing | P = E / TDEV | **1.94 persons** | 1.940 persons |
| Productivity | LOC / E = 4,913 / 12.77 | 385 LOC/PM | — |
| Labour cost | 12.77 × RM 6,203.09 | **RM 79,203** | — |

The tool's results agree with the manual calculation, which confirms that the formula was applied correctly.

*[Figure 3.3 — Tiny Tools input page: Organic mode, KLOC = 4.913 (`screenshots/basic_cocomo_input.png`).]*
*[Figure 3.4 — Tiny Tools results page (`screenshots/basic_cocomo_results.webp`; save as PNG if Word will not insert WebP).]*

---

## 3.3 Technique 3 — Intermediate COCOMO 81 (Organic)

Intermediate COCOMO adjusts the effort for the characteristics of this team and project. Organic-mode coefficients [M2]: a = 3.2, b = 1.05. The drivers that are not Nominal are listed below. All other drivers are Nominal (1.00) **[CONFIRM ratings]**.

| Cost driver | Rating | Multiplier | Reason |
|---|---|---|---|
| AEXP – Applications experience | Low | 1.13 | The team has not built an application-workflow system before |
| PCAP – Programmer capability | Low | 1.17 | Undergraduate developers |
| TOOL – Use of software tools | High | 0.91 | Modern IDE, Git, prototyping tool and issue tracker |
| MODP – Modern programming practices | High | 0.91 | Sprint-based development, code review and a test plan |
| **EAF** (product of multipliers) | | **1.0948** | 1.13 × 1.17 × 0.91 × 0.91 |

| Quantity | Formula | Result |
|---|---|---|
| Nominal effort | 3.2 × (4.913)^1.05 | 17.02 PM |
| Effort | E = 17.02 × 1.0948 | **18.64 PM** |
| Development time | TDEV = 2.5 × (18.64)^0.38 | **7.60 months** |
| Average staffing | P = E / TDEV | **2.45 persons** |
| Labour cost | 18.64 × RM 6,203.09 | **RM 115,619** |

The penalty for low experience and capability (×1.13, ×1.17) is only partly offset by good tools and practices (×0.91, ×0.91). The net effect is that effort rises by about 9%.

---

## 3.4 Technique 4 — COCOMO II (Online Tool)

**Tool applied:** COCOMO II online tool by Ray Madachy [T2], which is also linked in the course notes.

COCOMO II is the successor to COCOMO 81. It takes **unadjusted** function points and converts them to SLOC with a language table. It then uses 5 scale factors and 17 cost drivers instead of the 14 GSCs.

**Inputs entered**

| Field | Value | Reason |
|---|---|---|
| Sizing method | Function Points | Reuses the FP count from 3.1 |
| Unadjusted Function Points | 90 | UFP from 3.1, Step 2 |
| Language | Java | Planned implementation language **[CONFIRM]** |
| Scale factors (PREC, FLEX, RESL, TEAM, PMAT) | All Nominal | Baseline run |
| Cost drivers (17) | All Nominal (EAF = 1.00) | Baseline run; team-specific ratings are already applied in 3.3 |
| Software labour cost per PM | 6,203.09 | Blended loaded rate (3.0.3). The tool labels cost in dollars, but the currency is whatever rate is entered, here RM. |

**Results returned by the tool**

| Output | Value |
|---|---|
| Total equivalent size | 4,770 SLOC (90 UFP × 53 SLOC/UFP for Java) |
| Effort (Elaboration + Construction) | **16.4 PM** |
| Schedule | **8.9 months** |
| Average staffing | 16.4 / 8.9 ≈ **1.84 persons** |
| Cost | **RM 101,653** |

**Phase distribution (tool output)**

| Phase | Effort (PM) | Schedule (months) | Average staff | Cost (RM) |
|---|---|---|---|---|
| Inception | 1.0 | 1.1 | 0.9 | 6,099 |
| Elaboration | 3.9 | 3.3 | 1.2 | 24,397 |
| Construction | 12.5 | 5.6 | 2.2 | 77,257 |
| Transition | 2.0 | 1.1 | 1.8 | 12,198 |

**Interpretation**
- **AVC confirmed.** The tool converts Java at 4,770 / 90 = **53 SLOC per UFP**. This independently confirms the AVC of 53 used in 3.1. Our size (4,913 LOC) is slightly larger only because it includes CAV = 1.03.
- **Coverage.** The headline 16.4 PM covers Elaboration and Construction (3.9 + 12.5 PM), which is the same scope as COCOMO 81. It is therefore the figure compared in 3.7. The full lifecycle, including Inception and Transition, comes to 19.4 PM and RM 119,951.
- **Rounding.** 16.4 × 6,203.09 = RM 101,731. The tool reports RM 101,653 because it works from the unrounded effort.
- **Staffing plan.** Construction is the peak phase, at about 2.2 staff over 5.6 months. This shows when the developer roles are needed most.

*[Figure 3.5 — COCOMO II input form (`screenshots/cocomo2_input.png`).]*
*[Figure 3.6 — COCOMO II results and phase distribution (`screenshots/cocomo2_results.png`).]*

---

## 3.5 Technique 5 — Bottom-up Estimation (WBS)

The WBS follows the four must-have functions and the team roles. Each work package is costed at the hourly rate of the role responsible for it (Table 3.0.4). The hours are the team's own estimates **[CONFIRM: each owner estimates their packages, ideally over two Wideband Delphi rounds]**.

| WBS | Work package | Hours | Role | Rate (RM/h) | Cost (RM) |
|---|---|---|---|---|---|
| 1 | Requirements finalisation and sign-off | 60 | Business Analyst | 44.98 | 2,699 |
| 2 | System architecture and database design | 80 | Developer | 37.81 | 3,025 |
| 3 | User authentication and role-based access | 70 | Developer | 37.81 | 2,647 |
| 4 | Online application and document submission | 120 | Developer | 37.81 | 4,538 |
| 5 | Application review and approval | 90 | Developer | 37.81 | 3,403 |
| 6 | Application status tracking | 60 | Developer | 37.81 | 2,269 |
| 7 | Integration and deployment | 50 | Developer | 37.81 | 1,891 |
| 8 | Testing (unit, system, UAT) | 120 | QA Engineer | 36.30 | 4,356 |
| 9 | UI refinement, user guide and training | 50 | UI/UX Designer | 35.12 | 1,756 |
| 10 | Project management | 80 | Project Manager | 65.61 | 5,249 |
| | **Total** | **780** | | | **31,832** |

Effort = 780 h / 152 h per PM = **5.13 PM**; labour cost = **RM 31,832**

The blended rate used in 3.2–3.4 is derived from this table: RM 31,832 ÷ 5.13 PM = **RM 6,203.09 per PM**.

*[Figure 3.7 — WBS costing table, screenshot from a spreadsheet or ProjectLibre **[CONFIRM tool]**.]*

---

## 3.6 Non-labour Costs

| Item | Cost (RM) | Basis |
|---|---|---|
| Cloud hosting (12 months) | 600 | Provider price page **[VERIFY]** |
| Domain name (1 year) | 60 | Registrar price page **[VERIFY]** |
| Development tools and licences | 0 | Free or student licences (IDE, Git, prototyping tool) |
| **Total** | **660** | |

---

## 3.7 Comparison and Reconciliation of Results

**Table 3.7.1 — Results by technique**

| Technique | Effort (PM) | Schedule (months) | Labour (RM) | + Non-labour (RM) | + 15% contingency (RM) |
|---|---|---|---|---|---|
| FP + Basic COCOMO 81 | 12.77 | 6.58 | 79,203 | 79,863 | 91,843 |
| FP + Intermediate COCOMO 81 | 18.64 | 7.60 | 115,619 | 116,279 | 133,721 |
| FP + COCOMO II (online tool) | 16.40 | 8.90 | 101,653 | 102,313 | 117,660 |
| Bottom-up WBS | 5.13 | — | 31,832 | 32,492 | 37,365 |

**Why the results differ**
- **Bottom-up is the lowest.** It counts only the tasks the team can foresee today. Integration rework, defect fixing and coordination overhead are usually under-estimated this way.
- **The COCOMO models are higher.** They are calibrated on full-time industrial projects, so these overheads are already built in.
- **Intermediate COCOMO is the highest.** It uses a larger nominal coefficient (3.2) and penalises the team's low experience and capability (EAF 1.09).
- **COCOMO II falls inside the range** set by Basic and Intermediate COCOMO. It is a newer model, calibrated separately and run in a separate tool, so this agreement supports a credible range of about 5–19 PM.

**Reconciled estimate (three-point / PERT).** The PERT weighting from Topic 2 is applied to three of the results:
- **Optimistic (O):** bottom-up
- **Most likely (M):** Basic COCOMO
- **Pessimistic (P):** Intermediate COCOMO

E = (O + 4M + P) / 6 = (5.13 + 4 × 12.77 + 18.64) / 6 = **12.47 PM**

σ = (P − O) / 6 = (18.64 − 5.13) / 6 = **2.25 PM**

COCOMO II is kept as an **independent cross-check** rather than a fourth PERT point. Its 16.4 PM lies within E + 2σ (12.47 + 4.50 = 16.97 PM), so it is consistent with the reconciled estimate.

**Table 3.7.2 — Recommended project budget**

| Component | RM |
|---|---|
| Labour (12.47 PM × RM 6,203.09) | 77,377 |
| Non-labour (3.6) | 660 |
| Subtotal | 78,037 |
| Contingency (15%) | 11,706 |
| **Recommended project budget** | **89,743** |

**Schedule and capacity check.** Basic COCOMO gives about 6.6 months with about 2 full-time staff, and COCOMO II gives 8.9 months.

The team's own capacity is much smaller. Six students giving about 10 hours a week over a 14-week semester supply 6 × 10 × 14 = 840 hours ≈ **5.5 PM** **[CONFIRM weekly hours]**. That covers the bottom-up estimate but is less than half of the reconciled 12.47 PM.

The full First Release is therefore at risk of not being finished in one semester, unless the scope is phased or more hours are committed. This is carried forward as a key risk in Assignment 2 (Risk Management).

---

## Data Sources

**Salary and labour-cost data** (accessed 27 November 2026)

- [S1] Seekers. (2026). *Tech roles vs Malaysia EP salary thresholds 2026* [median advertised salaries, 3,853 Malaysian tech postings, six months to October 2026]. https://seekers.my/blog/tech-roles-employment-pass-salary-thresholds-malaysia-2026/
- [S2] Seekers. (2026). *IT project manager salary Malaysia 2026* [IT project manager and business analyst quartiles]. https://seekers.my/blog/how-much-should-it-project-managers-earn-in-malaysia-salary-benchmarks-for-2024/
- [S3] Indeed Malaysia. (2026). *Salary pages: software engineer, IT project manager, business analyst, quality assurance tester, UX/UI designer* [averages from Indeed postings over the past 36 months, updated 30 Oct – 16 Nov 2026]. https://malaysia.indeed.com/career/software-engineer/salaries
- [S4] Jobstreet Malaysia. (2026). *Job search results for software engineer, IT project manager, business analyst, software tester and UI/UX designer* [team sample: first two result pages per role; median of advertised range midpoints; n = 25–37 per role]. https://my.jobstreet.com/
- [S5] job.my. (2026). *IT salary Malaysia: Pay guide by role, experience & skills*. https://job.my/blog/it-salary-malaysia/
- [S6] KWSP (EPF) and PERKESO (SOCSO / EIS) employer contribution rates. https://www.kwsp.gov.my ; https://www.perkeso.gov.my **[VERIFY]**

**Estimation models and parameters**

- [M1] SSW3310 course notes, *Function Point Notes* (IFPUG weights; CAV = 0.65 + 0.01 × Σfi; LOC = AVC × FP).
- [M2] SSW3310 course notes, *Topic 4 COCOMO 81 notes* (Basic and Intermediate coefficients and effort multipliers).
- [M3] Boehm, B. W. (1981). *Software Engineering Economics*. Prentice Hall.
- [M4] Java conversion of 53 SLOC per UFP, from the COCOMO II tool's language table [T2].

**Estimation tools** (accessed 27 November 2026)

- [T1] Tiny Tools – Basic COCOMO Calculator (Kutcher), University of Michigan–Dearborn. http://groups.umd.umich.edu/cis/course.des/cis525/js/f00/kutcher/kutcher.html
- [T2] Madachy, R. *COCOMO II – Constructive Cost Model* (online tool). https://softwarecost.org/tools/COCOMO/
- [T3] Group 5. (2026). *A1 FP Calculator* (Microsoft Excel workbook, team-built from the IFPUG weights in [M1]).

**Team-supplied data** (project proposal; Team Assignment A1–A3)

- First Release scope, function list and prototype screens → FP count (3.1)
- GSC ratings, cost-driver ratings, WBS hours and weekly capacity → team estimates **[CONFIRM]**
