# My Library - Backend API

NestJS backend API for the My Library application.

## Tech Stack

- **NestJS 10** - Progressive Node.js framework
- **TypeScript** - Type-safe JavaScript
- **PostgreSQL** - Relational database
- **Prisma ORM** - Modern database toolkit
- **JWT** - Authentication
- **Passport.js** - Authentication middleware
- **Cloudinary** - Image storage
- **Helmet** - Security headers
- **Throttler** - Rate limiting

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Cloudinary account (optional, for image uploads)

## Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env
```

## Environment Configuration

Edit `.env` with your configuration:

```env
# Required
DATABASE_URL="postgresql://username:password@localhost:5432/my_library"
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_SECRET="your-refresh-token-secret"

# Optional
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
GOOGLE_BOOKS_API_KEY="your-google-books-api-key"

# Configuration
PORT=3001
NODE_ENV="development"
FRONTEND_URL="http://localhost:3000"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
```

## Database Setup

```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database (optional - creates demo user)
npm run prisma:seed

# Open Prisma Studio (database GUI)
npm run prisma:studio
```

## Running the Application

```bash
# Development mode (watch)
npm run start:dev

# Production mode
npm run build
npm run start:prod

# Debug mode
npm run start:debug
```

The API will be available at `http://localhost:3001/api`

## Project Structure

```
backend/
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Seed data
├── src/
│   ├── auth/              # Authentication module
│   │   ├── dto/          # Data transfer objects
│   │   ├── guards/       # Auth guards
│   │   ├── strategies/   # Passport strategies
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   └── auth.module.ts
│   ├── users/             # Users module
│   ├── books/             # Books module
│   ├── notes/             # Notes module
│   ├── ratings/           # Ratings module
│   ├── reading-progress/  # Progress tracking
│   ├── external-api/      # Google Books integration
│   ├── prisma/            # Prisma service
│   ├── app.module.ts      # Root module
│   └── main.ts            # Application entry
└── package.json
```

## API Endpoints

### Health Check
- `GET /api` - API information
- `GET /api/health` - Health check

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout (requires auth)
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/request-password-reset` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `GET /api/auth/me` - Get current user (requires auth)

### Books
- `GET /api/books` - Get all books (with filters)
- `GET /api/books/:id` - Get single book
- `POST /api/books` - Create book
- `PUT /api/books/:id` - Update book
- `DELETE /api/books/:id` - Delete book
- `GET /api/books/stats` - Get statistics
- `POST /api/books/upload` - Upload cover image

### Reading Progress
- `GET /api/reading-progress` - Get all progress
- `GET /api/reading-progress/:bookId` - Get book progress
- `PUT /api/reading-progress/:bookId` - Update progress

### Notes
- `GET /api/notes` - Get all notes
- `GET /api/notes/:id` - Get single note
- `POST /api/notes/book/:bookId` - Create note
- `PUT /api/notes/:id` - Update note
- `DELETE /api/notes/:id` - Delete note

### Ratings
- `GET /api/ratings` - Get all ratings
- `GET /api/ratings/book/:bookId` - Get book rating
- `POST /api/ratings/book/:bookId` - Create/update rating
- `DELETE /api/ratings/book/:bookId` - Delete rating

### External API
- `GET /api/external/search?q={query}` - Search Google Books
- `GET /api/external/isbn?isbn={isbn}` - Get book by ISBN

## Authentication

The API uses JWT tokens for authentication:

1. **Login/Signup** returns:
   - `accessToken` - Short-lived (15 min)
   - `refreshToken` - Long-lived (7 days)

2. **Protected routes** require:
   ```
   Authorization: Bearer {accessToken}
   ```

3. **Token refresh**:
   - Use `/api/auth/refresh` with refresh token
   - Returns new access and refresh tokens

## Database Models

### User
- `id` (UUID)
- `email` (unique)
- `password` (hashed)
- `name` (optional)
- `role` (USER, ADMIN)

### Book
- `id` (UUID)
- `title`
- `author`
- `isbn` (optional)
- `genre` (optional)
- `description` (optional)
- `coverImage` (URL)
- `totalPages`
- `status` (READING, COMPLETED, WANT_TO_READ)
- `userId` (foreign key)

### ReadingProgress
- `id` (UUID)
- `userId` (foreign key)
- `bookId` (foreign key)
- `pagesRead`
- `percentage` (auto-calculated)
- `lastRead` (timestamp)

### Note
- `id` (UUID)
- `userId` (foreign key)
- `bookId` (foreign key)
- `content`
- `page` (optional)

### Rating
- `id` (UUID)
- `userId` (foreign key)
- `bookId` (foreign key, unique)
- `stars` (1-5)
- `review` (optional)

## Security Features

- **JWT Authentication** - Secure token-based auth
- **Password Hashing** - bcrypt with salt rounds
- **Helmet** - Security headers
- **Throttling** - 100 requests per minute
- **CORS** - Configured for frontend URL
- **Input Validation** - class-validator DTOs
- **SQL Injection Protection** - Prisma ORM

## Error Handling

The API returns standardized error responses:

```json
{
  "statusCode": 400,
  "message": "Error message",
  "error": "Bad Request"
}
```

Common status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Deployment

1. Set up production database
2. Configure environment variables
3. Build the application:
   ```bash
   npm run build
   ```
4. Run migrations:
   ```bash
   npm run prisma:migrate
   ```
5. Start the server:
   ```bash
   npm run start:prod
   ```

## License

ISC
