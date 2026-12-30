import { NextRequest, NextResponse } from 'next/server'
import { generateCSV } from '@/lib/cleaner'
import type { Dataset } from '@/lib/types'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { datasetId, format, dataset } = body as {
      datasetId?: string
      format?: 'csv' | 'json'
      dataset?: Dataset
    }

    if (!datasetId) {
      return NextResponse.json(
        { error: 'Missing datasetId' },
        { status: 400 }
      )
    }

    if (!dataset || dataset.id !== datasetId || !Array.isArray(dataset.data) || !Array.isArray(dataset.columnsList)) {
      return NextResponse.json(
        { error: 'Missing dataset data' },
        { status: 400 }
      )
    }

    let content: string | Buffer
    let mimeType: string

    const outputFormat = format === 'json' ? 'json' : 'csv'
    if (outputFormat === 'json') {
      content = JSON.stringify(dataset.data, null, 2)
      mimeType = 'application/json'
    } else {
      // Default to CSV
      content = generateCSV(dataset.data, dataset.columnsList)
      mimeType = 'text/csv'
    }

    const filename = `${dataset.name.replace(/\.[^/.]+$/, '')}.${outputFormat}`

    return new NextResponse(content, {
      headers: {
        'Content-Type': mimeType,
        'Content-Disposition': `attachment; filename="${filename.replace(/["\\\r\n]/g, '_')}"`,
        'Content-Length': Buffer.byteLength(content).toString(),
      },
    })
  } catch (error) {
    console.error('Download error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate download' },
      { status: 500 }
    )
  }
}
