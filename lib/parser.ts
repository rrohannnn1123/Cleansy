import Papa from 'papaparse'
import * as XLSX from 'xlsx'
import { MAX_FILE_SIZE_BYTES, MAX_FILE_SIZE_MB } from './constants'
import type { CellValue, DataRow } from './types'

const MAX_ROWS_PREVIEW = 100
const MAX_COLUMNS_PREVIEW = 20

export interface ParseResult {
  columns: string[]
  data: DataRow[]
  previewData: CellValue[][]
  totalRows: number
}

export interface ParseOptions {
  previewOnly?: boolean
  maxRows?: number
  maxColumns?: number
}

export async function parseDataset(file: File, options: ParseOptions = {}): Promise<ParseResult> {
  const { previewOnly = true, maxRows = MAX_ROWS_PREVIEW, maxColumns = MAX_COLUMNS_PREVIEW } = options

  // Validate file size
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error(`File size exceeds maximum limit of ${MAX_FILE_SIZE_MB}MB`)
  }

  const fileExtension = file.name.split('.').pop()?.toLowerCase()

  try {
    if (fileExtension === 'csv') {
      return await parseCSV(file, previewOnly, maxRows, maxColumns) as ParseResult
    } else if (['xlsx', 'xls'].includes(fileExtension!)) {
      return await parseExcel(file, previewOnly, maxRows, maxColumns) as ParseResult
    } else {
      throw new Error(`Unsupported file format: .${fileExtension}. Supported formats: CSV, XLSX, XLS`)
    }
  } catch (error) {
    throw new Error(`Failed to parse file: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

async function parseCSV(file: File, previewOnly: boolean, maxRows: number, maxColumns: number): Promise<ParseResult> {
  // Papa Parse's File input path uses browser-only FileReaderSync. API routes run in Node,
  // so parse the uploaded File's text content instead.
  const csvText = await file.text()

  return new Promise((resolve, reject) => {
    Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      preview: previewOnly ? maxRows : 0,
      complete: (results) => {
        if (results.errors.length > 0) {
          reject(new Error(`CSV parsing errors: ${results.errors.map(e => e.message).join(', ')}`))
          return
        }

        const data = results.data as DataRow[]
        if (data.length === 0) {
          reject(new Error('CSV file appears to be empty or has no data rows'))
          return
        }

        const columns = Object.keys(data[0])
        if (columns.length === 0) {
          reject(new Error('CSV file has no columns'))
          return
        }

        // Limit columns if needed
        const limitedColumns = previewOnly && columns.length > maxColumns
          ? columns.slice(0, maxColumns)
          : columns

        // Convert to array format for preview
        const previewData = data.slice(0, maxRows).map(row => {
          return limitedColumns.map(col => row[col])
        })

        resolve({
          columns: limitedColumns,
          data: data,
          previewData,
          totalRows: data.length,
        })
      },
      error: (error: Error) => {
        reject(new Error(`CSV parse error: ${error.message}`))
      },
    })
  })
}

async function parseExcel(file: File, previewOnly: boolean, maxRows: number, maxColumns: number) {
  const arrayBuffer = await file.arrayBuffer()
  const workbook = XLSX.read(arrayBuffer, { type: 'array' })

  // Use first sheet
  const firstSheetName = workbook.SheetNames[0]
  if (!firstSheetName) {
    throw new Error('Excel file has no worksheets')
  }

  const worksheet = workbook.Sheets[firstSheetName]
  const jsonData = XLSX.utils.sheet_to_json<CellValue[]>(worksheet, {
    header: 1,
  })

  if (jsonData.length < 2) { // Need at least header + 1 row
    throw new Error('Excel file appears to be empty or has insufficient data')
  }

  const headers = jsonData[0] as string[]
  const rows = jsonData.slice(1) as CellValue[][]

  // Limit columns if needed
  const limitedColumns = previewOnly && headers.length > maxColumns
    ? headers.slice(0, maxColumns)
    : headers

  // Limit rows if needed and convert to object format
  const limitedRows = rows

  const data = limitedRows.map(row => {
    const obj: DataRow = {}
    limitedColumns.forEach((col, index) => {
      obj[col] = row[index]
    })
    return obj
  })

  const previewData = limitedRows.slice(0, maxRows).map(row => {
    return limitedColumns.map((_, index) => row[index])
  })

  return {
    columns: limitedColumns,
    data,
    previewData,
    totalRows: rows.length,
  }
}

export function inferColumnType(values: CellValue[]): 'string' | 'number' | 'boolean' | 'date' | 'unknown' {
  const nonEmptyValues = values.filter(v => v != null && v !== '')

  if (nonEmptyValues.length === 0) return 'unknown'

  // Try to detect date
  const datePatterns = [
    /^\d{4}-\d{2}-\d{2}$/,
    /^\d{2}\/\d{2}\/\d{4}$/,
    /^\d{2}\/\d{2}\/\d{2}$/,
    /^\d{4}\/\d{2}\/\d{2}$/,
  ]

  const possibleDates = nonEmptyValues.filter(v =>
    datePatterns.some(pattern => pattern.test(String(v)))
  )

  if (possibleDates.length > nonEmptyValues.length * 0.8) {
    return 'date'
  }

  // Try to detect boolean
  const booleanStrings = ['true', 'false', 'yes', 'no', '1', '0', 't', 'f', 'y', 'n']
  const possibleBooleans = nonEmptyValues.filter(v =>
    booleanStrings.includes(String(v).toLowerCase().trim())
  )

  if (possibleBooleans.length > nonEmptyValues.length * 0.8) {
    return 'boolean'
  }

  // Try to detect number
  const numericValues = nonEmptyValues.filter(v => {
    const str = String(v).trim()
    if (str === '') return false
    const num = Number(str)
    return !isNaN(num) && str !== ''
  })

  if (numericValues.length > nonEmptyValues.length * 0.8) {
    return 'number'
  }

  // Default to string
  return 'string'
}
