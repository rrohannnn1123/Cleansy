# Technical Stack

## Recommended prototype stack

| Area | Choice | Purpose |
|---|---|---|
| Language | Python | Main application and cleaning rules |
| Web interface | Streamlit | Upload, controls, status, preview, and download |
| Tabular processing | pandas | CSV parsing, profiling, and transformations |
| Hosting | Streamlit Community Cloud | Free student/demo hosting connected to a GitHub repository |
| Version control | GitHub | Source code and deployment trigger |
| Optional file storage | Supabase Storage | Persist an output or uploaded object when the demo needs it |
| Optional metadata database | Supabase Postgres | Store small run records, not the whole DataFrame |

Pin versions that have been tried together in `requirements.txt`. For example, start with `streamlit`, `pandas`, and optionally `supabase`; choose exact versions after local smoke checking rather than copying an old version list blindly. Use the same supported Python version locally and on the hosting platform.

## Basic dependencies

```text
streamlit
pandas
```

Add the Supabase Python package only when that optional integration is implemented. Add no database dependency for the local-memory/download-only prototype.

## Responsibilities and boundaries

- Streamlit owns the presentation and interaction flow.
- pandas owns deterministic table operations, not guesses about domain meaning.
- Supabase is optional infrastructure, not required for the prototype's primary value.
- Streamlit Community Cloud manages app hosting. The project remains responsible for dependency versions, secrets, data minimization, and access rules.

## Configuration

- Keep local secrets in `.streamlit/secrets.toml`, excluded by `.gitignore`.
- Commit only a placeholder example file with variable names and no real keys.
- In deployment, add secrets through the app's settings interface.
- Never expose a Supabase service-role key to the browser or commit it to GitHub. Prefer a restricted key and policies suitable for the exact access pattern; if only server-side code uses credentials, keep them server-side and limit their permissions.

## Optional Supabase data model

If run history is needed, begin with a small table such as `cleaning_runs`:

- `id`: generated run identifier
- `created_at`: timestamp
- `source_filename`: sanitized display name, not a local path
- `input_rows`, `output_rows`: integer counts
- `rules`: JSON describing selected operations
- `status`: completed or failed

Avoid storing cell contents in this table. If files are retained, use a private bucket, define access policies, set a retention/deletion approach, and avoid public object URLs for class data.

## Why not add more services now?

A queue, worker, cache, authentication provider, and orchestration layer increase setup and debugging work. They do not help demonstrate the first end-to-end cleaning flow for small files.
