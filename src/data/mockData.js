export const initialBooks = [
  {
    id: 1,
    title: "The Great Gatsby",
    authorId: 101,
    authorName: "F. Scott Fitzgerald",
    genre: "Fiction",
    rating: 4.5,
    pages: 180,
    publishedYear: 1925,
    coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80",
    description: "A classic novel set in the Jazz Age that tells the story of Jay Gatsby's unrequited love for Daisy Buchanan.",
    availableCopies: 3,
    comments: [
      { id: 1, user: "Sarah M.", text: "A timeless masterpiece about the American dream.", date: "2026-07-20" },
      { id: 2, user: "John D.", text: "Beautiful prose and unforgettable characters.", date: "2026-07-25" }
    ]
  },
  {
    id: 2,
    title: "To Kill a Mockingbird",
    authorId: 102,
    authorName: "Harper Lee",
    genre: "Fiction",
    rating: 4.8,
    pages: 281,
    publishedYear: 1960,
    coverImage: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80",
    description: "The unforgettable novel of a childhood in a sleepy Southern town and the crisis of conscience that rocked it.",
    availableCopies: 5,
    comments: [
      { id: 1, user: "Alice R.", text: "Atticus Finch is one of the greatest literary characters.", date: "2026-07-15" }
    ]
  },
  {
    id: 3,
    title: "Brief Answers to the Big Questions",
    authorId: 103,
    authorName: "Stephen Hawking",
    genre: "Science",
    rating: 4.7,
    pages: 256,
    publishedYear: 2018,
    coverImage: "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80",
    description: "Stephen Hawking's final book addressing the biggest challenges facing humanity and the universe.",
    availableCopies: 2,
    comments: [
      { id: 1, user: "Mark K.", text: "Fascinating insights into cosmology and physics.", date: "2026-07-18" }
    ]
  },
  {
    id: 4,
    title: "Clean Code",
    authorId: 104,
    authorName: "Robert C. Martin",
    genre: "Technology",
    rating: 4.6,
    pages: 464,
    publishedYear: 2008,
    coverImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80",
    description: "A handbook of agile software craftsmanship with practical advice on writing better code.",
    availableCopies: 4,
    comments: [
      { id: 1, user: "David S.", text: "Essential reading for every software developer.", date: "2026-07-28" }
    ]
  },
  {
    id: 5,
    title: "Sapiens: A Brief History of Humankind",
    authorId: 105,
    authorName: "Yuval Noah Harari",
    genre: "History",
    rating: 4.9,
    pages: 443,
    publishedYear: 2014,
    coverImage: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=600&q=80",
    description: "A ground-breaking narrative of humanity's creation and evolution that explores how biology and history have defined us.",
    availableCopies: 1,
    comments: [
      { id: 1, user: "Emma W.", text: "Mind-blowing perspective on human evolution.", date: "2026-07-10" }
    ]
  },
  {
    id: 6,
    title: "The Hobbit",
    authorId: 106,
    authorName: "J.R.R. Tolkien",
    genre: "Fantasy",
    rating: 4.9,
    pages: 310,
    publishedYear: 1937,
    coverImage: "https://images.unsplash.com/photo-1629992101753-56d196c8aced?auto=format&fit=crop&w=600&q=80",
    description: "The enchanting fantasy adventure of Bilbo Baggins as he journeys to reclaim the lost Dwarf Kingdom of Erebor.",
    availableCopies: 6,
    comments: [
      { id: 1, user: "Leo P.", text: "An unforgettable adventure from start to finish.", date: "2026-07-22" }
    ]
  }
];

export const initialAuthors = [
  {
    id: 101,
    name: "F. Scott Fitzgerald",
    genre: "Fiction",
    totalBooks: 12,
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    bio: "Francis Scott Key Fitzgerald was an American novelist, essayist, and short story writer, best known for his novels depicting the flamboyance and excess of the Jazz Age."
  },
  {
    id: 102,
    name: "Harper Lee",
    genre: "Fiction",
    totalBooks: 2,
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
    bio: "Nelle Harper Lee was an American novelist best known for her 1960 novel To Kill a Mockingbird, which won the 1961 Pulitzer Prize."
  },
  {
    id: 103,
    name: "Stephen Hawking",
    genre: "Science",
    totalBooks: 15,
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    bio: "Stephen William Hawking was an English theoretical physicist, cosmologist, and author who was director of research at the Centre for Theoretical Cosmology at the University of Cambridge."
  },
  {
    id: 104,
    name: "Robert C. Martin",
    genre: "Technology",
    totalBooks: 8,
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    bio: "Robert Cecil Martin, colloquially known as Uncle Bob, is an American software engineer, instructor, and author best known for developing the Agile Software Development principles."
  },
  {
    id: 105,
    name: "Yuval Noah Harari",
    genre: "History",
    totalBooks: 6,
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80",
    bio: "Yuval Noah Harari is an Israeli public intellectual, historian and a professor in the Department of History at the Hebrew University of Jerusalem."
  },
  {
    id: 106,
    name: "J.R.R. Tolkien",
    genre: "Fantasy",
    totalBooks: 20,
    image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80",
    bio: "John Ronald Reuel Tolkien was an English writer, poet, philologist, and academic, best known as the author of the high fantasy works The Hobbit and The Lord of the Rings."
  }
];

export const initialReservations = [
  {
    id: "RES-1001",
    bookId: 1,
    bookTitle: "The Great Gatsby",
    bookCover: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80",
    reserveDate: "2026-08-01",
    returnDate: "2026-08-15",
    status: "Active"
  },
  {
    id: "RES-1002",
    bookId: 4,
    bookTitle: "Clean Code",
    bookCover: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80",
    reserveDate: "2026-07-28",
    returnDate: "2026-08-11",
    status: "Active"
  }
];
