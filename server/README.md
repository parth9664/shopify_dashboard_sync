# Shopify Server

A Node.js Express server for managing Shopify products and webhooks with MongoDB integration.

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- MongoDB (local or MongoDB Atlas cloud database)

### Installation

1. **Clone the repository** (if not already done)

   ```bash
   git clone <repository-url>
   cd server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/shopify-server
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/shopify-server

# Shopify Configuration
SHOPIFY_API_KEY=your_shopify_api_key
SHOPIFY_API_SECRET=your_shopify_api_secret
SHOPIFY_WEBHOOK_SECRET=your_shopify_webhook_secret

```

## How to Run the Project

### Development Mode

Run the server with auto-reload on file changes (using nodemon):

```bash
npm run dev
```

The server will start and watch for file changes. It will automatically restart when you modify any files.

### Production Mode

Run the server in production:

```bash
npm start
```

The server will start on the port specified in your `.env` file (default: 3000).

## Project Structure

```
src/
├── index.js                 # Application entry point
├── router.js               # Main route configuration
├── config/
│   └── db.js              # Database connection setup
├── controllers/
│   ├── productController.js # Product request handlers
│   └── webhookController.js # Webhook request handlers
├── middleware/
│   ├── errorHandler.js     # Global error handling middleware
│   └── validateWebhook.js  # Shopify webhook validation
├── models/
│   └── Product.js          # MongoDB Product schema
├── routes/
│   ├── productRoutes.js    # Product API endpoints
│   └── webhookRoutes.js    # Webhook endpoints
├── services/
│   ├── productService.js   # Product business logic
│   └── shopifyService.js   # Shopify API integration
└── utils/
    ├── AppError.js         # Custom error class
    └── constants.js        # Application constants
```

## Available Scripts

- `npm start` - Run the server in production mode
- `npm run dev` - Run the server in development mode with auto-reload

## Dependencies

- **express** - Web framework
- **mongoose** - MongoDB object modeling
- **cors** - Cross-Origin Resource Sharing
- **dotenv** - Environment variable management
- **axios** - HTTP client
- **crypto** - Cryptographic functions (for webhook validation)
- **nodemon** - Development tool for auto-reload
