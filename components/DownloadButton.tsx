'use client'

import { Dataset } from '@/lib/types'
import { useState } from 'react'

interface DownloadButtonProps {
  dataset: Dataset
}

export default function DownloadButton({ dataset }: DownloadButtonProps) {
  const [isDownloading, setIsDownloading] = useState(false)
  const [format, setFormat] = useState<'csv' | 'json'>('csv')

  const handleDownload = async () => {
    setIsDownloading(true)
    try {
      const response = await fetch('/api/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          datasetId: dataset.id,
          format,
          dataset,
        }),
      })

      if (!response.ok) {
        throw new Error(`Download failed: ${response.statusText}`)
      }

      // Get the blob and trigger download
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${dataset.name.replace(/\.[^/.]+$/, '')}.${format}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Download error:', error)
      alert('Failed to download file. Please try again.')
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Format selection */}
      <div className="bg-white border border-gray-200 rounded-lg p-5">
        <h5 className="font-medium text-gray-900 mb-4">Select Format</h5>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setFormat('csv')}
            className={`p-4 border rounded-lg text-center transition-all ${
              format === 'csv'
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700'
            }`}
          >
            <div className="space-y-2">
              <div className="text-lg font-medium">CSV</div>
              <p className="text-sm">Comma-separated values</p>
              <div className="text-xs text-gray-600">Most compatible</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setFormat('json')}
            className={`p-4 border rounded-lg text-center transition-all ${
              format === 'json'
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700'
            }`}
          >
            <div className="space-y-2">
              <div className="text-lg font-medium">JSON</div>
              <p className="text-sm">JavaScript Object Notation</p>
              <div className="text-xs text-gray-600">For web applications</div>
            </div>
          </button>
        </div>

        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded">
          <p className="text-sm text-blue-700">
            CSV is recommended for spreadsheet applications like Excel or Google Sheets.
          </p>
        </div>
      </div>

      {/* Download preview */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-5">
        <h5 className="font-medium text-gray-900 mb-4">Download Preview</h5>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <p className="text-sm text-gray-600">File name</p>
              <p className="font-medium truncate">
                {dataset.name.replace(/\.[^/.]+$/, '')}_cleaned.{format}
              </p>
            </div>

            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <p className="text-sm text-gray-600">Rows × Columns</p>
              <p className="font-medium">
                {dataset.rowCount.toLocaleString()} × {dataset.columnCount}
              </p>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-900">Estimated size</p>
              <p className="text-lg font-semibold text-gray-900">
                {format === 'csv'
                  ? `${(dataset.rowCount * dataset.columnCount * 20 / 1024 / 1024).toFixed(2)} MB`
                  : `${(dataset.rowCount * dataset.columnCount * 40 / 1024 / 1024).toFixed(2)} MB`}
              </p>
            </div>
            <p className="text-xs text-gray-600">
              This is an estimate. Actual file size may vary.
            </p>
          </div>
        </div>
      </div>

      {/* Download button */}
      <div className="flex justify-end">
        <button
          onClick={handleDownload}
          disabled={isDownloading}
          className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isDownloading ? (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
              <span>Preparing download...</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span>Download Cleaned Dataset</span>
            </div>
          )}
        </button>
      </div>

      {/* After download options */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-5">
        <div className="flex items-center mb-3">
          <div className="w-6 h-6 bg-yellow-100 rounded-full flex items-center justify-center mr-2">
            <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h5 className="font-medium text-gray-900">Next Steps</h5>
        </div>

        <div className="space-y-3">
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="font-medium text-gray-900">Verify the cleaned dataset</p>
              <p className="text-sm text-gray-600 mt-1">
                Open the downloaded file and check that the cleaning operations worked as expected.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </div>
            <div>
              <p className="font-medium text-gray-900">Use in your analysis</p>
              <p className="text-sm text-gray-600 mt-1">
                Import the cleaned dataset into your analysis tools, spreadsheets, or data science workflows.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <div>
              <p className="font-medium text-gray-900">Share feedback</p>
              <p className="text-sm text-gray-600 mt-1">
                Let us know if the cleaning operations worked as expected or if you encounter any issues.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
