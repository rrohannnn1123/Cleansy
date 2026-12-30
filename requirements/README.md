# Cloud-Based Dataset Cleaning Pipeline

Documentation for Cleansy, which lets users upload a CSV, review data-quality issues, apply transparent cleaning rules, preview changes, and download a cleaned dataset.

## Documents

1. [Requirements and features](01-requirements.md)
2. [System architecture](02-system-architecture.md)
3. [Technical stack](03-technical-stack.md)
4. [Data-cleaning methodology](04-data-cleaning-methodology.md)
5. [Implementation plan](05-implementation-plan.md)
6. [Testing and evaluation](06-testing-and-evaluation.md)
7. [Free deployment guide](07-deployment-guide.md)
8. [Known limitations and next steps](08-limitations.md)

## Prototype in one sentence

A single Streamlit app handles the upload, validation, cleaning, preview, and download in one user session; it does not use a separate worker or queue. Supabase Storage and Postgres are optional and should be added only if the demo needs persistent file storage or run history.

## Suggested first release

Start with CSV files, pandas-based rules, and downloadable output. Avoid account management and persistent storage until the core flow works. Test with synthetic or non-sensitive data.

## Suggested repository layout

```text
project/
├── app.py
├── cleaning.py
├── requirements.txt
├── README.md
├── .gitignore
└── .streamlit/
    └── secrets.toml.example
```

The documentation describes a design; it is not an implemented application. See the deployment guide for setup steps and official platform references.
