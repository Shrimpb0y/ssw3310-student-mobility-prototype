# Student Mobility Management System — Clickable Prototype

**Version 1.0 (first release).** See the [release notes](RELEASE_NOTES.md).

A clickable HTML/CSS/JavaScript prototype of a web system for inbound and outbound exchange-student applications. It was built by Group 5 for **SSW3310 Software Project Management** (Semester 1 2026/2027).

> **Prototype only.** All people, IDs, emails, phone numbers and documents are fictional sample data. Partner university names are illustrative. Sign-in, file upload and document preview are simulated, and state is kept only in the browser's `sessionStorage`.

## Live demo
**https://shrimpb0y.github.io/ssw3310-student-mobility-prototype/**

Jump straight to a screen, e.g. [staff review (S10)](https://shrimpb0y.github.io/ssw3310-student-mobility-prototype/?demo=s10) or [sign-in error (S12-A)](https://shrimpb0y.github.io/ssw3310-student-mobility-prototype/?demo=s12a).

## Run it locally
No build step and no server needed: open `index.html` in a browser.
Optionally, serve it locally with `python -m http.server`.

## Sample accounts (password `demo1234` for all)
| Role | Sign in with |
|---|---|
| Student (outbound) | `S226101` (Nur Aisyah) |
| Student (inbound) | `lena.hoffmann@example.de` |
| Faculty admin (R3, own faculty only) | `STF0410` |
| Mobility coordinator (R4, approves/rejects) | `STF0022` |

The sign-in screen also has quick role buttons. Use **Reset sample data** in the top bar to start over, and **Screen map** to see all screens.

## Screens
S01 sign-in · S02 student dashboard · S03–S06 application wizard (type, details, documents, review) · S07 submitted · S08 application detail and timeline · S09 staff list · S10 staff review · S11 decision dialog · S12 error states.
Open `index.html?demo=s01` … `?demo=s12e` to jump to a screen in a known state.

## Code layout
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
