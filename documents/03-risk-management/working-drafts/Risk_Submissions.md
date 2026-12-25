# #16 A2: each member submits 2-3 risks; choose risk tool


# A2 Risk Submission — Issue #16 (Due: 3 Dec 2026)

**Submitted by:** QA Lead (Testing and Quality Assurance Lead)  
**To:** Req Lead (#17 Risk Identification) / Scope Lead (#18 P×I Matrix) / UX Lead (#19 Risk Planning)  
**Project:** Student Mobility Management System (SSW3310 Group 5)

---

### Risk 1: Unvalidated Requirements Assumptions Causing Late Rework
- **Category:** Requirements / Scope
- **Risk Statement:** Because Requirements Specification v0.1 and Sprint 1 Design Baseline v0.2 were derived from the A3 proposal prior to stakeholder interviews (`#9`: 1 staff + 3 students), **if** interviews invalidate key design assumptions—such as faculty-level isolation (`D3`), two-tier Faculty Admin vs. Coordinator approval (`D2`), or document type/size rules (`BR-07`, `OI-01–OI-13`)—**then** `rules.js`, `schema.sql`, and prototype screens `S04–S11` will require rework during Sprint 4 (`#12`), compressing time for regression testing before the 27 Dec deadline.
- **Suggested Initial Assessment (for #18):** Likelihood: High | Impact: High
- **Suggested Mitigation (for #19):** Prioritise open-issue questions (`OI-01` to `OI-13`) in `#9` interviews; keep business rules isolated in `sprint1-design/prototype/js/rules.js` so rule changes require single-file edits.

---

### Risk 2: Overlapping Deadlines and Participant Recruitment Bottleneck
- **Category:** Schedule / Resource
- **Risk Statement:** Because Sprint 2/3 prototype closure (`4 Dec`), Assignment 2 Risk Management (`11 Dec`), and Sprint 4 usability evaluation (`#9–#12`, `27 Dec`) occur consecutively alongside end-of-semester coursework and holiday schedules, **if** recruiting 5 representative participants (`#10`) or scheduling staff/student interviews (`#9`) slips, **then** usability evaluation (`#11`) and prototype revisions (`#12`) will be delayed, jeopardising the W12–W13 SMART test (`#14`, 10 Jan 2027).
- **Suggested Initial Assessment (for #18):** Likelihood: Medium | Impact: High
- **Suggested Mitigation (for #19):** Begin participant recruitment (`#10`) immediately after 4 Dec; use the self-contained HTML prototype (`index.html` + `Reset sample data` / `?demo=` links) so testing requires zero setup and can run asynchronously or remotely.

---

### Risk 3: Prototype Simulation Gaps Masking Usability or Next-Semester Defects
- **Category:** Technical / Quality
- **Risk Statement:** Because the Sprint 1–3 prototype stores state only in browser `sessionStorage` (`D13`), simulates file uploads with metadata only (no real preview on `S10`), and bypasses real authentication (`S01` quick sign-in buttons), **if** usability/SMART participants (`#11`, `#14`) expect real document previews or lose session state across browser tabs, **then** task completion times (`NFR-01`: ≤ 5 min) may be skewed; additionally, server-side security and data-protection rules (`NFR-08`, `NFR-10`) remain untested until Semester 2 PHP+MySQL implementation.
- **Suggested Initial Assessment (for #18):** Likelihood: Medium | Impact: Medium
- **Suggested Mitigation (for #19):** Brief usability facilitators to explain the "no real file preview" prototype boundary before timed tasks; document `NFR-08`/`NFR-10` server-side verification as mandatory handover items for Semester 2.


---


### A2 Risk Submission — #16
**Submitted by:** UX Lead (Stakeholder & UX Lead)  
**To:** Req Lead (#17) / Scope Lead (#18) / UX Lead (#19)  
**Project:** Student Mobility Management System (SSW3310 Group 5)

---

### Risk 1: Stakeholder Scope Creep Beyond First Release Boundaries (R02)
* **Category:** Scope / Stakeholder
* **Risk Statement:** Because the agreed First Release strictly covers four core functions (`Authentication & RBAC`, `Online Application & Document Submission`, `Review & Approval`, and `Status Tracking`), if stakeholders request additional features during interviews (`#9`)—such as advanced search, automated email notifications, analytics reports, or AI document verification—then project scope will expand beyond the `11.80 PM` baseline and exceed the `RM 84,666` budget.
* **Suggested Initial Assessment (for #18):** Likelihood: High | Impact: High
* **Suggested Mitigation (for #19):** Define a formal `Out-of-Scope` list before stakeholder interviews (`#9`) begin; log any new feature requests into a Phase 2 / Semester 2 backlog instead of altering the current sprint baseline.

---

### Risk 2: Conflicting UX Requirements Between Students and Administrative Staff (R10)
* **Category:** Stakeholder / UX
* **Risk Statement:** Because applicant students prioritize a fast, minimal submission flow while mobility coordinators and faculty admins require comprehensive audit trails and multi-step verification fields, if these conflicting UX expectations are not balanced during prototyping (`#12`), then the interface will trigger usability complaints from one user group and delay stakeholder sign-off.
* **Suggested Initial Assessment (for #18):** Likelihood: Medium | Impact: High
* **Suggested Mitigation (for #19):** Use progressive disclosure (multi-step wizard forms) for students to keep the UI clean while auto-capturing backend audit metadata for staff; validate wireframes with at least one representative from each group (`#9`) before locking Sprint 4 UI (`#12`).

---

### Risk 3: Steep Technical Learning Curve for Semester 2 PHP + MySQL Implementation (R12)
* **Category:** Technical / Resource
* **Risk Statement:** Because the current semester only requires a static front-end prototype (`HTML/CSS/JS`) and the team has limited prior experience building production backends with `PHP` and `MySQL`, if full-stack development begins next semester without prior technical preparation, then database integration and server-side security implementation (`NFR-08`, `NFR-10`) will suffer delays and defects.
* **Suggested Initial Assessment (for #18):** Likelihood: Medium | Impact: High
* **Suggested Mitigation (for #19):** Finalize a clean relational database schema (`schema.sql`) and API contract during this semester; assign team members to complete standardized `PHP/MySQL` CRUD and session authentication exercises during the semester break.

