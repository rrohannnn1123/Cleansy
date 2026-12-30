export type CellValue = string | number | boolean | null | undefined
export type DataRow = Record<string, CellValue>

export interface Dataset {
  id: string;
  name: string;
  size: number;
  uploadedAt: string;
  rowCount: number;
  columnCount: number;
  columns: ColumnInfo[];
  previewData: CellValue[][];
  data: DataRow[];
  columnsList: string[];
}

export interface ColumnInfo {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'unknown';
  missingCount: number;
  uniqueCount: number;
  sampleValues: CellValue[];
}

export interface QualityReport {
  summary: QualitySummary;
  issues: QualityIssue[];
  suggestions: string[];
}

export interface QualitySummary {
  totalRows: number;
  totalColumns: number;
  totalCells: number;
  missingCells: number;
  duplicateRows: number;
  typeIssues: number;
}

export interface QualityIssue {
  type: 'missing' | 'duplicate' | 'type_mismatch' | 'whitespace' | 'outlier';
  severity: 'low' | 'medium' | 'high';
  description: string;
  count?: number;
  columns?: string[];
  rows?: number[];
}

export interface CleaningConfig {
  handleMissingValues: 'keep' | 'drop' | 'fill';
  removeDuplicates: boolean;
  trimWhitespace: boolean;
  standardizeColumnNames: boolean;
  dateColumns?: string[];
  fillValues?: {
    [column: string]: string | number;
  };
}

export interface CleaningResult {
  data: DataRow[];
  columns: string[];
  stats: {
    rowsRemoved: number;
    rowsChanged: number;
    cellsFilled: number;
    columnsRenamed: number;
    duplicateRowsRemoved: number;
    executionTime: number;
  };
}

export interface CleaningJob {
  id: string;
  userId?: string;
  originalFile: string;
  cleanedFile: string;
  reportFile: string;
  config: CleaningConfig;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: string;
  completedAt?: string;
  error?: string;
}
