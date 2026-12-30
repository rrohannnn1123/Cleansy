import type { DataRow, CleaningConfig, CleaningResult } from './types'

export function cleanDataset(
  data: DataRow[],
  columns: string[],
  config: CleaningConfig
): CleaningResult {
  let currentData = [...data]
  let rowsRemoved = 0
  let rowsChanged = 0
  let cellsFilled = 0
  let columnsRenamed = 0

  const startTime = performance.now()

  // 1. Trim whitespace
  if (config.trimWhitespace) {
    currentData = currentData.map(row => {
      const newRow = { ...row }
      columns.forEach(col => {
        if (typeof newRow[col] === 'string') {
          const trimmed = newRow[col].trim()
          if (trimmed !== newRow[col]) {
            rowsChanged++
            newRow[col] = trimmed
          }
        }
      })
      return newRow
    })
  }

  // 2. Standardize column names
  let currentColumns = [...columns]
  if (config.standardizeColumnNames) {
    currentColumns = currentColumns.map(col => {
      const standardized = col
        .trim()
        .toLowerCase()
        .replace(/[^\w\s]/g, '')
        .replace(/\s+/g, '_')

      if (standardized !== col) {
        columnsRenamed++
      }

      return standardized
    })

    // Update data with new column names
    currentData = currentData.map(row => {
      const newRow: DataRow = {}
      columns.forEach((oldCol, index) => {
        newRow[currentColumns[index]] = row[oldCol]
      })
      return newRow
    })
  }

  const fillValues: Record<string, string | number> = { ...config.fillValues }
  if (config.standardizeColumnNames) {
    columns.forEach((originalName, index) => {
      const standardizedName = currentColumns[index]
      if (originalName in fillValues && !(standardizedName in fillValues)) {
        fillValues[standardizedName] = fillValues[originalName]
      }
    })
  }

  // 3. Remove duplicates
  let duplicateRowsRemoved = 0
  if (config.removeDuplicates) {
    const seen = new Set<string>()
    currentData = currentData.filter(row => {
      const rowString = JSON.stringify(row)
      if (seen.has(rowString)) {
        duplicateRowsRemoved++
        return false
      }
      seen.add(rowString)
      return true
    })
    rowsRemoved += duplicateRowsRemoved
  }

  // 4. Handle missing values
  if (config.handleMissingValues !== 'keep') {
    if (config.handleMissingValues === 'drop') {
      const rowsBefore = currentData.length
      currentData = currentData.filter(row => {
        return currentColumns.every(col => row[col] != null && row[col] !== '')
      })
      rowsRemoved += (rowsBefore - currentData.length)
    } else if (config.handleMissingValues === 'fill') {
      currentData = currentData.map(row => {
        const newRow = { ...row }
        currentColumns.forEach(col => {
          if (newRow[col] == null || newRow[col] === '') {
            if (col in fillValues) {
              newRow[col] = fillValues[col]
              cellsFilled++
            }
          }
        })
        return newRow
      })
    }
  }

  const executionTime = performance.now() - startTime

  return {
    data: currentData,
    columns: currentColumns,
    stats: {
      rowsRemoved,
      rowsChanged,
      cellsFilled,
      columnsRenamed,
      duplicateRowsRemoved,
      executionTime: Math.round(executionTime),
    },
  }
}

export function calculateFillValues(
  data: DataRow[],
  columns: string[]
): Record<string, string | number> {
  const fillValues: Record<string, string | number> = {}

  columns.forEach(col => {
    const values = data.map(row => row[col]).filter(v => v != null && v !== '')

    if (values.length === 0) {
      fillValues[col] = ''
      return
    }

    // Try to infer type
    const firstValue = values[0]

    if (typeof firstValue === 'number' || !isNaN(Number(firstValue))) {
      // Numeric column: use median
      const numericValues = values.map(v => Number(v)).filter(v => !isNaN(v))
      if (numericValues.length > 0) {
        numericValues.sort((a, b) => a - b)
        const mid = Math.floor(numericValues.length / 2)
        const median = numericValues.length % 2 === 0
          ? (numericValues[mid - 1] + numericValues[mid]) / 2
          : numericValues[mid]
        fillValues[col] = median
      } else {
        fillValues[col] = 0
      }
    } else {
      // String column: use mode (most frequent value)
      const frequency = new Map<string, number>()
      values.forEach(v => {
        const str = String(v)
        frequency.set(str, (frequency.get(str) || 0) + 1)
      })

      let maxCount = 0
      let mode = ''
      frequency.forEach((count, value) => {
        if (count > maxCount) {
          maxCount = count
          mode = value
        }
      })

      fillValues[col] = mode || ''
    }
  })

  return fillValues
}

export function generateCSV(data: DataRow[], columns: string[]): string {
  // Create CSV header
  const header = columns.join(',')

  // Create CSV rows
  const rows = data.map(row => {
    return columns.map(col => {
      const value = row[col]
      if (value == null) return ''

      const str = String(value)
      // Escape quotes and wrap in quotes if contains comma, quote, or newline
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`
      }
      return str
    }).join(',')
  })

  return [header, ...rows].join('\n')
}
