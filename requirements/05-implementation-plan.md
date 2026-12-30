# Implementation Plan

Build the smallest useful path first and add optional persistence only after the main demo works.

## Phase 1: Project setup

- Create a GitHub repository and a Python environment.
- Add `app.py`, `cleaning.py`, `requirements.txt`, `.gitignore`, and this documentation folder.
- Add a small synthetic CSV for development; do not use private real-world data.
- Confirm the app starts locally.

**Done when:** the app opens and shows an upload control.

## Phase 2: Upload and validation

- Accept CSV files.
- Read into a DataFrame and handle empty, malformed, and unsupported input.
- Set a documented, configurable prototype file-size limit (currently 200 MB) and keep it visible in the upload UI.
- Show a basic preview, row/column count, missing-value count, and inferred types.

**Done when:** valid sample input is displayed and invalid input gets a clear message.

## Phase 3: Cleaning functions

Implement small functions for trimming outer whitespace, removing exact duplicates, and handling missing values using the options in the methodology document. Each function should return its output and a summary of what it changed.

**Done when:** each action can be selected independently and the original data stays intact.

## Phase 4: Results and download

- Show before/after counts and the selected rules.
- Display a limited preview of cleaned rows.
- Create a CSV download in memory with a clear filename.
- Keep the result available while the Streamlit session is active.

**Done when:** the user can download and reopen the expected output.

## Phase 5: Evaluate and refine

- Use the test cases in the evaluation document.
- Fix incorrect counts, confusing labels, encoding problems, and common CSV edge cases.
- Demonstrate with synthetic data and explain the limitations during the presentation.

**Done when:** the acceptance checklist in the requirements document passes manually.

## Phase 6: Deploy basic version

- Push the working project to GitHub.
- Deploy the Streamlit entrypoint on Community Cloud.
- Configure secrets only if an optional service is enabled.
- Test the live app from a fresh browser session.

**Done when:** the public or shared demo link loads and the full upload-to-download path works.

## Optional Phase 7: Supabase

Add only if the project must retain output files or run history after a session ends. Decide what data to keep, create a private storage bucket or minimal metadata table, set access policies, put credentials in host secrets, then test unauthorized access and deletion behavior.

**Done when:** the app can complete its core flow when Supabase is unavailable (if download-only fallback is intended), and retained records follow the chosen access and retention rules.

## Suggested team split

- UI and app flow
- Cleaning functions and summaries
- Test dataset and evaluation
- Deployment and final documentation

Agree on function inputs and outputs before splitting work. One person should integrate and demonstrate the complete flow.
