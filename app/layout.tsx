import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Cleansy - Dataset Cleaning Pipeline',
  description: 'Upload, inspect, clean and download CSV/Excel datasets with configurable cleaning options',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="font-sans bg-gray-50 text-gray-900 min-h-screen">
        <div className="min-h-screen flex flex-col">
          <header className="bg-white shadow-sm border-b border-gray-200">
            <div className="container mx-auto px-4 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold">C</span>
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900">Cleansy</h1>
                  <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full">
                    Beta
                  </span>
                </div>
                <div className="text-sm text-gray-600">
                  <span className="font-medium">Cleansy • Dataset Cleaning Pipeline</span>
                  <span className="ml-2">•</span>
                  <span className="ml-2">Clean your data with confidence</span>
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 container mx-auto px-4 py-8">
            {children}
          </main>

          <footer className="bg-white border-t border-gray-200 py-6">
            <div className="container mx-auto px-4">
              <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
                <div className="text-gray-600 text-sm">
                  <p>Cleansy • Dataset processing limits apply</p>
                  <p className="text-gray-500 text-xs mt-1">
                    Uploaded files are processed in-memory and not stored permanently by default.
                  </p>
                </div>
                <div className="text-sm text-gray-500 flex items-center space-x-4">
                  <span>Powered by</span>
                  <span className="bg-gray-100 px-2 py-1 rounded">Next.js</span>
                  <span className="bg-gray-100 px-2 py-1 rounded">Supabase</span>
                  <span className="bg-gray-100 px-2 py-1 rounded">Vercel</span>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  )
}
