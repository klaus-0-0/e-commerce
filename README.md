🛍️ E-Commerce Platform
where admin can upload and manage products and user can add to cart or buy.

🚀 Features
👨‍💼 Admin Features
📊 Admin Dashboard - Manage products and view analytics
🔼 Product Upload - Add new products with images
✏️ Product Management - Edit and delete products
📈 Inventory Tracking - Track product availability

👥 User Features
🛒 Shopping Cart - Add, remove, and manage items
📦 Product Browsing - Browse available products with images
🔐 User Authentication - Secure login/logout system
💳 Buy Now & Add to Cart - Multiple purchase options
📱 Responsive Design - Works on all devices

🛡️ Security Features
JWT Authentication - Secure token-based authentication
Role-Based Access - Separate admin and user permissions
Input Validation - Server-side validation
CORS Protection - Configured for specific origins

🛠️ Tech Stack
Frontend
React - UI framework
Tailwind CSS - Styling
Axios - HTTP client
React Router - Navigation

Backend
Node.js - Runtime environment
Express.js - Web framework
PostgreSQL - Database
Prisma - ORM
JWT - Authentication
Cloudinary - Image storage

External Services
Cloudinary - Image upload and CDN

🔧 API Endpoints
Authentication
POST /api/login - User login
POST /api/signup - User registration

Products
GET /api/items - Get all available products
POST /api/AdminUploadItem - Admin: Upload new product
DELETE /api/items/:id - Admin: Delete product

Cart
GET /api/cart - Get user's cart
POST /api/cart/add - Add item to cart
PUT /api/cart/update - Update cart item quantity
DELETE /api/cart/remove/:id - Remove item from cart

Admin
POST /api/AdminDashboard - Get admin dashboard data
POST /api/AdminUploadItem - Upload new product

🚀 Installation
Prerequisites
Node.js 16+
PostgreSQL
Cloudinary account
npm 

# Backend Setup
cd backend
npm install

# Setup environment variables
# Edit .env with your database, JWT secret, and Cloudinary credentials

# Database setup
npx prisma generate
npx prisma migrate dev --name init

# Start server
node index.js

# Frontend Setup
cd frontend
npm install

# Setup environment
# Edit .config and .env with your API URL and Cloudinary settings

# Start development server
npm run dev

🔐 Security Implementation
Current Security Features
JWT Authentication - Stateless authentication with tokens
Role-Based Access Control - Admin and user permissions
Password Hashing - bcrypt with 12 rounds
Client-Side Validation - Form validation
CORS Protection - Configured for specific origins
Input Sanitization - Basic server-side validation

Image Security
Cloudinary Integration - Secure image uploads
Unsigned Uploads - Safe frontend image uploads
Automatic Optimization - Cloudinary image processing

🚨 Security Considerations & Future Improvements
⚠️ Current Security Gaps
CSRF Protection ❌ Missing
Risk: Cross-Site Request Forgery attacks

XSS Protection ❌ Basic
Risk: Cross-Site Scripting attacks

Rate Limiting ❌ Missing
Risk: Brute force and DDoS attacks

🎯 Future Security Improvements
Implement CSRF and xss tokens for state-changing operations
Implement rate limiting on authentication endpoints

📱 UI/UX Features
Responsive Design - Mobile-first approach
Hover Effects - Smooth transitions and animations
Loading States - Better user feedback
Image Optimization - Fast loading with Cloudinary
Intuitive Navigation - Easy-to-use sidebar and navigation

# future update
need to add if product avaliable or sold-out.
