# Free Prototype Deployment Guide

This guide deploys the basic app to Streamlit Community Cloud from GitHub. The service is currently documented by Streamlit as free; platform terms, quotas, and availability can change, so check the linked official docs before a presentation.

## Before deployment

1. Make the app work locally.
2. Put `app.py` at the repository root, or know its path.
3. Add a `requirements.txt` containing the packages the app imports, for example:

   ```text
   streamlit
   pandas
   ```

4. Keep `.streamlit/secrets.toml` out of Git. Include `.streamlit/secrets.toml` in `.gitignore`; commit only a safe example file.
5. Use synthetic data in the demo and set a conservative upload-size limit.

## Deploy to Streamlit Community Cloud

1. Push the repository to GitHub.
2. Sign in to Streamlit Community Cloud and connect the GitHub account.
3. Choose **Create app**.
4. Select the repository, branch, and entrypoint file (for example, `app.py`).
5. In advanced settings, select a Python version supported by the app and add secrets only if needed.
6. Deploy and wait for the build to finish.
7. Open the resulting `streamlit.app` link in a private/incognito browser window and test upload, cleaning, and download.
8. Review app logs if startup fails; common causes include a missing dependency, wrong entrypoint path, Python version mismatch, or invalid secret formatting.

## Optional Supabase setup

Skip this entire section for the basic prototype. Streamlit's temporary session memory is enough to clean a file and download it during the session.

If persistent files or run history are genuinely needed:

1. Create a Supabase project and create a **private** Storage bucket if files must be retained.
2. If keeping run history, create a minimal Postgres table that stores run metadata, not dataset cell contents by default.
3. Configure Row Level Security and storage access policies for the intended access pattern. Do not assume a bucket is private just because its URL is hard to guess.
4. Add the required URL and key to local `.streamlit/secrets.toml` for development and to the app's Community Cloud **Secrets** settings for deployment. Never commit real credentials.
5. Use server-side code for these credentials; never send a service-role key to the browser. Prefer restricted credentials and explicit policies.
6. Test access with an unauthorized request and decide how files and metadata will be deleted.

Example shape only; replace values locally and never commit real values:

```toml
[supabase]
url = "https://YOUR_PROJECT.supabase.co"
key = "YOUR_RESTRICTED_KEY"
```

Use the Supabase Python client and follow its current access-control guidance. For a public classroom demo, avoid storing uploaded data unless persistence is part of the evaluated feature.

## Updating the app

Push a change to the configured GitHub branch; Community Cloud rebuilds the app. After changes, test the live link again. If dependency upgrades break the build, pin compatible versions and redeploy.

## Official references

- [Deploy an app on Streamlit Community Cloud](https://docs.streamlit.io/deploy/streamlit-community-cloud/deploy-your-app/deploy)
- [Streamlit Community Cloud secrets](https://docs.streamlit.io/deploy/streamlit-community-cloud/deploy-your-app/secrets-management)
- [Streamlit Community Cloud dependencies](https://docs.streamlit.io/deploy/streamlit-community-cloud/deploy-your-app/app-dependencies)
- [Streamlit Community Cloud status and limitations](https://docs.streamlit.io/deploy/streamlit-community-cloud/status)
- [Supabase Python Storage upload](https://supabase.com/docs/reference/python/storage-from-upload)
- [Supabase Storage access control](https://supabase.com/docs/guides/storage/security/access-control)
- [Supabase Postgres connection options](https://supabase.com/docs/guides/database/connecting-to-postgres)
