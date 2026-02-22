import { parse } from 'csv-parse/sync';
import { Book } from './types';

export function parseHardcoverExport(csvContent: string): Book[] {
  try {
    const records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    return records.map((record: any) => ({
      title: record['Title'] || record['Name'] || 'Unknown Title',
      author: record['Author'] || 'Unknown Author',
      rating: record['My Rating'] ? parseFloat(record['My Rating']) : undefined,
      status: mapStatus(record['Status']),
      genres: record['Genre'] ? record['Genre'].split(',').map((g: string) => g.trim()) : [],
      publicationYear: record['Year Published'] ? parseInt(record['Year Published']) : undefined,
    }));
  } catch (error) {
    console.error('Error parsing CSV:', error);
    return [];
  }
}

function mapStatus(status: string): 'read' | 'want-to-read' | 'currently-reading' {
  const normalized = status?.toLowerCase() || '';
  if (normalized.includes('read') && !normalized.includes('want')) return 'read';
  if (normalized.includes('want')) return 'want-to-read';
  if (normalized.includes('current')) return 'currently-reading';
  return 'read'; // Default
}
