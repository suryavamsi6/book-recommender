export interface Book {
  id?: string;
  title: string;
  author: string;
  rating?: number;
  status: 'read' | 'want-to-read' | 'currently-reading';
  genres?: string[];
  coverUrl?: string;
  publicationYear?: number;
}

export interface Recommendation extends Book {
  reason: string;
  score: number;
}
