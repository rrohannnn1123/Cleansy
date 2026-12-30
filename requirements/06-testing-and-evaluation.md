# Testing and Evaluation

## Test data

Use small synthetic CSVs with known expected outcomes. Include blank cells, repeated rows, text with surrounding spaces, numeric and text columns, and a column containing only missing values. Avoid uploading confidential or personally identifying data to a public demo.

## Functional test cases

| Case | Input or action | Expected result |
|---|---|---|
| Valid CSV | Small file with header and rows | Preview and profile appear |
| Empty file | Zero-byte CSV | Helpful validation message; no crash |
| Malformed CSV | Broken quoting or inconsistent structure | Helpful parse error; no raw traceback shown |
| No rules selected | Any valid file | Data values and rows remain unchanged |
| Whitespace selected | Cells with outer spaces | Outer spaces removed; interior spaces retained |
| Duplicate removal selected | Repeated identical rows | One copy retained; removed-row count is correct |
| Keep missing values | Dataset has blank cells | Missing values remain |
| Drop missing rows | Dataset has known missing rows | Only rows with missing cells removed; count is correct |
| Median/mode fill | Numeric and text columns have blanks | Expected median/mode used and recorded |
| All-missing column | A column has no usable values | No invented replacement; user is informed |
| Download | Cleaned data generated | Downloaded CSV opens and matches preview |
| Oversize input | File exceeds chosen limit | Rejected with limit and guidance |
| Supabase unavailable | Optional integration enabled but service fails | Clear failure or documented download-only fallback |

## Evaluation measures

For a prototype, evaluate correctness and clarity rather than claiming advanced AI performance:

- **Rows removed:** compare reported count with known expected count.
- **Missing cells remaining:** compare before and after.
- **Duplicate rows remaining:** verify exact duplicate check after cleaning.
- **Value preservation:** verify untouched cells remain unchanged.
- **User understanding:** ask a few classmates to complete the flow and explain what each option does.
- **Usability:** record whether users can find the result and download it without assistance.
- **Runtime:** measure processing time on a few synthetic CSV sizes and report the tested sizes in the presentation.

## Manual evaluation procedure

1. Record the input file and selected rules.
2. Write the expected output by hand for a tiny sample.
3. Run the app and compare the output and summary against that expectation.
4. Re-run the same input and settings to check reproducibility.
5. Ask a reviewer whether any change was surprising or unclear.
6. Document failures and what the prototype does not support.

## Success criteria

- All core test cases behave as described.
- Cleaning summaries match actual changes.
- The app does not silently apply lossy actions.
- A first-time user can complete upload, review, clean, and download with minimal explanation.
- The live hosted demo can process the chosen small synthetic examples.
