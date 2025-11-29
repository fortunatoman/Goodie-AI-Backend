# Goodie AI Backend

Backend API for Goodie AI application with Supabase integration.

## 🚀 Features

- ✅ User Authentication (Register, Login, Logout)
- ✅ Email Confirmation
- ✅ Password Reset
- ✅ OAuth Integration (Google, Discord, X/Twitter)
- ✅ JWT Token Management
- ✅ Supabase Integration
- ✅ TypeScript
- ✅ Express.js
- ✅ Input Validation
- ✅ Error Handling
- ✅ Security Headers (Helmet)
- ✅ CORS Configuration
- ✅ Request Logging (Morgan)

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Supabase account and project

## 🛠️ Installation

1. Install dependencies:
```bash
cd Goodie-AI-Backend
npm install
```

2. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

3. Update `.env` with your Supabase credentials:
```env
PORT=5000
NODE_ENV=development

SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

JWT_SECRET=your_jwt_secret_key_here
FRONTEND_URL=http://localhost:5173
```

## 🏃 Running the Server

### Development mode:
```bash
npm run dev
```

### Production build:
```bash
npm run build
npm start
```

## 📡 API Endpoints

### Authentication

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer <token>
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

#### Forgot Password
```http
POST /api/auth/forgot-password
Content-Type: application/json

{
  "email": "user@example.com"
}
```

#### Reset Password
```http
POST /api/auth/reset-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "newPassword": "newpassword123"
}
```

#### Resend Confirmation Email
```http
POST /api/auth/resend-confirmation
Content-Type: application/json

{
  "email": "user@example.com"
}
```

### Health Check
```http
GET /api/health
```

## 📁 Project Structure

```
Goodie-AI-Backend/
├── src/
│   ├── config/
│   │   ├── index.ts           # Main configuration
│   │   ├── supabase.ts        # Supabase client setup
│   │   └── database.ts        # Database constants
│   ├── controllers/
│   │   └── auth.controller.ts # Authentication controllers
│   ├── services/
│   │   └── auth.service.ts    # Authentication service layer
│   ├── middleware/
│   │   ├── auth.middleware.ts      # Authentication middleware
│   │   ├── validator.middleware.ts # Input validation
│   │   └── error.middleware.ts     # Error handling
│   ├── routers/
│   │   ├── index.ts           # Main router
│   │   └── auth.router.ts     # Auth routes
│   ├── types/
│   │   └── index.ts           # TypeScript type definitions
│   └── index.ts               # Application entry point
├── .env                       # Environment variables (not in git)
├── .env.example               # Environment variables template
├── .gitignore
├── package.json
├── tsconfig.json
├── nodemon.json
└── README.md
```

## 🔐 Supabase Setup

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Get your project URL and keys from Project Settings > API
3. Update your `.env` file with these credentials

### Database Schema

The application uses Supabase's built-in auth system. You can extend it with custom tables:

```sql
-- Users profile table (optional)
CREATE TABLE user_profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  username TEXT UNIQUE,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Characters table
CREATE TABLE characters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  age INTEGER,
  description TEXT,
  personality TEXT[],
  image_url TEXT,
  user_id UUID REFERENCES auth.users,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 🔧 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| PORT | Server port | Yes |
| NODE_ENV | Environment (development/production) | Yes |
| SUPABASE_URL | Supabase project URL | Yes |
| SUPABASE_ANON_KEY | Supabase anonymous key | Yes |
| SUPABASE_SERVICE_ROLE_KEY | Supabase service role key | Yes |
| JWT_SECRET | Secret for JWT signing | Yes |
| FRONTEND_URL | Frontend application URL | Yes |

## 🧪 Testing

```bash
npm test
```

## 📝 License

ISC

## 👥 Author

Goodie AI Team

