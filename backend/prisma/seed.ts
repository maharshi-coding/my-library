import { PrismaClient, BookStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create demo user
  const hashedPassword = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'demo@mylibrary.com' },
    update: {},
    create: {
      email: 'demo@mylibrary.com',
      password: hashedPassword,
      name: 'Demo User',
    },
  });

  console.log('✅ Created demo user:', user.email);

  // Create genres
  const genres = [
    'Fiction',
    'Non-Fiction',
    'Science Fiction',
    'Fantasy',
    'Mystery',
    'Thriller',
    'Romance',
    'Biography',
    'History',
    'Self-Help',
  ];

  const createdGenres = [];
  for (const genreName of genres) {
    const genre = await prisma.genre.upsert({
      where: { name: genreName },
      update: {},
      create: { name: genreName },
    });
    createdGenres.push(genre);
  }

  console.log('✅ Created genres');

  // Get specific genres
  const fictionGenre = createdGenres.find(g => g.name === 'Fiction');
  const sciFiGenre = createdGenres.find(g => g.name === 'Science Fiction');
  const fantasyGenre = createdGenres.find(g => g.name === 'Fantasy');

  // Create sample books
  const books = [
    {
      title: '1984',
      author: 'George Orwell',
      isbn: '9780451524935',
      description: 'A dystopian social science fiction novel and cautionary tale about the dangers of totalitarianism.',
      totalPages: 328,
      status: BookStatus.COMPLETED,
      rating: 5,
      userId: user.id,
      genreId: fictionGenre?.id,
      publishedDate: '1949',
      publisher: 'Secker & Warburg',
      language: 'en',
    },
    {
      title: 'The Hobbit',
      author: 'J.R.R. Tolkien',
      isbn: '9780547928227',
      description: "Bilbo Baggins enjoys a comfortable, unambitious life, rarely traveling farther than the pantry of his hobbit-hole in Bag End.",
      totalPages: 310,
      status: BookStatus.READING,
      rating: 5,
      userId: user.id,
      genreId: fantasyGenre?.id,
      publishedDate: '1937',
      publisher: 'Allen & Unwin',
      language: 'en',
    },
    {
      title: 'Dune',
      author: 'Frank Herbert',
      isbn: '9780441013593',
      description: 'Set in the distant future amidst a feudal interstellar society, Dune tells the story of young Paul Atreides.',
      totalPages: 688,
      status: BookStatus.WANT_TO_READ,
      rating: null,
      userId: user.id,
      genreId: sciFiGenre?.id,
      publishedDate: '1965',
      publisher: 'Chilton Books',
      language: 'en',
    },
    {
      title: 'To Kill a Mockingbird',
      author: 'Harper Lee',
      isbn: '9780061120084',
      description: 'The unforgettable novel of a childhood in a sleepy Southern town and the crisis of conscience that rocked it.',
      totalPages: 324,
      status: BookStatus.COMPLETED,
      rating: 5,
      userId: user.id,
      genreId: fictionGenre?.id,
      publishedDate: '1960',
      publisher: 'J. B. Lippincott & Co.',
      language: 'en',
    },
    {
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      isbn: '9780743273565',
      description: 'A story of the mysteriously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan.',
      totalPages: 180,
      status: BookStatus.COMPLETED,
      rating: 4,
      userId: user.id,
      genreId: fictionGenre?.id,
      publishedDate: '1925',
      publisher: 'Charles Scribner\'s Sons',
      language: 'en',
    },
  ];

  for (const bookData of books) {
    const book = await prisma.book.create({
      data: bookData,
    });

    console.log(`✅ Created book: ${book.title}`);

    // Add reading progress for books being read
    if (bookData.status === BookStatus.READING) {
      await prisma.readingProgress.create({
        data: {
          bookId: book.id,
          pagesRead: 150,
        },
      });
      console.log(`   Added reading progress for ${book.title}`);
    }

    // Add notes for completed books
    if (bookData.status === BookStatus.COMPLETED) {
      await prisma.note.create({
        data: {
          bookId: book.id,
          content: 'A masterpiece! Highly recommended.',
          page: 100,
        },
      });
      console.log(`   Added note for ${book.title}`);
    }
  }

  console.log('\n📚 Seed data created successfully!');
  console.log('\n🔑 Demo account credentials:');
  console.log('   Email: demo@mylibrary.com');
  console.log('   Password: password123');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
