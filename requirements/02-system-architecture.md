# System Architecture

## Design choice

Use one Streamlit application process for the prototype. Streamlit runs the Python script when a user interacts with the page; the app can parse and clean a small CSV during that request and return a download button. There is no message queue, scheduled task, or dedicated background worker in this version.

## High-level view

```mermaid
flowchart LR
    U[User browser] -->|Upload CSV and choose rules| S[Streamlit app]
    S --> V[Validate and profile]
    V --> C[Cleaning functions with pandas]
    C --> R[Before/after summary and preview]
    R -->|Download CSV| U
    S -. optional, only if enabled .-> ST[Supabase Storage: file objects]
    S -. optional, only if enabled .-> DB[Supabase Postgres: run metadata]
```

## Components

- **Browser/UI:** Streamlit widgets for upload, profile, rule selection, results, and download.
- **Validation and profiling:** Checks extension/readability, basic shape, empty input, column names, missing cells, duplicate rows, and inferred types.
- **Cleaning module:** Small functions that each apply one selected rule and return both the resulting DataFrame and a count/summary. Keep this logic separate from UI code so it can be reviewed and tested.
- **Session memory:** Holds the uploaded and cleaned DataFrames for the active app session. This is temporary; a restart or session expiration can clear it.
- **Optional persistence:** Supabase Storage can hold files; Postgres can hold metadata such as run ID, timestamps, chosen rules, and row counts. Do not store raw data or personal details unless the project has a clear need and access controls.

## Processing sequence

1. Read bytes from the upload widget; enforce the prototype's file-size limit before parsing.
2. Parse using pandas with safe defaults and show a validation error if parsing fails.
3. Calculate a profile from the original DataFrame.
4. Apply selected actions in a documented order: trim text whitespace, remove exact duplicate rows, then handle missing values. Show the order to users because one operation can affect counts for the next.
5. Calculate final profile and a summary of rows/cells affected.
6. Serialize to CSV in memory and expose it through a download button.
7. If optional persistence is enabled, write only the required artifact/metadata using server-side credentials and suitable access rules.

## Data flow and trust boundaries

The browser sends the uploaded file to the hosted app. The app processes it in memory. In the basic configuration, it does not intentionally save the file to a permanent database or object store. Hosting providers may have their own operational logs and retention behavior, so do not claim that uploaded data is guaranteed private or immediately erased. Optional Supabase introduces persistent storage and access-control responsibilities.

## Failure handling

- Unsupported extension or empty file: explain the supported format and next step.
- Parse error or invalid encoding: report that the CSV could not be read; let the user try another file.
- Missing-value fill with no usable values: leave the affected column unchanged and report why.
- Processing error: show a short user-safe message and log only non-sensitive diagnostic details.
- Optional Supabase failure: either stop the persistence action with a clear message or continue in download-only mode if that behavior is explicitly chosen.

## When to add a worker later

Only consider a job queue and worker when files take too long for a normal web interaction, jobs need retries, users must leave and return, or multiple users create sustained load. That later architecture would add a job table/queue, worker process, job status, and durable object storage.
