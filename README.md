# FitHub — Gym & Health Club Membership CRM

A single-page React application for managing gym memberships, class bookings,
instructor scheduling, and studio analytics.

## Login Credentials

| Role         | Email                      | Password   |
|------------- |--------------------------- |----------- |
| Studio Admin | admin@fithub.com           | admin123   |
| Member       | emma.johnson@email.com     | member123  |
| Member       | liam.smith@email.com       | member123  |
| Member       | (any seeded member email)  | member123  |

## Installation & Setup

### Prerequisites
- Node.js 18+ (https://nodejs.org)
- npm (included with Node.js)

### Steps

```bash
# 1. Extract the zip and enter the directory
cd fithub-app

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

The app will open at **http://localhost:5173**

### Production Build

```bash
npm run build
npm run preview
```

## Features

### Member Flow
- **Class Calendar**: Weekly timetable (Mon–Sun, 6AM–9PM) with color-coded classes
- **Class Booking**: View details, instructor bio, equipment; book/unbook classes
- **Tier Limits**: Basic (4 classes/month) enforced with warnings
- **My Schedule**: View and manage booked classes
- **Profile**: View membership tier, quota, and stats
- **Settings**: Edit profile, change package, update payment, cancel membership
- **Deals & Coupons**: Redeem codes, browse partner discounts
- **Integrations**: Connect Strava, Garmin, Nike Run Club
- **Chat**: Message other members, instructors, or studio admin

### Studio Admin Flow
- **Class Manager**: Full CRUD for classes (name, instructor, day, time, capacity, etc.)
- **Member Directory**: Searchable table with booking history per member
- **Daily View**: Today's timeline with enrollment capacity bars
- **Instructor Panel**: Staff list with class counts and schedules
- **Analytics**: Popularity rankings, enrollment by type, member activity, instructor load
- **Chat**: Receive and reply to member messages

## Technical Notes
- Built with React 18 + Tailwind CSS 3
- All state managed via React Context + useReducer
- No API calls, no localStorage — page refresh resets to demo state
- Responsive design with mobile-first card layouts
