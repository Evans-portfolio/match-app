# Match-Me - Smart Dating & Recommendation Platform

> A full-stack dating application with intelligent matching, real-time chat, and proximity-based recommendations. Built with React 19, TypeScript, Node.js, and PostgreSQL.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.1.1-61dafb)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-24.x-green)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791)](https://www.postgresql.org/)

## ✨ What Makes This Special?

**Match-Me** is not just another dating app - it features an **exceptional recommendation algorithm** that considers:
- 🔄 **Bidirectional compatibility** - ensures both users match each other (mutual scoring)
- ⭐ **Preference boosting** - what you're looking for matters 1.5x more
- 🎚️ **User-customizable weights** - you control what matters most (1-10 scale per category)
- 📊 **Smart scoring** - normalized 0-100% compatibility scores
- 🌍 **Proximity filtering** - find matches within your chosen radius (1-10,000 km)
- 🎯 **Quality threshold** - only 30%+ compatibility scores shown

---

## 🚀 Features

### Core Features

✅ **Smart Recommendations**
- Exceptional bidirectional matching algorithm (mutual compatibility scoring)
- User-customizable category weights (1-10 scale: interests, hobbies, music, food, travel)
- Base scoring: interests/hobbies/music/food (1pt per match), travel style (2pts if exact match)
- Each score multiplied by user's preference weight (default: 5)
- Preference boosting (1.5x multiplier for what you're looking for)
- Normalized 0-100% compatibility scores
- Quality filtering (30% minimum compatibility threshold)
- Two modes: proximity-based (GPS radius 1-10,000 km) OR city-based matching

✅ **Real-time Chat**
- WebSocket-powered messaging (Socket.IO)
- Typing indicators
- Online/offline status badges
- Read receipts
- Unread message notifications
- Message history pagination

✅ **Connection Management**
- Send/accept/reject connection requests
- View incoming/outgoing requests
- Disconnect from users
- Privacy-focused (profiles only visible if recommended/connected/requested)

✅ **User Profiles**
- Customizable bio with 5+ data points (interests, hobbies, music, food, travel)
- Profile picture upload/removal
- Location selection (91 cities worldwide with GPS coordinates)
- Maximum distance radius for proximity matching
- "Looking for" preferences

✅ **Security & Privacy**
- JWT authentication with bcrypt password hashing
- Email privacy (never shown to other users)
- Protected routes and API endpoints
- HTTP 404 for unauthorized profile access
- Request validation & rate limiting

---

### Technical Stack

### Backend
- **Authentication**: JWT-based auth with bcrypt password hashing, password reset functionality
- **User Profiles**: Customizable profiles with bio, interests, hobbies, music, food preferences, travel styles, and category weights
- **Smart Recommendations**: Advanced bidirectional match scoring algorithm
  - User-customizable category weights (1-10 scale per category: interests, hobbies, music, food, travel)
  - Mutual compatibility scoring (averages both directions for true compatibility)
  - Preference boosting (1.5x multiplier for "looking for" criteria)
  - Normalized 0-100% scoring with 30% minimum quality threshold
  - Proximity-based OR city-based filtering
- **Connections System**: Send/accept/reject connection requests with real-time status tracking
- **Real-time Chat**: WebSocket-powered messaging with Socket.IO (no polling)
- **Validation**: Request validation with express-validator on all input
- **Rate Limiting**: Protection against abuse (configurable via .env)
- **File Uploads**: Profile picture uploads with Multer (validation: type, size)
- **Comprehensive API**: 36+ REST endpoints with proper error handling
- **Location System**: 91 pre-configured cities worldwide with GPS coordinates for proximity matching

### Frontend
- **React 19.1**: Modern React with hooks and Suspense
- **TypeScript**: Full type safety across the app with strict mode
- **React Router**: Client-side routing with protected routes and navigation guards
- **TanStack React Query**: Server state management with automatic caching and invalidation
- **Socket.IO Client**: Real-time messaging and status updates (WebSocket)
- **Tailwind CSS v4**: Modern, responsive UI with utility-first classes
- **Authentication Flow**: Login, register, logout, token management with AuthContext
- **Profile Management**: View/edit profile, upload/remove pictures, manage bio, update location
- **Recommendations**: Browse matches with compatibility scores, skeleton loading states, dismiss functionality
- **Connections**: Manage incoming/outgoing requests with real-time updates and connection count
- **Real-time Chat**: Message connections with typing indicators, read receipts, online status badges, unread counts, date/time display
- **Clickable Profiles**: Navigate to user profiles from connections, chat list, and recommendations
- **Responsive Design**: Mobile-first design that works on all screen sizes

---

## 🛠️ Tech Stack

**Frontend:**
- React 19.1.1
- TypeScript 5.9 (strict mode)
- Vite 7.1.7
- React Router DOM 7.9.5
- TanStack React Query 5.90.7
- Socket.IO Client 4.8.1
- Tailwind CSS 4.1.16
- Axios 1.13.2

**Backend:**
- Node.js 24.x
- TypeScript 5.9 (strict mode)
- Express 5.1.0
- PostgreSQL 15
- Prisma ORM 6.18.0
- Socket.IO 4.8.1
- JWT (jsonwebtoken 9.0.2)
- Bcrypt 6.0.0
- Express Validator 7.3.0

**DevOps:**
- Docker & Docker Compose (PostgreSQL)
- Prisma Migrate
- ESLint
- TypeScript Compiler

---

## 📁 Project Structure

```
match-me/
├── backend/
│   ├── src/
│   │   ├── config/           # Configuration (database, env, logger)
│   │   ├── controllers/      # Request handlers for each route
│   │   ├── middleware/       # Auth, validation, error handling
│   │   ├── routes/           # API route definitions
│   │   ├── services/         # Business logic layer
│   │   ├── types/            # TypeScript type definitions
│   │   ├── utils/            # Utilities (bcrypt, jwt, scoring, distance)
│   │   ├── app.ts            # Express app setup
│   │   └── server.ts         # Server entry point with Socket.IO
│   ├── prisma/
│   │   ├── migrations/       # Database migrations
│   │   ├── schema.prisma     # Database schema (8 models)
│   │   └── seed.ts           # Database seed script (120 users)
│   ├── scripts/              # Utility scripts
│   │   ├── checkUser.ts      # Verify user data
│   │   ├── createTestUsers.ts # Create test users
│   │   ├── fixExistingUsers.ts # Fix user data
│   │   └── updateLocations.ts # Update location data
│   ├── uploads/              # Profile picture uploads (git ignored)
│   ├── .env                  # Backend environment (auto-generated by manage.sh)
│   ├── check-user.ts         # User verification utility
│   ├── prisma.config.ts      # Prisma configuration
│   ├── package.json          # Backend dependencies
│   └── tsconfig.json         # TypeScript configuration
│
├── frontend/
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── auth/         # Login, Register
│   │   │   ├── chat/         # ChatView, ChatList, ChatListItem
│   │   │   └── common/       # UserCard, OnlineIndicator, etc.
│   │   ├── contexts/         # React contexts (AuthContext)
│   │   ├── hooks/            # Custom hooks (useAuth, useSocket, useOnlineStatus)
│   │   ├── pages/            # Page components (RecommendationsPage, etc.)
│   │   ├── services/         # API services (axios-based)
│   │   ├── types/            # TypeScript interfaces
│   │   ├── assets/           # Static assets (images, icons)
│   │   ├── App.tsx           # Main app with routing
│   │   ├── App.css           # App-specific styles
│   │   ├── main.tsx          # Entry point
│   │   └── index.css         # Global styles with Tailwind imports
│   ├── public/               # Public static files
│   ├── dist/                 # Production build output (git ignored)
│   ├── index.html            # HTML template
│   ├── package.json          # Frontend dependencies
│   ├── tsconfig.json         # TypeScript configuration
│   ├── tsconfig.app.json     # App-specific TypeScript config
│   ├── tsconfig.node.json    # Node-specific TypeScript config
│   ├── tailwind.config.js    # Tailwind CSS v4 configuration
│   ├── postcss.config.js     # PostCSS configuration
│   ├── eslint.config.js      # ESLint configuration
│   └── vite.config.ts        # Vite configuration (loads .env from root)
│
├── tmp/                      # Logs and runtime files (git ignored)
│   ├── backend.log           # Backend logs
│   └── frontend.log          # Frontend logs
│
├── docs/                     # Documentation assets
│   └── database-schema.png   # Database schema diagram
│
├── docker-compose.yml        # PostgreSQL Docker setup
├── manage.sh                 # Unified management script
├── run.sh                    # Wrapper script (auto-handles permissions)
├── test-api.sh               # Automated API testing script (19 tests)
├── test-api-manual.sh        # Interactive API testing menu
├── api-examples.http         # HTTP file for IDE testing (REST Client, IntelliJ)
├── .env                      # Centralized configuration (git ignored)
├── .env.example              # Configuration template with examples
├── .gitignore                # Git ignore rules
├── package-lock.json         # Root package lock (for workspace)
├── database-diagram.dbml     # Database schema for dbdiagram.io visualization
├── API-TESTING.md            # API testing documentation
└── README.md                 # Complete project documentation
```

**Key Files:**
- `manage.sh` - Main management script (install, start, stop, logs, studio, reset-db)
- `run.sh` - Wrapper for manage.sh (auto-handles permissions)
- `test-api.sh` - Automated API testing (19 tests for requirements #12, #33-40)
- `test-api-manual.sh` - Interactive API testing menu
- `api-examples.http` - HTTP file for IDE testing (VS Code REST Client, IntelliJ)
- `.env` - Single configuration file for the entire project
- `docker-compose.yml` - PostgreSQL database setup
- `database-diagram.dbml` - Database schema for dbdiagram.io visualization
- `API-TESTING.md` - Complete API testing documentation

---

## 🚦 Quick Start

### Prerequisites
- **Node.js** 24.x or higher ([Download](https://nodejs.org/))
- **Docker Desktop** (for PostgreSQL) ([Download](https://www.docker.com/products/docker-desktop/))
- **npm** (comes with Node.js)

### 🎯 Easiest Way: Use Management Script

**Option 1: Direct execution (requires chmod)**
```bash
chmod +x manage.sh    # Give execute permission (only needed once)
./manage.sh install   # Install all dependencies
./manage.sh start     # Start in development mode (no rate limiting)
```

**Option 2: Using bash (no chmod needed)**
```bash
bash manage.sh install   # Install all dependencies
bash manage.sh start     # Start in development mode
```

**Option 3: Using run.sh wrapper (most convenient)**
```bash
bash run.sh install   # Automatically handles permissions
bash run.sh start     # Start in development mode
```

**That's it!** Open http://localhost:5173 and login with `joseph2@example.com` / `Password123`

**Daily usage:**
```bash
./manage.sh start                # Start with 120 test users (development mode)
./manage.sh start --no-seed      # Start with empty database (for manual testing)
./manage.sh start --prod         # Start in production mode (rate limiting enabled)
./manage.sh stop                 # Stop the application
./manage.sh status               # Check what's running
./manage.sh logs                 # View logs (ctrl+C to exit)
./manage.sh restart              # Restart in development mode
./manage.sh restart --prod       # Restart in production mode
./manage.sh studio               # Open Prisma Studio (database UI)
./manage.sh studio-stop          # Stop Prisma Studio
./manage.sh reset-db             # Reset database with 120 test users
./manage.sh reset-db-empty       # Reset database without test users (empty)
```

**Available Commands:**
- `install` - Install all dependencies (backend + frontend)
- `start` - Start all services with 120 test users (PostgreSQL + backend + frontend)
- `start --no-seed` - Start with empty database (no test users, for manual testing)
- `start --prod` - Start in production mode (with rate limiting)
- `stop` - Stop all services
- `restart` - Restart all services
- `restart --prod` - Restart in production mode
- `status` - Show status of all services
- `logs` - View logs from backend and frontend
- `studio` - Open Prisma Studio (database UI at port 5555)
- `studio-stop` - Stop Prisma Studio
- `reset-db` - Reset database with 120 test users (drops all data and re-seeds)
- `reset-db-empty` - Reset database without test users (drops all data, empty DB)

**Environment Modes:**
- **Development** (default): Rate limiting disabled, debug logging, convenient for development
- **Production** (`--prod`): Rate limiting enabled, optimized settings, security features active

💡 **Tip:** If you get "Permission denied", use `bash manage.sh [command]` or `bash run.sh [command]`

---

### 📚 Manual Installation & Setup

#### 1️⃣ Clone and Navigate
```bash
cd match-me
```

#### 2️⃣ Database Setup with Docker (Recommended)

Start PostgreSQL in Docker:
```bash
docker-compose up -d
```

This will:
- Start PostgreSQL 15 on port 5432
- Create database: `matchme_db`
- Username: `matchme`
- Password: `password`

Verify PostgreSQL is running:
```bash
docker ps
# Should show matchme_postgres container running
```

**Alternative: Local PostgreSQL**
```sql
CREATE DATABASE matchme_db;
CREATE USER matchme WITH PASSWORD 'password';
GRANT ALL PRIVILEGES ON DATABASE matchme_db TO matchme;
```

#### 3️⃣ Environment Configuration

**Create `.env` file in project root:**
```bash
cp .env.example .env
```

The project uses a **single `.env` file in the root** for all configuration. Key settings:

```env
# Database
DATABASE_URL="postgresql://matchme:password@localhost:5432/matchme_db?schema=public"

# Ports
BACKEND_PORT=3000
FRONTEND_PORT=5173

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
# For all origins (development only): CORS_ORIGIN=*

# File Upload
MAX_FILE_SIZE=5242880  # 5MB in bytes
ALLOWED_IMAGE_TYPES=image/jpeg,image/png,image/gif,image/webp

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000      # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100
ENABLE_RATE_LIMITING=true

# Socket.IO
SOCKET_CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
# For all origins (development only): SOCKET_CORS_ORIGIN=*
```

**See `.env.example` for all available configuration options.**

**Quick Configuration Tips:**
- 🌐 **Allow all CORS**: Set `CORS_ORIGIN=*` and `SOCKET_CORS_ORIGIN=*` (development only!)
- 📦 **Change file size limit**: `MAX_FILE_SIZE=10485760` (10MB)
- 🚫 **Disable rate limiting**: `ENABLE_RATE_LIMITING=false`
- 🔧 **Change ports**: Update `BACKEND_PORT` and `FRONTEND_PORT`, then update `VITE_API_URL` and `VITE_SOCKET_URL`

#### 4️⃣ Install Dependencies and Start

```bash
cd ..
./manage.sh install
```

This will install all dependencies for both backend and frontend.

**Start the application:**
```bash
cd ..
./manage.sh start
```

This will:
- Run database migrations automatically
- Seed the database with **120 test users** (if empty)
- Start backend at **http://localhost:3000**
- Start frontend at **http://localhost:5173**

✅ Everything is running!

---

### 🎉 You're Ready!

**Test Users (all passwords: `Password123`):**
- `joseph2@example.com` - Joseph Smith (Helsinki, Full profile)
- `svetlana3@example.com` - Svetlana Novikov (London, Full profile)
- `ahmed4@example.com` - Ahmed Hassan (Cairo, Full profile)
- `emma5@example.com` - Emma Watson (Paris, Full profile)

**Quick Test Flow:**
1. Login with `joseph2@example.com` / `Password123`
2. Go to **Recommendations** - see matches sorted by compatibility
3. Click **Connect** on a user
4. Go to **Connections** → **Sent Requests** - see pending request
5. Login with another account and **Accept** the request
6. Go to **Connections** → click **Start Chat**
7. Send real-time messages with typing indicators! 💬

---

## 🗄️ Database Management

### View Database with Prisma Studio

Launch the visual database editor:
```bash
./manage.sh studio
```

Opens at **http://localhost:5555** 🎨

**Stop Prisma Studio:**
```bash
./manage.sh studio-stop
```

**What you can do:**
- Browse all tables (Users, Connections, Chats, Messages, etc.)
- Search and filter data
- Edit records directly (useful for testing)
- View relationships between tables
- Check connection statuses, chat history, etc.

### Useful Database Commands

**Reset database (WARNING: Deletes all data):**
```bash
./manage.sh reset-db
```

This will drop all tables, re-run migrations, and seed with fresh test data.

**View database directly:**
```bash
docker exec -it matchme_postgres psql -U matchme -d matchme_db

# Example queries:
\dt                          # List all tables
SELECT * FROM users LIMIT 5; # View users
SELECT * FROM connections WHERE status = 'PENDING'; # Pending requests
```

**Stop/Start PostgreSQL:**
```bash
docker stop matchme_postgres
docker start matchme_postgres
```

---

## 🧪 Testing the Application

### Starting After System Reboot

If you restart your computer, follow these steps to run the application again:

**Simply run:**
```bash
cd match-me
./manage.sh start
```

This single command will:
1. Start PostgreSQL in Docker (if not running)
2. Run database migrations (if needed)
3. Start backend at http://localhost:3000
4. Start frontend at http://localhost:5173

**Optional: Open Prisma Studio**
```bash
./manage.sh studio
# Database UI will be at http://localhost:5555
```

**Stop everything:**
```bash
./manage.sh stop
```

### Health Check

Check status of all services:
```bash
./manage.sh status
```

This shows:
- PostgreSQL container status
- Backend process (PID)
- Frontend process (PID)
- Prisma Studio status (if running)

---

## 📖 How to Use

### 1. Register & Login
- Go to http://localhost:5173/register
- Enter email and password (min 8 chars, must include uppercase, lowercase, and number)
- Or login with existing account

### 2. Complete Your Profile
- Click **"My Profile"** → **"Edit Profile"**
- Add: username, first name, last name, about me, profile picture
- Select your location from 91 cities worldwide
- Save changes

### 3. Add Bio Information
- Click **"Edit Bio"**
- Select gender and age
- Add interests (e.g., "hiking", "photography", "reading")
- Add hobbies, music preferences, food preferences
- Describe what you're looking for in matches
- **Optional**: Set maximum distance for proximity matching (1-10000 km)
- Save bio

### 4. Browse Recommendations
- Go to **"Recommendations"**
- See compatibility scores (%) for each match
- Click **"Connect"** to send connection request
- Click **"✕"** to dismiss (won't show again)
- View profile details for each recommendation

### 5. Manage Connections
- Go to **"Connections"**
- **Incoming Requests**: Accept or reject requests from others
- **Sent Requests**: View your pending requests
- **My Connections**: See all accepted connections
- Click **"Message"** to start chatting
- Click **"Disconnect"** to remove connection

### 6. Real-time Chat
- Go to **"Messages"** or click **"Message"** on a connection
- Type and send messages
- See typing indicators when other person is typing
- Online/offline status shown as colored badge
- Unread message count appears in chat list
- Messages marked as read when viewed

---

## 🔌 API Endpoints

### Authentication (6 endpoints)
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token
- `GET /api/auth/verify-reset-token/:token` - Verify reset token validity

### Users/Profile (11 endpoints)
- `GET /api/users/me` - Get current user
- `GET /api/users/me/profile` - Get current user's profile
- `GET /api/users/me/bio` - Get current user's bio
- `GET /api/users/me/profile/completion` - Check profile completion status
- `PUT /api/users/me/profile` - Update profile
- `PUT /api/users/me/bio` - Update bio
- `POST /api/users/me/profile/picture` - Upload profile picture
- `DELETE /api/users/me/profile/picture` - Delete profile picture
- `GET /api/users/:id` - Get user by ID (restricted access)
- `GET /api/users/:id/profile` - Get user's profile (restricted access)
- `GET /api/users/:id/bio` - Get user's bio (restricted access)

### Recommendations (4 endpoints)
- `GET /api/recommendations` - Get recommendations (query: limit)
- `GET /api/recommendations/count` - Get recommendation count
- `POST /api/recommendations/:userId/dismiss` - Dismiss recommendation
- `DELETE /api/recommendations/dismissed` - Clear all dismissed recommendations

### Connections (8 endpoints)
- `GET /api/connections` - Get all connections
- `GET /api/connections/count` - Get connection count
- `GET /api/connections/requests/incoming` - Get incoming requests
- `GET /api/connections/requests/outgoing` - Get outgoing requests
- `POST /api/connections/request/:userId` - Send connection request
- `PUT /api/connections/requests/:userId/accept` - Accept request
- `PUT /api/connections/requests/:userId/reject` - Reject request
- `GET /api/connections/status/:userId` - Get connection status
- `DELETE /api/connections/:userId` - Disconnect

### Chat (6 endpoints)
- `GET /api/chats` - Get all chats
- `GET /api/chats/with/:userId` - Get or create chat with user
- `GET /api/chats/:chatId/messages` - Get messages (query: page, limit)
- `GET /api/chats/:chatId/details` - Get chat details
- `POST /api/chats/:chatId/messages` - Send message
- `PUT /api/chats/:chatId/read` - Mark messages as read

### Locations (1 endpoint)
- `GET /api/locations` - Get all available locations (91 cities worldwide)

**Total: 36+ REST API endpoints**

### Socket.IO Events

**Client → Server:**
- `join_chat` - Join chat room
- `leave_chat` - Leave chat room
- `send_message` - Send message
- `typing_start` - Start typing
- `typing_stop` - Stop typing

**Server → Client:**
- `new_message` - New message received
- `new_message_notification` - Message notification for other chats
- `user_typing` - User is typing
- `user_stopped_typing` - User stopped typing
- `user_status_changed` - User online/offline status

## 🧪 Testing

### API Testing (Requirements #12, #33-40)

| # | Requirement | Endpoint | Expected Behavior |
|---|-------------|----------|-------------------|
| **#33** | Recommendations return IDs only | `GET /api/recommendations` | Returns `Array<{id: string}>` - no user details |
| **#34** | Connections return IDs only | `GET /api/connections` | Returns `Array<{id: string}>` - no user details |
| **#35** | User endpoint returns name + picture | `GET /api/users/{id}` | Returns id, firstName, lastName, username, profilePictureUrl |
| **#36** | User profile endpoint | `GET /api/users/{id}/profile` | Returns profile info including "aboutMe" |
| **#37** | User bio endpoint | `GET /api/users/{id}/bio` | Returns 5+ biographical fields (interests, hobbies, music, food, travel) |
| **#38** | All user responses include ID | All `/api/users/*` endpoints | Every response must contain `id` field |
| **#39** | /me shortcuts work | `GET /api/users/me/*` | `/me` returns same data as `/users/{currentUserId}` |
| **#40** | HTTP 404 for not found | `GET /api/users/{id}` | Returns 404 (not 403) for unauthorized/non-existent users |
| **#12** | Email privacy | All `/api/users/{id}/*` | Email NEVER exposed in other users' data |

**Option 1: Interactive Menu (Recommended)**
```bash
./test-api-manual.sh
```
- Interactive menu to test individual endpoints
- Shows curl commands you can copy to Postman/Insomnia
- Pretty JSON output with jq
- Works in any terminal
- **Tests all requirements**: #12 (email privacy), #33-40 (API format)

**Option 2: Automated Test Script (Quick Validation)**
```bash
./test-api.sh                              # Quick automated test (19 tests)
./test-api.sh email@test.com Password123   # Custom credentials
./test-api.sh email@test.com Password123 true  # Interactive mode with pauses
```
- 19 automated tests covering all requirements
- Color-coded output (✓/✗)
- Detailed explanations for failures
- Progress summary at the end

**Option 3: HTTP Files (for IDEs)**
- **VS Code**: Open `api-examples.http` → Install REST Client extension
- **IntelliJ/WebStorm**: Open `api-examples.http` → Built-in HTTP client
- **Postman**: Import curl commands from scripts or copy from `api-examples.http`
- **Any IDE**: Copy curl commands from `test-api-manual.sh`

**📚 See `API-TESTING.md` for:**
- Complete requirements overview (#12, #33-40)
- Detailed testing instructions
- Expected API response formats
- Troubleshooting guide
- Verification checklist

### Seeded Test Users
The database is seeded with **120 test users** with various profiles:
- **Email pattern**: `firstname{number}@example.com` (e.g., `joseph2@example.com`, `svetlana3@example.com`)
- **Password**: `Password123` (all users)
- **Locations**: Distributed across **91 cities** worldwide:
  - **Europe**: Berlin, Munich, London, Manchester, Paris, Lyon, Barcelona, Madrid, Amsterdam, Rome, Milan
  - **Finland**: Helsinki, Espoo, Tampere, Vantaa, Oulu, Turku, Jyväskylä, Kuopio, Lahti, Pori, Varkaus
  - **North America**: New York, Los Angeles, Toronto, Vancouver
  - **Oceania**: Sydney, Melbourne
  - **East Asia**: Tokyo, Osaka, Seoul, Busan, Beijing, Shanghai, Hong Kong, Taipei
  - **Southeast Asia**: Singapore, Bangkok, Kuala Lumpur, Jakarta, Manila, Ho Chi Minh City, Hanoi
  - **South Asia**: Mumbai, Delhi, Bangalore, Kolkata, Chennai, Hyderabad, Dhaka, Karachi, Lahore, Colombo
  - **Middle East**: Dubai, Abu Dhabi, Riyadh, Jeddah, Tel Aviv, Jerusalem, Doha, Kuwait City, Beirut, Amman
  - **North Africa**: Cairo, Alexandria, Casablanca, Rabat, Algiers, Tunis, Tripoli
  - **West Africa**: Lagos, Abuja, Accra, Dakar, Abidjan, Bamako
  - **East Africa**: Nairobi, Mombasa, Dar es Salaam, Kampala, Addis Ababa, Kigali
  - **Southern Africa**: Johannesburg, Cape Town, Durban, Pretoria, Harare, Lusaka, Maputo, Gaborone, Windhoek
- **Profiles**: Complete profiles with username, about me, interests, hobbies, music preferences, food preferences, and travel style
- **Interests**: 5-10 varied interests per user to test matching algorithm
- **Connections**: Pre-seeded with 10 accepted connections between users
- **Chats**: Pre-seeded with sample chat messages for testing

### Manual Testing Guide

**Option 1: Test with Seeded Users (120 users)**
```bash
./manage.sh start  # Default: includes 120 test users
```
Login with `joseph2@example.com` / `Password123` to explore recommendations and connections.

**Option 2: Test Recommendation Algorithm (Requirements #4 and #5)**

To test the matching algorithm with manually created users:

```bash
./manage.sh reset-db-empty  # Reset database to empty state
```

Then:
1. **Register two users** through the UI (`http://localhost:5173`)
2. **Complete their profiles** with obviously different characteristics:
   - User A: interests=[Technology, Gaming], hobbies=[Coding], music=[Rock], location=Helsinki
   - User B: interests=[Art, Fashion], hobbies=[Painting], music=[Classical], location=Helsinki
3. **Check recommendations** - they should NOT appear (score < 30% threshold)
4. **Modify profiles** to have matching characteristics:
   - User A: interests=[Technology, Photography], hobbies=[Hiking, Photography], music=[Rock, Indie]
   - User B: interests=[Photography, Travel], hobbies=[Hiking, Photography], music=[Indie, Rock]
5. **Check recommendations** - they should NOW appear with high compatibility

**Quick switch between modes:**
```bash
./manage.sh reset-db        # Switch to 120 test users
./manage.sh reset-db-empty  # Switch to empty database
```

---

## 🧮 Matching Algorithm Deep Dive

### How the Algorithm Works

The matching algorithm is designed around **mutual compatibility** - not just "does this person match me?" but "do we match each other?"

### Core Components

**1. Bidirectional Scoring**
```
Mutual Score = (User → Candidate Score + Candidate → User Score) / 2
```
Both directions are calculated and averaged to ensure true mutual compatibility.

**2. Category Scoring**
Each category uses a base points system multiplied by user-defined weights:

| Category | Base Points | User Weight | Default Weight |
|----------|-------------|-------------|----------------|
| Interests | 1 per match | 1-10 scale | 5 |
| Hobbies | 1 per match | 1-10 scale | 5 |
| Music Genres | 1 per match | 1-10 scale | 5 |
| Food Preferences | 1 per match | 1-10 scale | 5 |
| Travel Style | 2 if exact match | 1-10 scale | 5 |

**Formula per category:**
```
Score = (Number of Matches × Base Points × User Weight)
```

**3. User-Customizable Weights**
Users can control importance of each category (1-10 scale):
- Set `interestsWeight = 10` if interests matter most to you
- Set `foodPreferencesWeight = 2` if food matters less
- Default is 5 for all categories (balanced matching)

**4. Preference Boosting (1.5x Multiplier)**
What you're "looking for" is weighted higher:
- User specifies `lookingForInterests: ["hiking", "photography"]`
- If candidate has these interests, score boosted by 1.5x
- Applies to all categories: interests, hobbies, music, food, travel
- Formula: `Boost Score = Matches × Base Points × User Weight × 1.5`

**5. Normalization (0-100%)**
```
Final Score = (Total Score / Max Possible Score) × 100
```
Ensures fair comparison regardless of profile length.

**6. Quality Filtering**
- Minimum threshold: 30%
- Weak matches (< 30% compatibility) are filtered out
- Only quality recommendations shown

### Location Filtering

**Two Modes:**

**City-Based Matching (Default):**
- Matches users in the same city/location
- Simple and effective for local connections

**Proximity-Based Matching (Optional):**
- User sets `maxDistance` in their bio (1-10,000 km)
- Uses Haversine formula to calculate GPS distance
- Only shows matches within the specified radius
- Requires location coordinates (latitude/longitude)

### Example Calculation

**User A's Profile:**
- Interests: ["hiking", "photography", "reading"] (weight: 8)
- Hobbies: ["yoga", "cooking"] (weight: 5)
- Music: ["rock", "jazz"] (weight: 6)
- Travel Style: "adventure" (weight: 7)
- Looking for interests: ["hiking", "travel"]

**User B's Profile:**
- Interests: ["hiking", "travel", "cooking"]
- Hobbies: ["yoga", "painting"]
- Music: ["rock", "pop"]
- Travel Style: "adventure"

**Scoring A → B:**
1. Interests: 1 match (hiking) × 1 × 8 = 8 points
2. Hobbies: 1 match (yoga) × 1 × 5 = 5 points
3. Music: 1 match (rock) × 1 × 6 = 6 points
4. Travel: exact match × 2 × 7 = 14 points
5. **Preference boost**: B has "hiking" and "travel" in interests
   - 2 matches × 1 × 8 × 1.5 = 24 bonus points

**Total: 57 points**

**Max possible:** Based on all potential matches across categories (varies by profile)

**Normalized Score:** (57 / max) × 100 = compatibility %

**Mutual Score:** Average of (A → B score) and (B → A score)

### Why This Works

✅ **Mutual compatibility** - both users must match each other
✅ **Personalized** - users control what matters to them
✅ **Quality over quantity** - only strong matches (30%+) shown
✅ **Preference-aware** - what you're looking for matters more
✅ **Fair comparison** - normalized scoring prevents bias
✅ **Location-aware** - proximity or city-based filtering
✅ **Maximum 10 recommendations** - curated, high-quality matches
✅ **Sorted by score** - best matches shown first

---

## 🔐 Security Features

- ✅ **Bcrypt Password Hashing**: 10 salt rounds for secure password storage
- ✅ **JWT Authentication**: Secure token-based authentication
- ✅ **Protected Routes**: Middleware ensures only authenticated users access protected resources
- ✅ **Email Privacy**: Email addresses never exposed in API responses to other users
- ✅ **HTTP 404 for Unauthorized Access**: Returns 404 (not 403) to prevent user enumeration
- ✅ **Request Validation**: Express-validator on all input
- ✅ **Rate Limiting**: Prevents brute force attacks
- ✅ **CORS Configuration**: Restricts cross-origin requests
- ✅ **File Upload Security**: File type and size validation
- ✅ **Environment Variables**: Validated and type-checked on startup

---

## 🎨 UI/UX Features

- ✅ **Responsive Design**: Mobile-first with Tailwind CSS breakpoints
- ✅ **Real-time Updates**: Instant messaging and status changes via Socket.IO
- ✅ **Loading States**: Skeleton UI during data fetching
- ✅ **Error Handling**: User-friendly error messages
- ✅ **Type Safety**: Full TypeScript coverage (strict mode)
- ✅ **Modern Styling**: Tailwind CSS v4 with utility classes
- ✅ **Protected Navigation**: React Router guards
- ✅ **State Management**: React Query for server state with automatic caching
- ✅ **Progressive Loading**: IDs loaded first, then user data fetched progressively
- ✅ **Empty States**: Helpful messages and CTAs when no data

---

## 📝 Database Schema

**8 Prisma Models:**

1. **User** - Authentication and core user data
2. **Profile** - User profile information (username, name, about me, picture)
3. **Bio** - Biographical data for matching (interests, hobbies, music, food, travel, lookingFor fields, preference weights for each category, maxDistance)
4. **Location** - Geographic data (91 cities worldwide with GPS coordinates)
5. **Connection** - Connection requests and status (pending/accepted)
6. **Chat** - Chat conversations between connected users
7. **Message** - Individual chat messages with timestamps
8. **DismissedRecommendation** - Tracks dismissed recommendations (never shown again)

### Visual Schema Diagram

![Database Schema](docs/database-schema.png)

*Interactive diagram available at [dbdiagram.io](https://dbdiagram.io/) - paste content from `database-diagram.dbml`*

### Key Relationships
- **User → Profile**: One-to-one (each user has exactly one profile)
- **User → Bio**: One-to-one (each user has exactly one bio)
- **Bio → Location**: Many-to-one (many users can be in same location)
- **User → Connection**: One-to-many (user can have many connections)
  - Bidirectional: user can be both requester and receiver
  - Status: PENDING, ACCEPTED, REJECTED
- **User → Chat**: One-to-many (user participates in many chats)
  - Each chat has exactly 2 participants (user1, user2)
- **Chat → Message**: One-to-many (each chat has many messages)
- **User → DismissedRecommendation**: One-to-many (tracks dismissed users)

**Key Features:**
- Referential integrity with foreign keys
- Cascade deletes for data consistency (deleting user removes all related data)
- Indexed fields for query performance (email, locationId, chatId, etc.)
- Timestamps on all models (createdAt, updatedAt)
- Nullable fields for optional data (profile picture, maxDistance, etc.)

**View Interactive Diagram:**
- See `backend/prisma/schema.prisma` for full Prisma schema
- See `database-diagram.dbml` for dbdiagram.io code
- Visualize at [dbdiagram.io](https://dbdiagram.io/) - paste content from `database-diagram.dbml`

---

## 📄 License

MIT License - feel free to use this project for learning purposes.

---

**Ready to find your match?** 🚀

Start the servers and visit **http://localhost:5173**

