import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const books = [
    { title: 'Project Hail Mary', author: 'Andy Weir', genres: 'Science Fiction', status: 'want-to-read' },
    { title: 'Dune', author: 'Frank Herbert', genres: 'Science Fiction', status: 'want-to-read' },
    { title: 'The Midnight Library', author: 'Matt Haig', genres: 'Fiction, Fantasy', status: 'want-to-read' },
    { title: 'Atomic Habits', author: 'James Clear', genres: 'Self Help', status: 'want-to-read' },
    { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', genres: 'Psychology, Non-fiction', status: 'want-to-read' },
    { title: 'The Silent Patient', author: 'Alex Michaelides', genres: 'Thriller, Mystery', status: 'want-to-read' },
    { title: 'Educated', author: 'Tara Westover', genres: 'Memoir, Non-fiction', status: 'want-to-read' },
    { title: '1984', author: 'George Orwell', genres: 'Science Fiction, Classic', status: 'want-to-read' },
    { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', genres: 'Classic, Fiction', status: 'want-to-read' },
    { title: 'Sapiens', author: 'Yuval Noah Harari', genres: 'History, Non-fiction', status: 'want-to-read' },
    { title: 'The Alchemist', author: 'Paulo Coelho', genres: 'Fiction, Philosophy', status: 'want-to-read' },
    { title: 'To Kill a Mockingbird', author: 'Harper Lee', genres: 'Classic, Fiction', status: 'want-to-read' },
    { title: 'The Catcher in the Rye', author: 'J.D. Salinger', genres: 'Classic, Fiction', status: 'want-to-read' },
    { title: 'Pride and Prejudice', author: 'Jane Austen', genres: 'Classic, Romance', status: 'want-to-read' },
    { title: 'The Hobbit', author: 'J.R.R. Tolkien', genres: 'Fantasy, Classic', status: 'want-to-read' },
    { title: "Harry Potter and the Sorcerer's Stone", author: 'J.K. Rowling', genres: 'Fantasy, Children', status: 'want-to-read' },
    { title: 'The Lord of the Rings', author: 'J.R.R. Tolkien', genres: 'Fantasy, Classic', status: 'want-to-read' },
    { title: 'The Hunger Games', author: 'Suzanne Collins', genres: 'Science Fiction, Young Adult', status: 'want-to-read' },
    { title: 'The Da Vinci Code', author: 'Dan Brown', genres: 'Thriller, Mystery', status: 'want-to-read' },
    { title: 'Gone Girl', author: 'Gillian Flynn', genres: 'Thriller, Mystery', status: 'want-to-read' },
  ];

  for (const book of books) {
    await prisma.book.upsert({
      where: { title_author: { title: book.title, author: book.author } },
      update: {},
      create: book,
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
