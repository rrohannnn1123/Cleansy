import { NextRequest, NextResponse } from 'next/server'
import { cleanDataset, calculateFillValues } from '@/lib/cleaner'
import { inferColumnType } from '@/lib/parser'
import { analyzeQuality } from '@/lib/quality'
import type { CleaningConfig, Dataset } from '@/lib/types'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { datasetId, cleaningConfig, dataset } = body as {
      datasetId?: string
      cleaningConfig?: CleaningConfig
      dataset?: Dataset
    }

    if (!datasetId || !cleaningConfig) {
      return NextResponse.json(
        { error: 'Missing datasetId or cleaningConfig' },
        { status: 400 }
      )
    }

    if (!dataset || dataset.id !== datasetId || !Array.isArray(dataset.data) || !Array.isArray(dataset.columnsList)) {
      return NextResponse.json(
        { error: 'Missing dataset data' },
        { status: 400 }
      )
    }

    // Calculate fill values if needed
    const finalConfig = { ...cleaningConfig }
    if (cleaningConfig.handleMissingValues === 'fill' && !cleaningConfig.fillValues) {
      const fillValues = calculateFillValues(dataset.data, dataset.columnsList)
      finalConfig.fillValues = fillValues
    }

    // Clean the dataset
    const result = cleanDataset(dataset.data, dataset.columnsList, finalConfig)

    // Extract cleaned data array
    const cleanedData = result.data

    // Generate quality report for cleaned data
    const qualityReport = analyzeQuality(cleanedData, result.columns)
    const previewData = cleanedData.slice(0, 100).map(row => result.columns.map(column => row[column]))

    // Return cleaned dataset
    const cleanedDataset = {
      ...dataset,
      id: `cleaned_${dataset.id}`,
      name: dataset.name.replace(/\.[^/.]+$/, '') + '_cleaned.csv',
      rowCount: cleanedData.length,
      columnCount: result.columns.length,
      columns: result.columns.map((name: string) => {
        const values = cleanedData.map(row => row[name])
        return {
          name,
          type: inferColumnType(values),
          missingCount: values.filter(value => value == null || value === '').length,
          uniqueCount: new Set(values.filter(value => value != null && value !== '').map(value => String(value).trim())).size,
          sampleValues: values.filter(value => value != null && value !== '').slice(0, 5),
        }
      }),
      previewData: previewData.slice(0, 20),
      data: cleanedData,
      columnsList: result.columns,
    }

    return NextResponse.json({
      cleanedDataset,
      qualityReport,
      cleaningStats: {
        rowsRemoved: result.stats.rowsRemoved,
        rowsChanged: result.stats.rowsChanged,
        cellsFilled: result.stats.cellsFilled,
        columnsRenamed: result.stats.columnsRenamed,
        duplicateRowsRemoved: result.stats.duplicateRowsRemoved,
        executionTime: result.stats.executionTime,
      },
    })
  } catch (error) {
    console.error('Cleaning error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to clean dataset' },
      { status: 500 }
    )
  }
}
