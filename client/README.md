# Shopify Client

A modern React-based client application for managing and synchronizing Shopify product inventory with price conflict resolution and real-time sync status monitoring.

## Features

- Product inventory management and display
- Price conflict detection and resolution
- Real-time product synchronization with Shopify
- Product statistics and analytics dashboard
- Responsive UI built with Tailwind CSS

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn package manager

### Installation

1. Clone the repository and navigate to the client directory:

   ```bash
   cd d:\shopify\client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Environment Variables

Create a `.env` file in the root directory of the project with the following variable:

```env
VITE_API_BASE_URL=http://localhost:5000
```

## How to Run the Project

### Development Server

Start the development server with hot module reloading:

```bash
npm run dev
```

The application will be available at `http://localhost:5173` (or the next available port).

### Production Build

Build the application for production:

```bash
npm run build
```

This creates an optimized build in the `dist/` directory.

### Preview Production Build

Preview the production build locally:

```bash
npm run preview
```

### Linting

Check code quality with ESLint:

```bash
npm run lint
```

## Project Structure

```
src/
├── main.jsx              # Entry point
├── App.jsx              # Root component
├── App.css              # Global styles
├── index.css            # Base styles
├── api/
│   └── products.js      # API endpoints for product management
├── components/          # Reusable React components
│   ├── ConflictModal.jsx
│   ├── ProductTable.jsx
│   ├── StatsKpi.jsx
│   └── SyncStatusBadge.jsx
├── pages/
│   └── Dashboard.jsx    # Main dashboard page
└── assets/              # Static assets
```

## Technology Stack

- **React** - UI framework
- **Vite** - Build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client for API requests
- **Lucide React** - Icon library
- **ESLint** - Code quality tool

## Available Scripts

| Command           | Description              |
| ----------------- | ------------------------ |
| `npm run dev`     | Start development server |
| `npm run build`   | Build for production     |
| `npm run preview` | Preview production build |
| `npm run lint`    | Run ESLint               |

## Getting Started

1. Install dependencies: `npm install`
2. Create `.env` file with API configuration
3. Start the dev server: `npm run dev`
4. Open your browser and navigate to the URL shown in the terminal
5. Ensure the backend API is running on the configured `VITE_API_BASE_URL`

