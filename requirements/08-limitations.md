# Known Limitations and Next Steps

## Known limitations

- **Small files only:** The app processes files in the web app's memory and request. Large files can be slow or exceed available memory/time. The initial size cap is a project setting, not a promise of platform capacity.
- **No background worker:** Processing happens during the user's interaction. A long operation can make the page feel stuck; the prototype has no queue, retries, or resumable jobs.
- **Temporary session state:** Without optional persistence, uploaded and cleaned data is not a durable project record. Session resets or app restarts can lose it.
- **No accounts or private workspaces:** Anyone with access to the app may be able to use it. Do not treat the public demo as a secure multi-user data platform.
- **CSV only:** Excel workbooks, nested data, and database sources are not supported initially.
- **Simple rules:** Exact duplicates do not find near-duplicates; missing-value filling can be misleading; type inference can misread identifiers, dates, or codes.
- **No domain knowledge:** The app cannot know whether a value is medically, financially, or scientifically valid. It does not guarantee correct data.
- **Limited audit history:** The basic version does not keep a permanent record of the original file, options, or output unless explicitly added.
- **Free hosting is not a service-level guarantee:** Resource limits, sleep behavior, availability, and free-tier terms can change. Confirm current provider documentation before relying on it.
- **Privacy depends on configuration:** Avoid sensitive data. If Supabase is enabled, the project owner must configure access rules, secrets, retention, and deletion correctly.

## Practical ways to reduce impact

- Use synthetic or anonymized data for presentations.
- Set and communicate a modest upload limit.
- Show a preview and require opt-in for row removal or filling.
- Keep the original unchanged and make outputs downloadable.
- Add clear errors and count summaries.
- Test on the same small file sizes expected in the demo.
- Leave Supabase disabled until a persistence requirement exists.

## Possible future improvements

1. Add Excel support and better encoding detection.
2. Add user accounts and per-user storage policies if private workspaces become necessary.
3. Add a job queue and worker for long-running files, with job status and retries.
4. Add downloadable cleaning reports and reproducible run configuration.
5. Add configurable missing-value markers and key-column duplicate detection.
6. Add streaming/chunked processing for larger files.
7. Add stronger automated tests and accessibility/usability checks.
8. Define retention periods and deletion controls before storing user datasets.

Treat these as later project stages; they are not required to demonstrate the first prototype.
