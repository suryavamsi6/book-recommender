import { Book, Recommendation } from './types';
import { prisma } from '@/lib/db';

async function fetchCoverUrl(title: string, author: string): Promise<string | null> {
  try {
    const query = encodeURIComponent(`${title} ${author}`);
    const response = await fetch(`https://openlibrary.org/search.json?q=${query}&limit=1`);
    if (!response.ok) return null;
    const data = await response.json();
    if (data.docs && data.docs.length > 0 && data.docs[0].cover_i) {
      return `https://covers.openlibrary.org/b/id/${data.docs[0].cover_i}-M.jpg`;
    }
  } catch (error) {
    console.error(`Failed to fetch cover for ${title}`, error);
  }
  return null;
}

export async function generateRecommendations(userBooks: Book[]): Promise<Recommendation[]> {
  const userGenres = new Set<string>();
  const userAuthors = new Set<string>();
  const readTitles = new Set<string>();

  // Analyze user preferences
  userBooks.forEach(book => {
    readTitles.add(book.title.toLowerCase());
    if (book.status === 'read' || (book.rating && book.rating >= 4)) {
      if (book.author) userAuthors.add(book.author);
      if (book.genres) book.genres.forEach(g => userGenres.add(g));
    }
  });

  // Fetch candidate books from DB
  const allBooks = await prisma.book.findMany();

  // Score candidate books
  const recommendations = allBooks
    .filter(book => !readTitles.has(book.title.toLowerCase())) // Don't recommend books already read
    .map(book => {
      let score = 0;
      let reason = '';

      // Author match (high weight)
      if (userAuthors.has(book.author)) {
        score += 0.5;
        reason = `Because you like ${book.author}`;
      }

      // Genre match (medium weight)
      const bookGenres = book.genres ? book.genres.split(',').map(g => g.trim()) : [];
      const matchingGenres = bookGenres.filter(g => userGenres.has(g));
      
      if (matchingGenres.length > 0) {
        score += 0.2 * matchingGenres.length;
        if (!reason) reason = `Because you read ${matchingGenres[0]} books`;
      }

      // Random jitter for variety
      score += Math.random() * 0.1;

      if (!reason) reason = 'Recommended based on popular books';

      return {
        ...book,
        status: book.status as 'read' | 'want-to-read' | 'currently-reading',
        genres: bookGenres,
        score,
        reason,
        coverUrl: book.coverUrl || undefined, // Ensure correct type mapping
        rating: book.rating || undefined, // Convert null to undefined
        id: book.id,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5); // Return top 5

  // Fetch covers for recommendations if missing
  const enrichedRecommendations = await Promise.all(recommendations.map(async (rec) => {
    if (!rec.coverUrl && rec.id) {
      const coverUrl = await fetchCoverUrl(rec.title, rec.author);
      if (coverUrl) {
        // Update DB asynchronously
        await prisma.book.update({
          where: { id: rec.id },
          data: { coverUrl },
        });
        return { ...rec, coverUrl };
      }
    }
    return rec;
  }));

  return enrichedRecommendations;
}
