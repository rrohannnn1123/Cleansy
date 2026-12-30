'use client'

import { useState, useRef } from 'react'
import { MAX_FILE_SIZE_BYTES, MAX_FILE_SIZE_MB } from '@/lib/constants'

interface FileUploaderProps {
  onFileUpload: (file: File) => void
  isProcessing: boolean
}

export default function FileUploader({ onFileUpload, isProcessing }: FileUploaderProps) {
  const [dragOver, setDragOver] = useState(false)
  const [fileError, setFileError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const uploadFile = (file: File) => {
    setFileError(null)
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFileError(`File is larger than the ${MAX_FILE_SIZE_MB}MB limit.`)
      return
    }
    onFileUpload(file)
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      uploadFile(file)
      event.target.value = ''
    }
  }

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragOver(false)

    const file = event.dataTransfer.files[0]
    if (file) {
      uploadFile(file)
    }
  }

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => {
    setDragOver(false)
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="space-y-6">
      <div
        className={`file-upload-area ${dragOver ? 'drag-over' : ''} p-8 cursor-pointer transition-all duration-200`}
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>

          <div className="text-center space-y-2">
            <h4 className="text-lg font-medium text-gray-900">
              {dragOver ? 'Drop your file here' : 'Upload dataset file'}
            </h4>
            <p className="text-gray-600 text-sm">
              Drag and drop your CSV or Excel file here, or click to browse
            </p>
            <p className="text-gray-500 text-xs">
              Maximum file size: {MAX_FILE_SIZE_MB}MB
            </p>
            {fileError && <p role="alert" className="text-sm text-red-600">{fileError}</p>}
          </div>

          <button
            type="button"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            onClick={(e) => {
              e.stopPropagation()
              handleClick()
            }}
          >
            Select File
          </button>
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={handleFileSelect}
        accept=".csv,.xlsx,.xls"
        disabled={isProcessing}
      />

      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <div className="space-y-3">
          <div className="flex items-center">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
            <span className="text-sm text-gray-700">Supported formats</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {['CSV (.csv)', 'Excel (.xlsx)', 'Excel (.xls)'].map((format) => (
              <div key={format} className="bg-white border border-gray-200 rounded px-3 py-2 text-center">
                <span className="text-xs font-medium text-gray-700">{format}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {isProcessing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 shadow-xl">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="text-gray-700 font-medium">Uploading file...</span>
            </div>
            <p className="text-gray-500 text-sm mt-2">
              Please wait while we validate and process your file.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
