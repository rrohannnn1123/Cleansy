'use client'

import { Dataset, QualityReport, CleaningConfig } from '@/lib/types'
import { useState } from 'react'

interface CleaningControlsProps {
  dataset: Dataset
  qualityReport: QualityReport
  onClean: (config: CleaningConfig) => void
  isProcessing: boolean
}

export default function CleaningControls({ dataset, qualityReport, onClean, isProcessing }: CleaningControlsProps) {
  const [config, setConfig] = useState<CleaningConfig>({
    handleMissingValues: 'keep',
    removeDuplicates: true,
    trimWhitespace: true,
    standardizeColumnNames: true,
    dateColumns: [],
  })

  const [showAdvanced, setShowAdvanced] = useState(false)
  const [fillValues, setFillValues] = useState<Record<string, string | number>>({})

  const handleMissingValuesChange = (value: 'keep' | 'drop' | 'fill') => {
    setConfig(prev => ({
      ...prev,
      handleMissingValues: value,
    }))
  }

  const handleToggle = (key: keyof CleaningConfig) => {
    setConfig(prev => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const handleFillValueChange = (column: string, value: string) => {
    setFillValues(prev => ({
      ...prev,
      [column]: isNaN(Number(value)) ? value : Number(value),
    }))
  }

  const handleSubmit = () => {
    const finalConfig = {
      ...config,
      fillValues: Object.keys(fillValues).length > 0 ? fillValues : undefined,
    }
    onClean(finalConfig)
  }

  const missingCells = qualityReport.summary.missingCells
  const duplicateRows = qualityReport.summary.duplicateRows
  const totalCells = qualityReport.summary.totalCells
  const missingPercentage = ((missingCells / totalCells) * 100).toFixed(1)

  return (
    <div className="space-y-6">
      {/* Missing values section */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="p-4 bg-gray-50 border-b border-gray-200">
          <h5 className="font-medium text-gray-900">Missing Values</h5>
          <p className="text-sm text-gray-600 mt-1">
            {missingCells.toLocaleString()} missing cells ({missingPercentage}% of dataset)
          </p>
        </div>

        <div className="p-4 space-y-4">
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                checked={config.handleMissingValues === 'keep'}
                onChange={() => handleMissingValuesChange('keep')}
                className="h-4 w-4 text-blue-600"
              />
              <span className="text-gray-700">Keep as is (do nothing)</span>
            </label>
          </div>

          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                checked={config.handleMissingValues === 'drop'}
                onChange={() => handleMissingValuesChange('drop')}
                className="h-4 w-4 text-blue-600"
              />
              <span className="text-gray-700">Drop rows containing missing values</span>
            </label>
            {config.handleMissingValues === 'drop' && (
              <span className="text-sm text-gray-600">
                ~{qualityReport.summary.missingCells} rows may be removed
              </span>
            )}
          </div>

          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                checked={config.handleMissingValues === 'fill'}
                onChange={() => handleMissingValuesChange('fill')}
                className="h-4 w-4 text-blue-600"
              />
              <span className="text-gray-700">Fill missing values</span>
            </label>
          </div>

          {config.handleMissingValues === 'fill' && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h6 className="font-medium text-gray-900 mb-3">Fill Options</h6>
              <p className="text-sm text-gray-600 mb-4">
                Fill missing values with column-specific default values.
              </p>

              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                {showAdvanced ? 'Hide column settings' : 'Configure column-specific values'}
              </button>

              {showAdvanced && (
                <div className="mt-4 space-y-3">
                  {dataset.columns.slice(0, 10).map((column, index) => (
                    <div key={index} className="flex items-center justify-between space-x-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{column.name}</p>
                        <p className="text-xs text-gray-600">
                          {column.missingCount} missing • {column.type}
                        </p>
                      </div>
                      <input
                        type="text"
                        placeholder={`Default for ${column.type}`}
                        onChange={(e) => handleFillValueChange(column.name, e.target.value)}
                        className="flex-shrink-0 w-32 px-3 py-2 border border-gray-300 rounded-md text-sm"
                      />
                    </div>
                  ))}
                  {dataset.columns.length > 10 && (
                    <p className="text-sm text-gray-600">
                      +{dataset.columns.length - 10} more columns not shown
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Data quality issues */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="p-4 bg-gray-50 border-b border-gray-200">
          <h5 className="font-medium text-gray-900">Data Quality Issues</h5>
          <p className="text-sm text-gray-600 mt-1">
            Apply cleaning actions to common data quality issues
          </p>
        </div>

        <div className="p-4 space-y-4">
          <label className="flex items-start space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={config.removeDuplicates}
              onChange={() => handleToggle('removeDuplicates')}
              className="mt-1 h-4 w-4 text-blue-600"
            />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-900">Remove duplicate rows</span>
                <span className="text-sm text-gray-600">
                  {duplicateRows.toLocaleString()} duplicates found
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                Keep only the first occurrence of each identical row
              </p>
            </div>
          </label>

          <label className="flex items-start space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={config.trimWhitespace}
              onChange={() => handleToggle('trimWhitespace')}
              className="mt-1 h-4 w-4 text-blue-600"
            />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-900">Trim whitespace</span>
                <span className="text-sm text-gray-600">
                  All text columns
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                Remove leading and trailing whitespace from text cells
              </p>
            </div>
          </label>

          <label className="flex items-start space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={config.standardizeColumnNames}
              onChange={() => handleToggle('standardizeColumnNames')}
              className="mt-1 h-4 w-4 text-blue-600"
            />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-900">Standardize column names</span>
                <span className="text-sm text-gray-600">
                  All columns
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                Convert column names to lowercase, replace spaces with underscores, remove special characters
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Order of operations */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-5">
        <div className="flex items-center mb-3">
          <div className="w-6 h-6 bg-yellow-100 rounded-full flex items-center justify-center mr-2">
            <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h5 className="font-medium text-gray-900">Order of Operations</h5>
        </div>

        <ol className="space-y-2 ml-4">
          <li className="flex items-center">
            <span className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-sm font-medium mr-2">
              1
            </span>
            <span className="text-gray-700">Trim whitespace (if enabled)</span>
          </li>
          <li className="flex items-center">
            <span className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-sm font-medium mr-2">
              2
            </span>
            <span className="text-gray-700">Remove duplicate rows (if enabled)</span>
          </li>
          <li className="flex items-center">
            <span className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-sm font-medium mr-2">
              3
            </span>
            <span className="text-gray-700">Apply missing value handling</span>
          </li>
          <li className="flex items-center">
            <span className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-sm font-medium mr-2">
              4
            </span>
            <span className="text-gray-700">Standardize column names (if enabled)</span>
          </li>
        </ol>

        <p className="text-sm text-gray-600 mt-4">
          Each step builds on the previous one. For example, trimming whitespace can create new duplicates that will be removed in step 2.
        </p>
      </div>

      {/* Preview summary */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-5">
        <h5 className="font-medium text-gray-900 mb-4">Cleaning Preview</h5>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Current rows</p>
              <p className="text-lg font-semibold text-gray-900">{dataset.rowCount.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">After cleaning</p>
              <p className="text-lg font-semibold text-gray-900">
                {config.removeDuplicates
                  ? (dataset.rowCount - duplicateRows).toLocaleString()
                  : dataset.rowCount.toLocaleString()}
                {config.handleMissingValues === 'drop' && ' (est.)'}
              </p>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded p-3">
            <p className="text-sm text-gray-600 mb-2">Actions to be applied:</p>
            <ul className="space-y-1">
              {config.trimWhitespace && (
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                  <span className="text-sm text-gray-700">Trim whitespace from text columns</span>
                </li>
              )}
              {config.removeDuplicates && (
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                  <span className="text-sm text-gray-700">
                    Remove {duplicateRows.toLocaleString()} duplicate rows
                  </span>
                </li>
              )}
              {config.handleMissingValues !== 'keep' && (
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                  <span className="text-sm text-gray-700">
                    {config.handleMissingValues === 'drop'
                      ? `Drop rows with missing values`
                      : 'Fill missing values'}
                  </span>
                </li>
              )}
              {config.standardizeColumnNames && (
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                  <span className="text-sm text-gray-700">Standardize column names</span>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex justify-end space-x-3">
        <button
          type="button"
          disabled={isProcessing}
          className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Back to Preview
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isProcessing}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              <span>Processing...</span>
            </div>
          ) : (
            'Apply Cleaning Rules →'
          )}
        </button>
      </div>

      {/* Important notes */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-5">
        <div className="flex items-center mb-3">
          <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-2">
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h5 className="font-medium text-gray-900">Important Notes</h5>
        </div>
        <ul className="space-y-2">
          <li className="flex items-start space-x-2">
            <span className="text-blue-500 mt-0.5">•</span>
            <span className="text-sm text-gray-700">
              Original data remains unchanged. The cleaning operations produce a new, cleaned dataset.
            </span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-blue-500 mt-0.5">•</span>
            <span className="text-sm text-gray-700">
              Dropping rows removes information permanently. Consider filling missing values instead.
            </span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-blue-500 mt-0.5">•</span>
            <span className="text-sm text-gray-700">
              Standardizing column names can affect formulas and references if you&apos;re using this dataset elsewhere.
            </span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-blue-500 mt-0.5">•</span>
            <span className="text-sm text-gray-700">
              For large datasets, processing may take several seconds. Please be patient.
            </span>
          </li>
        </ul>
      </div>
    </div>
  )
}
