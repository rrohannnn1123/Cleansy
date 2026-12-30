# Data-Cleaning Methodology

## Principle

Show users what the tool found, let them choose actions, and report exactly what changed. A cleaning pipeline should not silently decide what a value means.

## Supported first-release checks

### 1. Read and validate

- Accept CSV only.
- Check that the file has a header and at least one usable row and column.
- Show row count, column count, column names, and inferred data types.
- Avoid automatic conversion that changes identifiers such as `00123` into `123`; for a first prototype, preserve values where practical and explain type inference limits.

### 2. Missing values

Treat empty cells and pandas-recognized missing markers as missing, while recognizing that strings such as `NA` can be valid values in some datasets. Let the user decide how to handle missing values.

Options:

- **Keep missing values:** safest default; no change.
- **Drop rows with missing values:** easy to understand but can remove much data; preview the number of affected rows first.
- **Fill numeric columns with median and text columns with most frequent value:** optional baseline for demonstration. Report per-column fill counts. If a column has no usable value, do not invent one.

Do not apply a single fill value to every column, and do not claim that imputation is scientifically appropriate for every dataset.

### 3. Duplicate rows

Detect exact duplicate rows across all columns. If selected, keep the first row and report how many rows were removed. Rows that differ in any value are not duplicates under this simple rule. Near-duplicates and domain-specific keys are future work.

### 4. Text whitespace

Optionally trim leading and trailing whitespace from text cells. Do not change case, punctuation, or internal spaces automatically. Report the number of cells changed if practical.

## Operation order

Use a stable and visible order:

1. Trim outer whitespace in text values.
2. Remove exact duplicate rows if selected.
3. Apply the selected missing-value action.

The order matters: trimming can make two rows identical; dropping rows can change final counts. Explain that counts refer to the data state at each step.

## Before/after summary

Show at minimum:

- input and output row counts
- input and output column counts
- duplicate rows removed
- rows removed for missing data
- missing cells filled, by column when filled
- blank/missing cells remaining
- a small preview of the output

Do not display entire datasets by default. Let users download the resulting CSV.

## Reproducibility

For each run, retain or display the selected rules and their order. The same input and options should produce the same output. If a random operation is ever added, expose and record its seed.

## Important caution

Cleaning rules can remove or change information. Keep the original file untouched and make the user explicitly select potentially lossy actions. For sensitive or high-stakes data, a human should review the result before using it.
