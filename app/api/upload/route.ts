import { NextRequest, NextResponse } from 'next/server'
import { inferColumnType, parseDataset } from '@/lib/parser'
import { analyzeQuality } from '@/lib/quality'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedExtensions = ['csv', 'xlsx', 'xls']
    const fileExtension = file.name.split('.').pop()?.toLowerCase() || ''

    if (!allowedExtensions.includes(fileExtension)) {
      return NextResponse.json(
        { error: `Unsupported file format: .${fileExtension}. Allowed formats: CSV, XLSX, XLS` },
        { status: 400 }
      )
    }

    // Parse the dataset
    // Keep the complete dataset for cleaning; only the preview is row-limited.
    const result = await parseDataset(file, { previewOnly: false })

    // Generate quality report
    const qualityReport = analyzeQuality(result.data, result.columns)

    // Generate simplified dataset info for client
    const dataset = {
      id: `dataset_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: file.name,
      size: file.size,
      uploadedAt: new Date().toISOString(),
      rowCount: result.totalRows,
      columnCount: result.columns.length,
      columns: result.columns.map((name: string) => {
        const columnData = result.data.map(row => row[name])
        return {
          name,
          type: inferColumnType(columnData),
          missingCount: columnData.filter(v => v == null || v === '').length,
          uniqueCount: new Set(columnData.map(v => String(v).trim())).size,
          sampleValues: columnData.filter(v => v != null && v !== '').slice(0, 5),
        }
      }),
      columnsList: result.columns,
      previewData: result.previewData,
      data: result.data, // Store full data for cleaning
    }

    return NextResponse.json({
      dataset,
      qualityReport,
    })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to process file' },
      { status: 500 }
    )
  }
}
