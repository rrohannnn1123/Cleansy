# Cleansy: Cloud-Based Dataset Cleaning Pipeline

A web application for uploading, cleaning, and downloading CSV/Excel datasets. Built with Next.js, TypeScript, and Supabase.

## Features

- **Upload**: Support for CSV, XLSX, and XLS files
- **Preview**: View dataset structure, row/column counts, and data types
- **Quality Report**: Detect missing values, duplicates, type mismatches, and whitespace issues
- **Cleaning Options**:
  - Remove duplicate rows
  - Handle missing values (keep, drop rows, or fill with median/mode)
  - Trim whitespace from text columns
  - Standardize column names
- **Download**: Export cleaned dataset as CSV or JSON

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS
- **Data Processing**: Papa Parse (CSV), XLSX (Excel)
- **Backend**: Next.js API Routes (serverless)
- **Database & Storage**: Supabase (optional persistence)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Cleansy
```

2. Install dependencies:
```bash
npm install
```

3. Supabase is optional. The core cleaning workflow works without credentials. To enable Supabase storage or persistence, copy `.env.local.example` to `.env.local` and set the values from your Supabase project.

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Supabase Setup (Optional)

If you want to persist files or store job history:

1. Create a Supabase project at [supabase.com](https://supabase.com)

2. Create a private storage bucket named `datasets`:
   - Go to Storage > New Bucket
   - Name: `datasets`
   - Make it private (not public)

3. (Optional) Create a table for job history:
   - Go to SQL Editor
   - Run the schema from `supabase/schema.sql`

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub.

2. Import the repository in Vercel:
   - Go to [vercel.com](https://vercel.com)
   - Add New Project > Import Git Repository

3. Configure environment variables:
   - In Vercel dashboard, go to Settings > Environment Variables
   - Add all variables from your `.env.local`

4. Deploy:
   - Vercel will automatically build and deploy
   - Your app will be available at `https://your-project.vercel.app`

### Environment Variables for Vercel

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key (for server-side only)
```

## Limitations

- **File Size**: Maximum 200MB per file; large files may require substantial memory and can exceed hosting time or memory limits.
- **Execution Time**: 60 seconds (free tier Vercel)
- **Memory**: Limited to Vercel's serverless function memory
- **No Pandas**: Uses JavaScript libraries instead of Python's Pandas for Vercel compatibility

## Project Structure

```
Cleansy/
├── app/
│   ├── api/
│   │   ├── upload/      # File upload endpoint
│   │   ├── clean/       # Dataset cleaning endpoint
│   │   └── download/    # File download endpoint
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Main page
├── components/
│   ├── FileUploader.tsx
│   ├── DataPreview.tsx
│   ├── QualityReport.tsx
│   ├── CleaningControls.tsx
│   └── DownloadButton.tsx
├── lib/
│   ├── supabase.ts      # Supabase client
│   ├── parser.ts        # CSV/Excel parsing
│   ├── quality.ts       # Quality analysis
│   ├── cleaner.ts       # Cleaning functions
│   └── types.ts         # TypeScript types
├── package.json
├── tailwind.config.js
└── next.config.js
```

## License

MIT License - See LICENSE file for details.

## Project Documentation

See the `requirements/` folder for product and technical documentation, including:
- Requirements and features
- System architecture
- Data cleaning methodology
- Testing and evaluation
- Deployment guide
