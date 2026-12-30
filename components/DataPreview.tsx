'use client'

import { Dataset, QualityReport } from '@/lib/types'
import { useState } from 'react'

interface DataPreviewProps {
  dataset: Dataset
  qualityReport: QualityReport
}

export default function DataPreview({ dataset, qualityReport }: DataPreviewProps) {
  const [showAllColumns, setShowAllColumns] = useState(false)
  const [showAllRows, setShowAllRows] = useState(false)

  const visibleColumns = showAllColumns
    ? dataset.columns
    : dataset.columns.slice(0, 10)

  const visibleRows = showAllRows
    ? dataset.previewData
    : dataset.previewData.slice(0, 20)

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
              <span className="text-blue-600 font-bold text-lg">{dataset.rowCount}</span>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Rows</p>
              <p className="text-lg font-semibold text-gray-900">{dataset.rowCount.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 border border-green-100 rounded-xl p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
              <span className="text-green-600 font-bold text-lg">{dataset.columnCount}</span>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Columns</p>
              <p className="text-lg font-semibold text-gray-900">{dataset.columnCount.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-red-50 border border-red-100 rounded-xl p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center mr-3">
              <span className="text-red-600 font-bold text-lg">
                {qualityReport.summary.missingCells}
              </span>
            </div>
            <div>
              <p className="text-sm text-gray-600">Missing Values</p>
              <p className="text-lg font-semibold text-gray-900">
                {qualityReport.summary.missingCells.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center mr-3">
              <span className="text-yellow-600 font-bold text-lg">
                {qualityReport.summary.duplicateRows}
              </span>
            </div>
            <div>
              <p className="text-sm text-gray-600">Duplicate Rows</p>
              <p className="text-lg font-semibold text-gray-900">
                {qualityReport.summary.duplicateRows.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Column information */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-gray-900">Columns ({dataset.columnCount})</h4>
            {dataset.columnCount > 10 && (
              <button
                onClick={() => setShowAllColumns(!showAllColumns)}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                {showAllColumns ? 'Show fewer' : `Show all (${dataset.columnCount})`}
              </button>
            )}
          </div>
        </div>
        <div className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {visibleColumns.map((column, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-gray-900">{column.name}</span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        column.type === 'string' ? 'bg-blue-100 text-blue-800' :
                        column.type === 'number' ? 'bg-green-100 text-green-800' :
                        column.type === 'date' ? 'bg-purple-100 text-purple-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {column.type}
                      </span>
                    </div>

                    <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-gray-600">
                      <div className="space-y-1">
                        <span className="block">Missing: {column.missingCount}</span>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div
                            className="bg-red-500 h-1.5 rounded-full"
                            style={{ width: `${(column.missingCount / dataset.rowCount) * 100}%` }}
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <span className="block">Unique: {column.uniqueCount}</span>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div
                            className="bg-green-500 h-1.5 rounded-full"
                            style={{ width: `${(column.uniqueCount / dataset.rowCount) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Data preview table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-gray-900">Data Preview</h4>
              <p className="text-sm text-gray-600">
                Showing {visibleRows.length} of {dataset.rowCount} rows
              </p>
            </div>
            {dataset.rowCount > 20 && (
              <button
                onClick={() => setShowAllRows(!showAllRows)}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                {showAllRows ? 'Show fewer' : `Show more (${dataset.rowCount})`}
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full data-table">
            <thead>
              <tr>
                {visibleColumns.map((column, index) => (
                  <th key={index} className="sticky top-0 bg-gray-50 z-10">
                    <div className="flex items-center space-x-2">
                      <span className="truncate">{column.name}</span>
                      <span className={`px-1 py-0.5 rounded text-xs ${
                        column.type === 'string' ? 'bg-blue-50 text-blue-700' :
                        column.type === 'number' ? 'bg-green-50 text-green-700' :
                        column.type === 'date' ? 'bg-purple-50 text-purple-700' :
                        'bg-gray-50 text-gray-700'
                      }`}>
                        {column.type.charAt(0)}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {visibleColumns.map((column, colIndex) => (
                    <td key={colIndex}>
                      <div className="max-w-xs truncate">
                        {row[colIndex] === null || row[colIndex] === '' ? (
                          <span className="text-gray-400 italic">(empty)</span>
                        ) : (
                          String(row[colIndex])
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* File information */}
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <h4 className="font-medium text-gray-900 mb-3">File Information</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-600">File name</p>
            <p className="font-medium truncate">{dataset.name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">File size</p>
            <p className="font-medium">{(dataset.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Uploaded</p>
            <p className="font-medium">{new Date(dataset.uploadedAt).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Total cells</p>
            <p className="font-medium">{(dataset.rowCount * dataset.columnCount).toLocaleString()}</p>
          </div>
        </div>
      </div>
    </div>
  )
}