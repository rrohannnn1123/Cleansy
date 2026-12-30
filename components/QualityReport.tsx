'use client'

import { QualityReport } from '@/lib/types'

interface QualityReportProps {
  report: QualityReport
}

export default function QualityReportComponent({ report }: QualityReportProps) {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getIssueIcon = (type: string) => {
    switch (type) {
      case 'missing': return '❓'
      case 'duplicate': return '🔁'
      case 'type_mismatch': return '🔧'
      case 'whitespace': return '␣'
      case 'outlier': return '📊'
      default: return 'ℹ️'
    }
  }

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
        <h4 className="font-medium text-gray-900 mb-4">Quality Summary</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <p className="text-sm text-gray-600">Dataset Health</p>
            <div className="flex items-center mt-2">
              <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2">
                <div
                  className={`h-2 rounded-full ${
                    report.issues.length === 0 ? 'bg-green-500' :
                    report.issues.some(i => i.severity === 'high') ? 'bg-red-500' :
                    'bg-yellow-500'
                  }`}
                  style={{ width: `${Math.max(10, 100 - (report.issues.length * 10))}%` }}
                />
              </div>
              <span className={`text-sm font-medium ${
                report.issues.length === 0 ? 'text-green-600' :
                report.issues.some(i => i.severity === 'high') ? 'text-red-600' :
                'text-yellow-600'
              }`}>
                {report.issues.length === 0 ? 'Excellent' :
                 report.issues.some(i => i.severity === 'high') ? 'Needs Attention' : 'Good'}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <p className="text-sm text-gray-600">Issues Found</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{report.issues.length}</p>
            <div className="flex items-center space-x-2 mt-2">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span className="text-xs text-gray-600">
                {report.issues.filter(i => i.severity === 'high').length} high priority
              </span>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <p className="text-sm text-gray-600">Missing Data</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {report.summary.missingCells.toLocaleString()}
            </p>
            <p className="text-xs text-gray-600 mt-1">
              {((report.summary.missingCells / report.summary.totalCells) * 100).toFixed(1)}% of all cells
            </p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <p className="text-sm text-gray-600">Data Quality</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {(((report.summary.totalCells - report.summary.missingCells) / report.summary.totalCells) * 100).toFixed(0)}%
            </p>
            <p className="text-xs text-gray-600 mt-1">Complete cells</p>
          </div>
        </div>
      </div>

      {/* Issues list */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h4 className="font-medium text-gray-900">Detected Issues</h4>
          {report.issues.length === 0 ? (
            <p className="text-green-600 text-sm mt-2">🎉 No quality issues detected in your dataset!</p>
          ) : (
            <p className="text-gray-600 text-sm mt-1">
              Found {report.issues.length} potential data quality issues to review
            </p>
          )}
        </div>

        {report.issues.length > 0 && (
          <div className="divide-y divide-gray-200">
            {report.issues.map((issue, index) => (
              <div key={index} className="p-4 hover:bg-gray-50">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 text-xl">
                    {getIssueIcon(issue.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <h5 className="font-medium text-gray-900">
                          {issue.type === 'missing' && 'Missing Values'}
                          {issue.type === 'duplicate' && 'Duplicate Rows'}
                          {issue.type === 'type_mismatch' && 'Type Mismatch'}
                          {issue.type === 'whitespace' && 'Whitespace Issues'}
                          {issue.type === 'outlier' && 'Potential Outliers'}
                        </h5>
                        <p className="text-sm text-gray-600 mt-1">{issue.description}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(issue.severity)}`}>
                        {issue.severity.toUpperCase()}
                      </span>
                    </div>

                    {issue.count !== undefined && (
                      <div className="mt-2 flex items-center space-x-2">
                        <span className="text-xs text-gray-500">Affected: {issue.count} items</span>
                        {issue.columns && issue.columns.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {issue.columns.slice(0, 3).map((col, i) => (
                              <span key={i} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                                {col}
                              </span>
                            ))}
                            {issue.columns.length > 3 && (
                              <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                                +{issue.columns.length - 3} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Suggestions */}
      {report.suggestions.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-5">
          <div className="flex items-center mb-3">
            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-2">
              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h4 className="font-medium text-gray-900">Recommended Actions</h4>
          </div>
          <ul className="space-y-2">
            {report.suggestions.map((suggestion, index) => (
              <li key={index} className="flex items-start space-x-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span className="text-gray-700 text-sm">{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Limitations note */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.342 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <div className="ml-3">
            <h5 className="text-sm font-medium text-yellow-800">Limitations of this analysis</h5>
            <div className="mt-2 text-sm text-yellow-700">
              <ul className="list-disc list-inside space-y-1">
                <li>Basic detection only - domain-specific validation is not performed</li>
                <li>Date format detection is limited to common patterns</li>
                <li>Statistical outliers are not detected automatically</li>
                <li>Column type inference may not be accurate for mixed data</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}