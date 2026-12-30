# Requirements and Features

## Goal

Build a small web prototype that demonstrates how a cloud-hosted tool can make common tabular data problems visible and fix them with understandable, repeatable options.

## Intended users

Individuals, teams, and demo users working with tabular datasets. The first version assumes one person at a time per browser session and does not require an account.

## Main user flow

1. Open the app and read the supported-file and privacy note.
2. Upload a CSV file.
3. Inspect column names, row and column counts, data types, missing values, and duplicate rows.
4. Choose cleaning options and any required settings.
5. Run cleaning and inspect a before/after summary and preview.
6. Download the cleaned CSV.

## Functional requirements

- Accept CSV input only in the first release and give clear errors for unreadable or empty files.
- Show a preview and basic profile before changing the data.
- Detect blank/missing cells, duplicate rows, and leading/trailing whitespace in text.
- Let the user choose how to handle missing values: leave them, drop rows containing them, or fill numeric columns with their median and text columns with their most frequent value. Filling must be opt-in and reported.
- Let the user choose whether to remove exact duplicate rows, keeping the first occurrence.
- Let the user choose whether to trim whitespace in text cells.
- Preserve the original uploaded data in memory for the session and provide a cleaned file download; never overwrite the source.
- Report counts before and after each enabled operation. Do not imply that a rule repairs every possible data problem.
- Keep processing synchronous and show a progress/status message during work.
- Handle errors without exposing credentials or a long technical traceback to the user.

## Quality requirements

- Clear beginner-friendly labels and short explanations of every cleaning choice.
- Reproducible behavior: the same file and settings should produce the same output.
- Keep secrets out of source control and never place privileged keys in browser-visible code.
- The app should remain usable for small demo CSVs within the platform's available memory and execution time.
- Optional persistence must be off by default and must not silently retain uploaded data.

## Out of scope for the current release

User accounts, multi-tenant access control, scheduled jobs, a dedicated background worker, automatic machine-learning cleaning, database editing of arbitrary uploaded rows, Excel/JSON support, guaranteed privacy for sensitive data, and production-scale throughput.

## Acceptance checklist

- A valid small CSV can be uploaded, profiled, cleaned according to selected settings, previewed, and downloaded.
- Turning off every cleaning option does not unexpectedly modify values or drop rows.
- Each transformation is reflected accurately in the summary.
- Invalid or oversized input gets a helpful message.
- No database or storage service is required for the basic flow.
