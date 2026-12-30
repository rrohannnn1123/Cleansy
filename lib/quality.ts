import { inferColumnType } from './parser'
import type { ColumnInfo, QualityReport, QualityIssue, DataRow } from './types'

export function analyzeQuality(
  data: DataRow[],
  columns: string[]
): QualityReport {
  const issues: QualityIssue[] = []
  const columnInfo: ColumnInfo[] = []

  // Analyze each column
  columns.forEach(column => {
    const values = data.map(row => row[column])
    const nonEmptyValues = values.filter(v => v != null && v !== '')
    const missingCount = values.length - nonEmptyValues.length
    const uniqueValues = new Set(nonEmptyValues.map(v => String(v).trim()))
    const columnType = inferColumnType(nonEmptyValues)

    columnInfo.push({
      name: column,
      type: columnType,
      missingCount,
      uniqueCount: uniqueValues.size,
      sampleValues: nonEmptyValues.slice(0, 5),
    })

    // Check for missing values
    if (missingCount > 0) {
      issues.push({
        type: 'missing',
        severity: missingCount > values.length * 0.3 ? 'high' : 'medium',
        description: `Column "${column}" has ${missingCount} missing values (${Math.round(missingCount / values.length * 100)}%)`,
        count: missingCount,
        columns: [column],
      })
    }

    // Check for whitespace issues
    const hasLeadingTrailingWhitespace = nonEmptyValues.some(v => {
      const str = String(v)
      return str !== str.trim()
    })

    if (hasLeadingTrailingWhitespace) {
      issues.push({
        type: 'whitespace',
        severity: 'low',
        description: `Column "${column}" contains values with leading/trailing whitespace`,
        columns: [column],
      })
    }

    // Check for type mismatches
    if (columnType === 'unknown' && nonEmptyValues.length > 0) {
      issues.push({
        type: 'type_mismatch',
        severity: 'medium',
        description: `Column "${column}" has inconsistent or unrecognized data types`,
        columns: [column],
      })
    }
  })

  // Check for duplicate rows
  const duplicateRows = findDuplicateRows(data)
  if (duplicateRows.length > 0) {
    issues.push({
      type: 'duplicate',
      severity: duplicateRows.length > data.length * 0.1 ? 'high' : 'medium',
      description: `Found ${duplicateRows.length} duplicate rows`,
      count: duplicateRows.length,
      rows: duplicateRows.slice(0, 10),
    })
  }

  // Generate summary
  const totalRows = data.length
  const totalColumns = columns.length
  const totalCells = totalRows * totalColumns
  const missingCells = columnInfo.reduce((sum, col) => sum + col.missingCount, 0)

  const summary = {
    totalRows,
    totalColumns,
    totalCells,
    missingCells,
    duplicateRows: duplicateRows.length,
    typeIssues: issues.filter(i => i.type === 'type_mismatch').length,
  }

  // Generate suggestions
  const suggestions: string[] = []

  if (missingCells > 0) {
    suggestions.push('Consider handling missing values using "keep", "drop rows" or "fill values" options.')
  }

  if (duplicateRows.length > 0) {
    suggestions.push('Enable "Remove duplicate rows" to clean identical records.')
  }

  if (issues.some(i => i.type === 'whitespace')) {
    suggestions.push('Enable "Trim whitespace" to clean leading/trailing spaces in text columns.')
  }

  // Sort issues by severity (high first)
  const severityOrder = { high: 3, medium: 2, low: 1 }
  issues.sort((a, b) => severityOrder[b.severity] - severityOrder[a.severity])

  return {
    summary,
    issues,
    suggestions,
  }
}

function findDuplicateRows(data: DataRow[]): number[] {
  const seen = new Map<string, number>()
  const duplicates: number[] = []

  data.forEach((row, index) => {
    const rowString = JSON.stringify(row)
    if (seen.has(rowString)) {
      duplicates.push(index)
    } else {
      seen.set(rowString, index)
    }
  })

  return duplicates
}

export function generateDatasetInfo(
  name: string,
  size: number,
  columns: string[],
  data: DataRow[]
) {
  return {
    id: `dataset_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name,
    size,
    uploadedAt: new Date().toISOString(),
    rowCount: data.length,
    columnCount: columns.length,
    columns: [],
    previewData: data.slice(0, 10).map(row => columns.map(col => row[col])),
  }
}
