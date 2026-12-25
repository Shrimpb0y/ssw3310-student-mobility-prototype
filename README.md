# Student Mobility Management System

**Prototype version 1.0.1.** See the [release notes](outputs/prototype/RELEASE_NOTES.md).

Project documents and a clickable HTML/CSS/JavaScript prototype for a web system for inbound and outbound exchange-student applications. Made by Group 5 for **SSW3310 Software Project Management** (Semester 1 2026/2027).

> **Prototype only.** All people, IDs, emails, phone numbers and documents are fictional sample data. Partner university names are illustrative. Sign-in, file upload and document preview are simulated, and state is kept only in the browser's `sessionStorage`.

## Repository contents
**Documents** (`documents/`)

| Folder | Contents |
|---|---|
| [01-proposal](documents/01-proposal) | Project proposal; team roles, scope and timeline (4 Nov 2026) |
| [02-cost-estimation](documents/02-cost-estimation) | Cost estimation report, function point calculator, calculations, salary sources, figures |
| [03-risk-management](documents/03-risk-management) | Risk register R01–R13, tool comparison, tool walkthrough, screenshots, working drafts |
| [04-requirements](documents/04-requirements) | Requirements specification v0.1 and requirements analysis v0.1 |
| [05-design](documents/05-design) | Design baseline v0.2 (current) and v0.1, Sprint 1 outlines, diagrams and screenshots |
| [06-testing-and-planning](documents/06-testing-and-planning) | Test check TC-01–TC-09, usability session outline (draft), critical path |

**Outputs** (`outputs/`)

| Folder | Contents |
|---|---|
| [prototype](outputs/prototype) | Prototype source code; this is what the live demo runs |
| [releases](outputs/releases) | Offline zip of v1.0.1 |
| [database](outputs/database) | Draft MySQL schema with fictional sample data (not run this semester) |
| [diagrams-and-design](outputs/diagrams-and-design) | Diagram sources, code map, design reference library |

The `index.html` in the root only forwards to the prototype, so existing demo links keep working.

### Redaction
These are redacted copies. Names of team members and staff, student IDs, emails and phone numbers were removed; people are shown by role: PM, Req Lead, Scope Lead, UX Lead, Design Lead, QA Lead. Interview records, course handouts and document-generation scripts are not included. Some working notes are in Chinese. Requirements v0.1 was written before any stakeholder interview, so its content is unvalidated.

## Live demo
**https://shrimpb0y.github.io/ssw3310-student-mobility-prototype/**

Jump straight to a screen, e.g. [staff review (S10)](https://shrimpb0y.github.io/ssw3310-student-mobility-prototype/?demo=s10) or [sign-in error (S12-A)](https://shrimpb0y.github.io/ssw3310-student-mobility-prototype/?demo=s12a).

## Run it locally
No build step and no server needed: open `outputs/prototype/index.html` in a browser.
Optionally, serve it locally with `python -m http.server`.

## Sample accounts (password `demo1234` for all)
| Role | Sign in with |
|---|---|
| Student (outbound) | `900101` (Nur Aisyah) |
| Student (inbound) | `lena.hoffmann@example.de` |
| Faculty admin (R3, own faculty only) | `STF0410` |
| Mobility coordinator (R4, approves/rejects) | `STF0022` |

The sign-in screen also has quick role buttons. Use **Reset sample data** in the top bar to start over, and **Screen map** to see all screens.

## Screens
S01 sign-in · S02 student dashboard · S03–S06 application wizard (type, details, documents, review) · S07 submitted · S08 application detail and timeline · S09 staff list · S10 staff review · S11 decision dialog · S12 error states.
Open `outputs/prototype/index.html?demo=s01` … `?demo=s12e` to jump to a screen in a known state.

## Code layout
All paths are inside `outputs/prototype/`.

| File | Role |
|---|---|
| `index.html` | Page shell; loads the scripts in order |
| `js/data.js` | Fictional sample dataset |
| `js/store.js` | Saves/loads state in `sessionStorage` |
| `js/rules.js` | Business rules: sign-in, permissions, status model, validation |
| `js/screens.js` | Renders each screen to HTML |
| `js/app.js` | Hash router, event handling, role guards |
| `js/demo.js` | `?demo=` deep links |
| `css/style.css` | Styles (responsive down to 375 px) |
