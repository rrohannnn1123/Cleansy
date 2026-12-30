'use client'

import { useState } from 'react'
import FileUploader from '@/components/FileUploader'
import CleaningBot from '@/components/CleaningBot'
import DataPreview from '@/components/DataPreview'
import QualityReport from '@/components/QualityReport'
import CleaningControls from '@/components/CleaningControls'
import DownloadButton from '@/components/DownloadButton'
import { MAX_FILE_SIZE_MB } from '@/lib/constants'
import type { CleaningConfig, Dataset, QualityReport as QualityReportType } from '@/lib/types'

export default function Home() {
  const [dataset, setDataset] = useState<Dataset | null>(null)
  const [qualityReport, setQualityReport] = useState<QualityReportType | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [stage, setStage] = useState<'upload' | 'preview' | 'clean' | 'download'>('upload')

  const handleFileUpload = async (file: File) => {
    setIsProcessing(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(data?.error || `Upload failed (${response.status} ${response.statusText})`)
      }

      setDataset(data.dataset)
      setQualityReport(data.qualityReport)
      setStage('preview')
    } catch (error) {
      console.error('Upload error:', error)
      alert(error instanceof Error ? error.message : 'Failed to upload file. Please check the file format and try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleCleanDataset = async (cleaningConfig: CleaningConfig) => {
    if (!dataset) return

    setIsProcessing(true)
    try {
      const response = await fetch('/api/clean', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          datasetId: dataset.id,
          dataset,
          cleaningConfig,
        }),
      })

      const data = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(data?.error || `Cleaning failed (${response.status} ${response.statusText})`)
      }

      setDataset(data.cleanedDataset)
      setQualityReport(data.qualityReport)
      setStage('download')
    } catch (error) {
      console.error('Cleaning error:', error)
      alert('Failed to clean dataset. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Welcome and instructions */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div className="flex items-center justify-between gap-6">
          <div className="space-y-4 min-w-0 flex-1">
            <h2 className="text-2xl font-bold text-gray-900">
              Dataset Cleaning Pipeline
            </h2>
            <div className="space-y-2 text-gray-700">
              <p>Upload a CSV or Excel file to:</p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Preview data and basic statistics</li>
                <li>Detect quality issues (missing values, duplicates, etc.)</li>
                <li>Apply configurable cleaning actions</li>
                <li>Download cleaned file with quality report</li>
              </ul>
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mt-4">
                <div className="flex">
                  <div className="ml-3">
                    <p className="text-sm text-yellow-700">
                      <strong>Usage limits:</strong> Max file size {MAX_FILE_SIZE_MB}MB, processing timeout 60 seconds. Large files may use substantial memory.
                      Uploaded data is processed in-memory and not stored permanently by default.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="hidden md:block shrink-0" aria-hidden="true">
            <CleaningBot />
          </div>
        </div>
      </div>

      {/* Progress indicator */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          {[
            { key: 'upload', label: '1. Upload' },
            { key: 'preview', label: '2. Preview' },
            { key: 'clean', label: '3. Clean' },
            { key: 'download', label: '4. Download' },
          ].map((step, index) => (
            <div key={step.key} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  stage === step.key
                    ? 'bg-blue-600 text-white'
                    : dataset
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-400'
                }`}
              >
                {index + 1}
              </div>
              <span className={`ml-2 font-medium ${
                stage === step.key
                  ? 'text-blue-600'
                  : dataset
                    ? 'text-gray-600'
                    : 'text-gray-400'
              }`}>
                {step.label}
              </span>
              {index < 3 && (
                <div className={`w-12 h-0.5 mx-2 ${
                  dataset ? 'bg-blue-100' : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* File upload section */}
      {stage === 'upload' && (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Upload Dataset</h3>
            <p className="text-gray-600 text-sm">
              Supported formats: CSV (.csv), Excel (.xlsx, .xls). Maximum file size: {MAX_FILE_SIZE_MB}MB.
            </p>
            <FileUploader
              onFileUpload={handleFileUpload}
              isProcessing={isProcessing}
            />
          </div>
        </div>
      )}

      {/* Data preview section */}
      {stage === 'preview' && dataset && qualityReport && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Dataset Preview</h3>
            <DataPreview dataset={dataset} qualityReport={qualityReport} />
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quality Report</h3>
            <QualityReport report={qualityReport} />
          </div>

          <div className="flex justify-end space-x-3">
            <button
              onClick={() => setStage('upload')}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Upload Different File
            </button>
            <button
              onClick={() => setStage('clean')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Continue to Cleaning →
            </button>
          </div>
        </div>
      )}

      {/* Cleaning controls section */}
      {stage === 'clean' && dataset && qualityReport && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Configure Cleaning Options</h3>
            <CleaningControls
              dataset={dataset}
              qualityReport={qualityReport}
              onClean={handleCleanDataset}
              isProcessing={isProcessing}
            />
          </div>
        </div>
      )}

      {/* Download section */}
      {stage === 'download' && dataset && (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Download Cleaned Dataset</h3>
          <DownloadButton dataset={dataset} />

          <div className="mt-6 pt-6 border-t border-gray-200">
            <button
              onClick={() => {
                setDataset(null)
                setQualityReport(null)
                setStage('upload')
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Start Over with New File
            </button>
          </div>
        </div>
      )}

      {/* Loading overlay */}
      {isProcessing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 shadow-xl">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="text-gray-700 font-medium">Processing...</span>
            </div>
            <p className="text-gray-500 text-sm mt-2">
              Please wait while we process your dataset.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
