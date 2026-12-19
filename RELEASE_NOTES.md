# Release notes

## v1.0.1

- Student IDs now follow the university format: 6 digits for outbound students, and ES plus 6 digits for inbound students who already have an ID. Inbound students without an ID still sign in by email.
- The sample IDs are now `900101` (Nur Aisyah), `900102` (Daniel Tan) and `900105` (Arjun Kumar). The old `S2261xx` IDs no longer work.
- No change to screens or workflow.

## v1.0 (first release)

Clickable prototype of the Student Mobility Management System, SSW3310 Group 5. It follows the First Release scope (A2) of the approved proposal of 4 November 2026.

### How to open it
Unzip the folder and open `index.html` in a browser. There is nothing to install and no internet connection is needed. Use the quick sign-in buttons on the first screen, or a sample account with the password `demo1234`.

### What is included
| Must-have function | Screens |
|---|---|
| User authentication and role-based access | S01, S12-A, S12-E |
| Online application and document submission | S03 to S07, S12-B, S12-C |
| Application review and approval | S09 to S11, S12-D |
| Application status tracking with reviewer remarks | S02, S08 |

The Screen map in the top bar lists every screen and three demonstration paths.

### Fixed since the Sprint 3 snapshot (5 December 2026)
- An "Internal note" tick is no longer cleared when the remark form shows an error. Before, the next remark could become visible to the student by mistake. Unsent remark text is also kept when switching tabs.
- Attaching or removing a document no longer jumps to the top of the page.
- Error links on the review step now open the step that has the problem.
- Demo links (`?demo=...`) always show the right user's screen, and reloading no longer resets the work done after opening one. `?demo=s12d` now works.
- Keyboard: the decision dialog keeps focus inside it and returns focus when closed, arrow keys move between the review tabs, and file buttons show a focus outline.
- Added a site icon, the version number, and a note that a test must stay in one browser tab.

### Known limits
- Sign-in, uploads, decisions and permissions are simulated in the browser. All people and records are fictional.
- State lives in one browser tab. A new tab starts with fresh sample data.
- The review and approval workflow follows the proposal. It has not yet been confirmed with mobility staff and may change in the next version.
- Not included, as planned in the proposal: record search and summary reports, automatic email notifications, AI document verification.
