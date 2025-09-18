# Recruiting Tracker

A simple application to track job applications, built with Next.js, TypeScript, and Prisma.

## Features

- Track job applications with status, dates, and notes
- Visualize application status with charts
- Add, edit, and delete job applications
- Responsive design with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js, React, TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL with Prisma ORM
- **Deployment**: Vercel (recommended)

## Getting Started

1. Clone the repository:
   \```bash
   git clone <repository-url>
   cd recruiting-tracker
   \```

2. Install dependencies:
   \```bash
   npm install
   \```

3. Set up the database:
    - Create a PostgreSQL database
    - Update the `DATABASE_URL` in `.env` with your database connection string
    - Run migrations:
      \```bash
     npx prisma migrate dev --name init
     \```

4. Start the development server:
   \```bash
   npm run dev
   \```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

- `components/` - React components
- `pages/` - Next.js pages and API routes
- `lib/` - Utility functions and database connection
- `prisma/` - Prisma schema and migrations
- `models/` - TypeScript type definitions
- `styles/` - Global styles and Tailwind configuration

## Database Schema

The application uses four main models:
- `Recruiter` - Information about recruiters
- `Company` - Company details
- `JobApplication` - Job application details
- `ApplicationStage` - Stages of the application process

## Deployment

To deploy on Vercel:

1. Push your code to a Git repository
2. Create a new project on Vercel
3. Connect your repository
4. Add your `DATABASE_URL` as an environment variable in Vercel
5. Deploy!

## Learn More

To learn more about the technologies used:

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)