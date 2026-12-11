# ✈️ OffWeGo

> **Every Mile, Every Moment.**

OffWeGo is an intelligent, full-stack travel planning and management platform that brings destination discovery, trip planning, itineraries, bookings, budget monitoring and AI-powered travel guidance into one connected workspace.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black) ![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white) ![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white) ![Express](https://img.shields.io/badge/Express-5-000000?logo=express) ![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white) ![Gemini](https://img.shields.io/badge/Gemini-AI-4285F4?logo=googlegemini&logoColor=white) ![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?logo=cloudinary&logoColor=white)

## Overview

Travel planning often involves scattered reservations, destination research, budgets and schedules. OffWeGo centralizes these activities, allowing travelers to discover places, organize upcoming journeys, maintain travel records and receive contextual AI assistance through a unified interface.

## Features

| Module | Capabilities |
| --- | --- |
| Dashboard | Upcoming trips, destination inspiration and weather information |
| Explore | Search, filter and sort destinations; view destination details and suggested activities |
| My Trips | Create, edit and delete trips with dates, travelers, interests, budgets and cover images |
| Itinerary Planner | Catalogue-based day-wise suggestions, editable activities, reordering and automatic saving |
| Bookings | Organize flights, stays, transport, activities and other reservations; filter by category, trip and status |
| Budget Monitoring | Track planned and booked costs against trip budgets, with currency-aware totals |
| Wishlist | Save destinations to a user-specific, database-backed wishlist |
| Travel Assistant | Gemini-powered conversational guidance informed by upcoming trips and selected account preferences |
| Profile | Manage personal details, profile photo, travel statistics and travel preferences |
| Settings | Default currency and temperature units, password changes, JSON data export and account deletion |

Completed trips retain their travel records and restrict modifications to trip plans and booking details. Booking documents can still be managed.

### AI Travel Assistant

The assistant provides conversational help with destination recommendations, sample itineraries, packing lists, travel budgets, food, transport and general travel tips.

- Uses the Google Gemini REST API through the Express backend.
- Personalizes answers using the user's first name, home city, currency and temperature preferences, and up to five upcoming trips.
- Supports suggested prompts, multi-turn conversation, loading states, error handling and starting a new chat.
- Limits conversation context to the latest 12 messages, with up to 1,000 characters per message and eight requests per minute per user.
- Keeps API credentials on the server.

The assistant is advisory: it does not automatically create trips, modify itineraries, retrieve live booking prices or access live weather. Chat history is held in the current frontend session state rather than persisted in MongoDB. The separate itinerary planner uses destination catalogue data, not AI-generated plans.

### Authentication and account management

- Registration and login with JWT-based authentication and bcrypt password hashing.
- Protected frontend routes and authenticated backend endpoints.
- User-scoped trip, booking and wishlist data.
- Editable profile, travel preferences and application defaults.
- Password changes, downloadable account data and password-confirmed account deletion.
- Role-based authorization for destination catalogue administration.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, JavaScript, React Router, Vite, CSS |
| Backend | Node.js, Express.js, REST APIs |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Artificial intelligence | Google Gemini API |
| Weather | WeatherAPI.com |
| File management | Multer, Cloudinary |
| Development tooling | ESLint, Nodemon, npm, Git |

## Architecture

```mermaid
flowchart LR
    U[Traveler] --> F[React / Vite frontend]
    F <-->|REST API / JWT| B[Node.js / Express backend]
    B <-->|Mongoose| D[(MongoDB)]
    B <-->|Travel guidance| G[Google Gemini API]
    B <-->|Weather data| W[WeatherAPI]
    B <-->|Images and documents| C[Cloudinary]
```

The React client manages navigation, interface state and API requests. Express handles authentication, authorization, validation, application logic and third-party integrations. MongoDB stores users, destinations, trips, bookings and wishlist items.

## Project Structure

```text
Off_We_Go/
├── backend/
│   ├── config/          # Database and Cloudinary configuration
│   ├── middleware/      # Authentication and file uploads
│   ├── models/          # Mongoose schemas
│   ├── routes/          # REST API endpoints and AI integration
│   ├── seed/            # Destination catalogue and seed script
│   ├── utils/           # Trip state helpers
│   ├── index.js         # Express server entry point
│   └── package.json
├── frontend/
│   ├── public/          # Static assets and favicon
│   ├── src/
│   │   ├── api/         # API client and resource helpers
│   │   ├── components/  # Reusable interface components
│   │   ├── context/     # Authentication and wishlist state
│   │   ├── hooks/       # Custom React hooks
│   │   ├── pages/       # Application pages
│   │   ├── styles/      # Page and component styles
│   │   ├── utils/       # Formatting and application logic
│   │   ├── App.jsx      # Application routes
│   │   └── main.jsx     # React entry point
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 22.12+ (recommended for compatibility with the current Vite and ESLint dependencies)
- npm and Git
- MongoDB database (local or MongoDB Atlas)
- Cloudinary account for image and document uploads
- WeatherAPI key for weather features
- Gemini API key for the Travel Assistant

### 1. Clone the repository

```bash
git clone https://github.com/aroradiya/Off_We_Go.git
cd Off_We_Go
```

### 2. Configure the backend

```bash
cd backend
npm ci
```

Create `backend/.env` with the following variables:

```dotenv
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret

WEATHER_API_KEY=your_weatherapi_key
Off_We_Go_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash
```

The Gemini model shown is the current backend default. Select a compatible model available to your API project; model availability and quotas may change. The key name `Off_We_Go_API_KEY` is case-sensitive and matches the current implementation.

Obtain service credentials from [MongoDB Atlas](https://www.mongodb.com/atlas), [Cloudinary](https://cloudinary.com/), [WeatherAPI](https://www.weatherapi.com/) and [Google AI Studio](https://aistudio.google.com/apikey). Never commit real credentials.

### 3. Seed the destination catalogue

From the backend directory, run:

```bash
node seed/seedDestinations.js
```

The script inserts or updates destinations by slug. Run it against the database you intend to use.

### 4. Start the backend

```bash
npm start
```

The API runs at `http://localhost:5000` by default. For development with automatic restarts, use `npm run dev`.

Check the server and database connection at `http://localhost:5000/api/health`.

### 5. Start the frontend

Open a separate terminal from the repository root:

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173` (or the URL printed by Vite).

The frontend defaults to `http://localhost:5000/api`. To override this, create `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Only the public API base URL belongs in frontend environment variables. Keep service keys and JWT secrets in the backend.

## REST API Overview

All paths below are relative to `/api`. Protected requests use `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/health` | Server and database status |
| POST | `/auth/register` | Create an account |
| POST | `/auth/login` | Authenticate and obtain JWT |
| GET / PUT | `/auth/me` | Retrieve or update profile |
| PUT | `/auth/me/settings` | Update application settings |
| PUT | `/auth/me/password` | Change password |
| GET | `/auth/me/export` | Export account data |
| DELETE | `/auth/me` | Delete account |
| PUT / DELETE | `/auth/me/avatar` | Upload or remove avatar |
| GET | `/destinations` | List destination catalogue |
| GET | `/destinations/:slug` | Destination details |
| POST | `/destinations` | Create destination (admin) |
| PUT / DELETE | `/destinations/:slug` | Update or delete destination (admin) |
| GET / POST | `/trips` | List or create trips |
| GET / PUT / DELETE | `/trips/:id` | Retrieve, update or delete trip |
| PUT | `/trips/:id/itinerary` | Save itinerary |
| PUT | `/trips/:id/cover` | Upload trip cover |
| GET / POST | `/trips/:tripId/bookings` | List or create bookings |
| PUT / DELETE | `/trips/:tripId/bookings/:bookingId` | Update or delete booking |
| PUT / DELETE | `/trips/:tripId/bookings/:bookingId/document` | Manage booking document |
| GET / POST | `/wishlist` | List or save destinations |
| DELETE | `/wishlist/:slug` | Remove saved destination |
| GET | `/weather` | Retrieve destination weather |
| POST | `/assistant` | Send conversation to the Travel Assistant |

## Development and Build

From `frontend/`:

```bash
npm run lint
npm run build
npm run preview
```

The production frontend build is generated in `frontend/dist/`. The backend currently has a placeholder test script rather than an automated test suite.

## Security and Deployment Considerations

The application uses JWT authentication, password hashing, ownership checks, role-based access, server-side API credentials and upload restrictions (JPEG, PNG and WebP images up to 5 MB; supported booking documents including PDF up to 10 MB).

Before public deployment:

- Restrict backend CORS to trusted frontend origins and use HTTPS.
- Review browser token storage, token revocation and authentication rate limits.
- Review access controls for uploaded documents and Cloudinary delivery URLs.
- Review third-party AI data processing terms and disclose what travel context is shared with Gemini.
- Add automated integration tests, production monitoring and persistent rate limiting.
- Configure SPA route fallback on the frontend hosting service.

## Roadmap

Potential future enhancements include:

- Email-based password recovery and functional Remember Me controls.
- Persistent AI conversation history and user-confirmed AI trip creation.
- AI-generated itineraries integrated into the trip planner.
- Detailed expense tracking and live currency conversion.
- Collaborative trip planning and shared itineraries.
- Interactive maps, travel reminders and emergency resources.

## Contributing

Contributions, bug reports and feature suggestions are welcome. Open an issue to discuss substantial changes, create a feature branch, and submit a pull request with a clear description of your changes. Keep credentials out of commits and run the frontend lint and build commands before submitting.

---

**OffWeGo — Every Mile, Every Moment.**
