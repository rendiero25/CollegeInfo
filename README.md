# College Info Website

A comprehensive platform to explore universities, scholarships, and educational resources. Built with React and Firebase.

## Features

- **University Exploration**: Browse and search through various universities
- **Scholarship Database**: Find scholarships that match your profile
- **Major Information**: Research different majors and their requirements
- **Student Dashboard**: Track your college application progress
- **Parent Dashboard**: Monitor and support your child's college journey
- **Admin Panel**: Manage website content and user interactions
- **Live Chat Support**: Get help from administrators through integrated chat

## Tech Stack

- **Frontend**: React 19, Tailwind CSS, Chart.js
- **Backend**: Firebase (Authentication, Firestore, Storage)
- **Build Tool**: Vite 6.3
- **Routing**: React Router 7.6
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js (v18+)
- npm

### Installation

```bash
# Clone the repository
git clone [repository-url]

# Navigate to project directory
cd collegeinfo-website

# Install dependencies
npm install

# Start development server
npm run dev
```

### Environment Variables

Create a `.env` file in the root directory with the following variables:

```
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## Deployment

This project is configured for deployment on Vercel. The `vercel.json` file contains all necessary configuration for proper SPA routing.

### Important Deployment Notes

- The application uses HashRouter for reliable client-side routing
- Firebase configuration is loaded from environment variables
- Ensure Firebase security rules are properly configured

## License

This project is proprietary and confidential.
