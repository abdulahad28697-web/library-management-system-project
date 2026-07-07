import "dotenv/config";
import { PrismaClient } from "../generated/prisma/index.js";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // -------------------------
  // Categories
  // -------------------------
  const computer = await prisma.category.create({
    data: {
      name: "Computer Science",
      description: "Programming and Software Engineering",
    },
  });

  const fiction = await prisma.category.create({
    data: {
      name: "Fiction",
      description: "Novels and Stories",
    },
  });

  // -------------------------
  // Publishers
  // -------------------------
  const pearson = await prisma.publisher.create({
    data: {
      name: "Pearson",
      email: "info@pearson.com",
      phone: "111-1111111",
    },
  });

  const oreilly = await prisma.publisher.create({
    data: {
      name: "O'Reilly Media",
      email: "contact@oreilly.com",
      phone: "222-2222222",
    },
  });

  // -------------------------
  // Authors
  // -------------------------
  const martin = await prisma.author.create({
    data: {
      name: "Robert C. Martin",
      bio: "Software Engineer and Author",
    },
  });

  const rowling = await prisma.author.create({
    data: {
      name: "J. K. Rowling",
      bio: "British Author",
    },
  });

  // -------------------------
  // Users
  // -------------------------
  const admin = await prisma.user.create({
    data: {
      name: "Admin",
      email: "admin@test.com",
      password: "admin123",
      phone: "03001234567",
      address: "Lahore",
      role: "ADMIN",
    },
  });

  const librarian = await prisma.user.create({
    data: {
      name: "Librarian",
      email: "librarian@test.com",
      password: "library123",
      phone: "03007654321",
      address: "Multan",
      role: "LIBRARIAN",
    },
  });

  const member = await prisma.user.create({
    data: {
      name: "Ali",
      email: "ali@test.com",
      password: "member123",
      phone: "03005555555",
      address: "Dera Ghazi Khan",
      role: "MEMBER",
    },
  });

  // -------------------------
  // Books
  // -------------------------
  const cleanCode = await prisma.book.create({
    data: {
      title: "Clean Code",
      isbn: "9780132350884",
      description: "A Handbook of Agile Software Craftsmanship",
      publicationYear: 2008,
      edition: "1st",
      language: "English",
      totalCopies: 5,
      availableCopies: 5,
      categoryId: computer.id,
      publisherId: pearson.id,
    },
  });

  const harryPotter = await prisma.book.create({
    data: {
      title: "Harry Potter and the Philosopher's Stone",
      isbn: "9780747532743",
      description: "Fantasy Novel",
      publicationYear: 1997,
      edition: "1st",
      language: "English",
      totalCopies: 3,
      availableCopies: 3,
      categoryId: fiction.id,
      publisherId: oreilly.id,
    },
  });

  // -------------------------
  // Book Authors
  // -------------------------
  await prisma.bookAuthor.create({
    data: {
      bookId: cleanCode.id,
      authorId: martin.id,
    },
  });

  await prisma.bookAuthor.create({
    data: {
      bookId: harryPotter.id,
      authorId: rowling.id,
    },
  });

  // -------------------------
  // Borrow Record
  // -------------------------
  await prisma.borrowRecord.create({
    data: {
      userId: member.id,
      bookId: cleanCode.id,
      dueDate: new Date("2026-08-01"),
      status: "BORROWED",
    },
  });

  console.log("Database seeded successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });