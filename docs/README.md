# Documentation

Design documentation for the site's redesign. It is split into two levels:

| Folder | Answers | Contents |
| :--- | :--- | :--- |
| [`architecture/`](architecture/README.md) | *What* are we building, and *why* this way? | System context, technology choices, section boundaries, interfaces between parts, high-level decisions and their reasons. |
| [`detailed-design/`](detailed-design/README.md) | *How* exactly is each part built? | Component structure, data schemas, file formats, algorithms, scripts, test plans. |

Architecture comes first. A detailed-design document should trace back to a
decision recorded in an architecture document; if it cannot, the decision is
missing upstream.

## Conventions

- Folder and file names are lowercase `kebab-case`, matching the site's URLs.
- Every folder has a `README.md` as its entry point, so it renders when the
  folder is opened on GitHub.
- Each architecture document ends with **Decisions** (settled, with a reason)
  and **Open questions** (not yet settled). An open question moves to
  Decisions once it is answered. Nothing is deleted silently.
- Status at the top of each document: `Draft`, `Review` or `Accepted`.
