import { Book, Recommendation } from './types';

// A small mock database of books to recommend from
const BOOK_DATABASE: Book[] = [
  { title: 'Project Hail Mary', author: 'Andy Weir', genres: ['Science Fiction'], status: 'want-to-read' },
  { title: 'Dune', author: 'Frank Herbert', genres: ['Science Fiction'], status: 'want-to-read' },
  { title: 'The Midnight Library', author: 'Matt Haig', genres: ['Fiction', 'Fantasy'], status: 'want-to-read' },
  { title: 'Atomic Habits', author: 'James Clear', genres: ['Self Help'], status: 'want-to-read' },
  { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', genres: ['Psychology', 'Non-fiction'], status: 'want-to-read' },
  { title: 'The Silent Patient', author: 'Alex Michaelides', genres: ['Thriller', 'Mystery'], status: 'want-to-read' },
  { title: 'Educated', author: 'Tara Westover', genres: ['Memoir', 'Non-fiction'], status: 'want-to-read' },
  { title: '1984', author: 'George Orwell', genres: ['Science Fiction', 'Classic'], status: 'want-to-read' },
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', genres: ['Classic', 'Fiction'], status: 'want-to-read' },
  { title: 'Sapiens', author: 'Yuval Noah Harari', genres: ['History', 'Non-fiction'], status: 'want-to-read' },
];

export function generateRecommendations(userBooks: Book[]): Recommendation[] {
  const userGenres = new Set<string>();
  const userAuthors = new Set<string>();
  const readTitles = new Set<string>();

  // Analyze user preferences
  userBooks.forEach(book => {
    readTitles.add(book.title.toLowerCase());
    if (book.status === 'read' || book.rating && book.rating >= 4) {
      if (book.author) userAuthors.add(book.author);
      if (book.genres) book.genres.forEach(g => userGenres.add(g));
    }
  });

  // Score candidate books
  const recommendations: Recommendation[] = BOOK_DATABASE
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
      const matchingGenres = book.genres?.filter(g => userGenres.has(g)) || [];
      if (matchingGenres.length > 0) {
        score += 0.2 * matchingGenres.length;
        if (!reason) reason = `Because you read ${matchingGenres[0]} books`;
      }

      // Random jitter for variety
      score += Math.random() * 0.1;

      if (!reason) reason = 'Recommended based on popular books';

      return { ...book, score, reason };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5); // Return top 5

  return recommendations;
}
