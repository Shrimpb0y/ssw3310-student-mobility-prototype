# #19 A2 2.1.3 Risk Planning


## Section 2.1.3: Risk Planning (Response Strategies & Risk Owners)

**Prepared by:** UX Lead (`Stakeholder & UX Lead`)

**Linked Issues:** #16, #17, #18

**Scope:** Complete response planning (Avoidance, Minimisation, and Contingency strategies + designated Risk Owners) covering all 12 identified risks (R01–R12) from the Risk Register.

---

### R01 – Unvalidated Requirements Assumptions

**Risk Summary:** Unvalidated requirements assumptions causing late rework (`D2`, `D3`, `BR-07`, `OI-01–13`).

- **Avoidance:** Conduct structured stakeholder interviews (#9) to confirm critical rules (`D2`, `D3`, `BR-07`) before finalising Sprint 4 UI screens (`S04–S11`).
- **Minimisation:** Maintain a centralised and documented validation rules configuration in `rules.js` to minimise code changes when requirements are updated.
- **Contingency:** Freeze non-critical UI refinements and dedicate a 2-day sprint buffer prior to `27 Dec` exclusively for regression fixes.
- **Risk Owner:** Req Lead (`Requirements Lead`).

### R02 – Stakeholder Scope Creep

**Risk Summary:** Stakeholder scope creep beyond First Release boundaries.

- **Avoidance:** Establish a signed-off `Out-of-Scope` list before stakeholder interviews (#9), clearly excluding search, analytics, email alerts, and AI checks.
- **Minimisation:** Use a formal change-request log; defer any newly requested stakeholder features into the Semester 2 / Phase 2 backlog.
- **Contingency:** Re-negotiate priorities with the PM (PM) to drop lower-priority UI polish so core First Release functions stay within `11.80 PM`.
- **Risk Owner:** Scope Lead (`Scope & Backlog`).

### R03 – Rule Inconsistency

**Risk Summary:** Rule inconsistency across prototype UI, `rules.js`, and `schema.sql`.

- **Avoidance:** Maintain a documented single source of truth for validation rules and field constraints to ensure consistency across the prototype, `rules.js`, and `schema.sql`.
- **Minimisation:** Require cross-file verification checklists in GitHub Pull Requests whenever any validation rule or screen field is modified.
- **Contingency:** Conduct a full end-to-end data-field audit before Sprint 4 freeze (#12) to identify and fix mismatched constraints across all three sources.
- **Risk Owner:** Design Lead (`Design & Docs`).

### R04 – Ambiguous RBAC Permission Boundaries

**Risk Summary:** Ambiguous RBAC permission boundaries across Student, Faculty Admin, and Coordinator roles.

- **Avoidance:** Document an explicit Role-Permission Matrix (`CRUD` per role) and confirm it with mobility staff during interviews (#9).
- **Minimisation:** Implement simulated role-based UI routing and access guards early in the front-end prototype (`S01` role switchers) to identify permission edge cases.
- **Contingency:** Implement a restrictive server-side default-deny access model in Semester 2 (`PHP/MySQL`) and resolve specific role exceptions during integration testing.
- **Risk Owner:** Req Lead (`Requirements Lead`).

### R05 – Team Effort Capacity Shortfall

**Risk Summary:** Team effort capacity shortfall (`~5.5 PM` available vs `11.80 PM` estimated).

- **Avoidance:** Scope the current semester deliverable strictly to a front-end simulation prototype rather than building a full backend prematurely.
- **Minimisation:** Break tasks into small weekly GitHub issues (#16, #17, #18, #19, #20), reuse modular HTML/CSS components, and track weekly team progress.
- **Contingency:** Reallocate tasks from lower-priority documentation polish to core prototype screens and defer non-essential visual extras to Semester 2.
- **Risk Owner:** PM (`PM / Team Leader`).

### R06 – Overlapping December Deadlines

**Risk Summary:** Overlapping December deadlines (`4 Dec`, `11 Dec`, `27 Dec`) with coursework and holidays.

- **Avoidance:** Map all project milestones, including the 27 Dec usability evaluation and 10 Jan 2027 SMART test, onto a shared team Gantt/Kanban board with internal buffers at least 48 hours before deadlines.
- **Minimisation:** Work asynchronously in parallel streams (e.g., drafting A2 risk sections while finalising prototype fixes) to reduce scheduling conflicts.
- **Contingency:** If a milestone is delayed, trigger a 72-hour critical-path recovery plan where all 6 members prioritise the nearest deliverable, then reallocate remaining tasks to protect the 27 Dec evaluation and 10 Jan 2027 SMART test.
- **Risk Owner:** PM (`PM / Team Leader`).

### R07 – Budget Contingency Depletion

**Risk Summary:** Depletion of the `15%` budget contingency (`RM 11,043` within `RM 84,666`).

- **Avoidance:** Prevent costly late rework by locking requirements (R01) and enforcing strict scope boundaries (R02) before coding starts.
- **Minimisation:** Track estimated effort hours per sprint against the `780-hour` WBS baseline to detect burn-rate increases early.
- **Contingency:** Re-baseline non-critical features out of First Release or absorb extra effort through internal team task rebalancing without expanding paid scope.
- **Risk Owner:** Scope Lead (`Scope & Backlog`).

### R08 – WBS Effort Underestimation

**Risk Summary:** Effort underestimation in bottom-up WBS due to hidden coordination and bug-fix overhead.

- **Avoidance:** Include explicit buffer tasks for peer review, QA testing, and GitHub integration in every sprint backlog.
- **Minimisation:** Conduct brief twice-weekly asynchronous stand-ups in the team channel to clear blockers before they cause multi-day delays.
- **Contingency:** Reduce time spent on low-impact formatting/styling tasks and concentrate remaining hours on core functional walkthroughs.
- **Risk Owner:** Scope Lead (`Scope & Backlog`).

### R09 – Participant Recruitment and Scheduling Bottleneck

**Risk Summary:** Participant recruitment and scheduling bottleneck for usability evaluation (`5` users).

- **Avoidance:** Pre-book 5 representative participants (students and academic staff) immediately after 4 Dec, before exam and holiday absences increase.
- **Minimisation:** Package the prototype as a standalone zero-setup web bundle (`index.html` + `?demo=` presets) so evaluations can run remotely or asynchronously.
- **Contingency:** Activate backup participants from both student and academic staff groups, and document any participant substitutions to maintain evaluation coverage before 27 Dec.
- **Risk Owner:** UX Lead (`Stakeholder & UX`).

### R10 – Conflicting UX Expectations

**Risk Summary:** Conflicting UX expectations between applicant students and administrative staff.

- **Avoidance:** Conduct joint requirement walkthroughs (#9) to align both groups on mandatory vs. optional application fields early.
- **Minimisation:** Apply progressive disclosure (multi-step wizard UI) to keep student submission simple while auto-logging audit timestamps for staff.
- **Contingency:** Introduce role-specific views (Streamlined Student View vs. Detailed Reviewer Table) within the agreed First Release scope so neither user group compromises on workflow efficiency.
- **Risk Owner:** UX Lead (`Stakeholder & UX`).

### R11 – Prototype Simulation Gaps

**Risk Summary:** Prototype simulation gaps (`sessionStorage`, metadata-only upload) skewing usability metrics.

- **Avoidance:** Clearly define prototype boundaries in the test script so participants know file previews are simulated (`S10`) and multi-tab state is local (`D13`).
- **Minimisation:** Add a visible `Reset Sample Data` button and clear UI toast prompts to prevent session-state confusion during timed tasks (`NFR-01 ≤ 5 min`).
- **Contingency:** Record technical simulation delays separately, explain their impact on task completion times, and report both observed results and adjusted results where justified. Log server-side checks (`NFR-08`, `NFR-10`) as mandatory Semester 2 QA gates.
- **Risk Owner:** QA Lead (`Testing & QA`).

### R12 – PHP + MySQL Learning Curve

**Risk Summary:** Steep learning curve for Semester 2 `PHP + MySQL` full-stack implementation.

- **Avoidance:** Finalise a clean, normalised database schema (`schema.sql`) and clear front-to-back data contracts during this semester.
- **Minimisation:** Assign team members structured `PHP/MySQL` CRUD and session-security practice modules during the semester break.
- **Contingency:** Adopt lightweight, well-documented `PHP PDO` boilerplate templates and pair-program high-risk modules (authentication & file upload) in Week 1 of Semester 2.
- **Risk Owner:** QA Lead (`Testing & QA`).

---

**Note:** All 12 identified risks (R01–R12) are covered with avoidance, minimisation, and contingency strategies. Each risk has a designated owner responsible for monitoring and coordinating its response actions.

