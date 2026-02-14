# My Library - Frontend

Modern Next.js frontend for the My Library application.

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **TanStack Query** - Data fetching and caching
- **Zustand** - State management
- **Next Themes** - Dark mode support
- **Lucide React** - Icon library
- **Sonner** - Toast notifications

## Prerequisites

- Node.js 18+ and npm
- Backend API running (see backend README)

## Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.local.example .env.local
```

## Environment Configuration

Edit `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## Running the Application

```bash
# Development mode
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

The application will be available at `http://localhost:3000`

## Project Structure

```
frontend/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── login/             # Login page
│   │   ├── signup/            # Signup page
│   │   ├── dashboard/         # Dashboard with stats
│   │   ├── books/             # Books listing and detail
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home page
│   │   ├── providers.tsx      # Global providers
│   │   └── globals.css        # Global styles
│   ├── components/
│   │   ├── ui/                # Reusable UI components
│   │   ├── auth/              # Auth components
│   │   ├── books/             # Book components
│   │   └── dashboard/         # Dashboard components
│   ├── lib/
│   │   ├── api.ts             # Axios client with interceptors
│   │   └── utils.ts           # Utility functions
│   ├── store/
│   │   └── auth.ts            # Auth state (Zustand)
│   ├── types/
│   │   └── index.ts           # TypeScript types
│   └── hooks/                 # Custom React hooks
├── public/                     # Static assets
├── next.config.js             # Next.js configuration
├── tailwind.config.ts         # Tailwind configuration
└── package.json
```

## Features

### Authentication
- Login with email and password
- Signup with email, password, and optional name
- Automatic token refresh
- Protected routes
- Logout functionality

### Dashboard
- Reading statistics overview
- Book counts by status
- Reading progress visualization
- Genre distribution
- Recently updated books

### Book Management
- View all books in grid layout
- Search by title, author, or ISBN
- Filter by status (Reading, Completed, Want to Read)
- Add new books manually
- Edit book details
- Delete books
- View detailed book information

### Book Details
- Full book information display
- Reading progress tracking
- Add and view personal notes
- Rate books (1-5 stars)
- Write reviews
- Edit book details

### UI/UX
- Responsive design (mobile, tablet, desktop)
- Dark mode / Light mode toggle
- Beautiful gradients and animations
- Toast notifications for user feedback
- Loading states
- Error handling

## Components

### UI Components
- `Button` - Styled button with variants
- `Input` - Form input field
- `Label` - Form label
- `Textarea` - Multi-line text input
- `Select` - Dropdown select
- `Card` - Container component

### Feature Components
- `Navbar` - Navigation bar with theme toggle
- `AddBookModal` - Modal for adding books
- `EditBookModal` - Modal for editing books
- `AddNoteModal` - Modal for adding notes
- `AddRatingModal` - Modal for rating books
- `UpdateProgressModal` - Modal for updating progress

## State Management

### Zustand Store (Auth)
```typescript
{
  user: User | null,
  isAuthenticated: boolean,
  setUser: (user: User | null) => void,
  logout: () => void
}
```

### TanStack Query
- Automatic caching and revalidation
- Query keys for data organization
- Optimistic updates
- Error handling

## API Integration

### Axios Client
- Base URL configuration
- Automatic token injection
- Token refresh on 401
- Request/response interceptors

### API Functions
All API calls use the configured axios instance:

```typescript
import { api } from '@/lib/api';

// Example
const response = await api.get('/books');
const books = response.data;
```

## Routing

### Public Routes
- `/login` - Login page
- `/signup` - Signup page

### Protected Routes
- `/` - Redirects to dashboard
- `/dashboard` - User dashboard
- `/books` - Books listing
- `/books/[id]` - Book detail page

## Styling

### Tailwind CSS
- Utility-first approach
- Custom color scheme
- Dark mode support via CSS variables
- Responsive breakpoints

### CSS Variables
```css
--background
--foreground
--primary
--secondary
--accent
--muted
--destructive
--border
```

## Forms & Validation

### React Hook Form + Zod
```typescript
const schema = z.object({
  title: z.string().min(1, 'Required'),
  author: z.string().min(1, 'Required'),
});

const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(schema),
});
```

## Dark Mode

Implemented using `next-themes`:
```typescript
const { theme, setTheme } = useTheme();
setTheme('dark' | 'light' | 'system');
```

## Image Optimization

Using Next.js Image component:
```typescript
<Image
  src={coverImage}
  alt={title}
  fill
  className="object-cover"
  sizes="(max-width: 768px) 100vw, 33vw"
/>
```

## Building for Production

```bash
# Build the application
npm run build

# The build output will be in .next/
# Run with:
npm start
```

## Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Import repository in Vercel
3. Set environment variables
4. Deploy

### Other Platforms
1. Build the application: `npm run build`
2. Set `NEXT_PUBLIC_API_URL` environment variable
3. Deploy the `.next` directory
4. Start with `npm start`

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance

- Code splitting with Next.js
- Lazy loading of components
- Image optimization
- React Query caching
- CSS-in-JS with Tailwind

## License

ISC
