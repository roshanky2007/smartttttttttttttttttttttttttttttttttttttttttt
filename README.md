# Smart Study Planner

A comprehensive web application designed to help students organize, manage, and optimize their study schedules effectively. Built with Hono, Cloudflare Workers, and D1 Database.

## 🌐 Live Demo

**Local Development URL**: https://3000-iqd5tzpk5epxn5bgba8ic-0e616f0a.sandbox.novita.ai

**Demo Account**:
- Email: `demo@student.com`
- Password: `demo123`

## ✨ Features

### ✅ Completed Features

1. **User Authentication**
   - Login and registration system
   - Session management with local storage
   - Secure user data handling

2. **Dashboard Overview**
   - Real-time study statistics
   - Today's study plan with progress tracking
   - Quick overview of all subjects
   - Upcoming study sessions (next 7 days)
   - Visual progress indicators

3. **Subject Management**
   - Add/edit/delete subjects
   - Set exam dates and difficulty levels
   - Track total topics and completion
   - Smart priority scoring based on:
     - Difficulty level (easy/medium/hard)
     - Days remaining until exam
     - Current progress

4. **Smart Study Plan Generator**
   - AI-powered scheduling algorithm
   - Considers subject difficulty and priority
   - Optimizes daily study hours allocation
   - Balances workload across subjects
   - Generates day-wise study schedules

5. **Progress Tracking**
   - Mark sessions as completed/skipped
   - Track actual study hours vs planned
   - Update subject progress automatically
   - Visual progress bars and statistics

6. **Calendar View**
   - View study schedule by date
   - Color-coded by difficulty level
   - Daily hour allocation breakdown

7. **Alerts & Notifications**
   - Toast notifications for actions
   - Visual feedback for success/error states

## 📊 Functional Entry URIs

### Authentication APIs
- `POST /api/auth/register` - Register new user
  - Body: `{ email, password, full_name }`
- `POST /api/auth/login` - User login
  - Body: `{ email, password }`

### Dashboard APIs
- `GET /api/dashboard/:userId` - Get dashboard data
  - Returns: subjects, todayPlans, upcomingPlans, stats

### Subject APIs
- `GET /api/subjects/:userId` - Get all subjects
- `POST /api/subjects` - Add new subject
  - Body: `{ user_id, name, exam_date, difficulty_level, total_topics }`
- `PUT /api/subjects/:id` - Update subject
- `DELETE /api/subjects/:id` - Delete subject

### Study Plan APIs
- `POST /api/study-plans/generate` - Generate study plan
  - Body: `{ user_id, daily_hours, start_date, end_date }`
- `GET /api/study-plans/:userId` - Get study plans
  - Query params: `start_date`, `end_date`
- `PUT /api/study-plans/:id` - Update study plan progress
  - Body: `{ actual_hours, status, topics_covered, notes }`

### Settings APIs
- `GET /api/settings/:userId` - Get user settings
- `PUT /api/settings/:userId` - Update settings

## 🗄️ Data Architecture

### Database Models (Cloudflare D1)

**users**
- id, email, password, full_name, created_at

**subjects**
- id, user_id, name, exam_date, difficulty_level
- total_topics, completed_topics, priority_score
- days_remaining (calculated)

**study_plans**
- id, user_id, subject_id, study_date
- planned_hours, actual_hours, status
- topics_covered, notes

**study_sessions**
- id, user_id, subject_id, study_plan_id
- session_date, duration_minutes
- topics_covered, notes

**user_settings**
- id, user_id, daily_study_hours
- study_start_time, study_end_time
- break_duration, notifications_enabled, theme

### Storage Services
- **Cloudflare D1**: SQLite-based distributed database for all application data
- **Local Development**: `.wrangler/state/v3/d1` for local database

## 🚀 Smart Scheduling Algorithm

The study plan generator uses a priority-based algorithm:

1. **Priority Score Calculation**:
   - Base score: 50
   - Difficulty bonus: Hard (+30), Medium (+15), Easy (+0)
   - Urgency bonus: <7 days (+30), <14 days (+20), <30 days (+10)

2. **Hour Allocation**:
   - Hard subjects: Up to 2.5 hours/day
   - Medium subjects: Up to 2.0 hours/day
   - Easy subjects: Up to 1.5 hours/day

3. **Optimization**:
   - Prioritizes subjects with higher scores
   - Distributes hours evenly across date range
   - Respects daily study hour limits
   - Skips subjects with past exam dates

## 🎯 Recommended Next Steps

1. **Enhanced Features**:
   - Pomodoro timer integration
   - Study streak tracking
   - Achievement badges and gamification
   - Study analytics and insights

2. **Notifications**:
   - Email reminders for study sessions
   - Browser push notifications
   - Daily study summary emails

3. **Collaboration**:
   - Study group features
   - Shared study plans
   - Peer progress comparison

4. **Mobile App**:
   - Progressive Web App (PWA) support
   - Native mobile applications
   - Offline mode support

5. **AI Integration**:
   - Smart recommendations based on performance
   - Adaptive difficulty adjustment
   - Personalized study tips

## 🛠️ Tech Stack

- **Backend**: Hono (lightweight web framework)
- **Runtime**: Cloudflare Workers
- **Database**: Cloudflare D1 (SQLite)
- **Frontend**: Vanilla JavaScript, TailwindCSS
- **Icons**: Font Awesome
- **Charts**: Chart.js
- **Date Handling**: Day.js
- **HTTP Client**: Axios

## 📦 Project Structure

```
webapp/
├── src/
│   └── index.tsx           # Hono backend with all APIs
├── public/static/
│   └── app.js              # Frontend JavaScript application
├── migrations/
│   └── 0001_initial_schema.sql
├── .wrangler/              # Local D1 database
├── wrangler.jsonc          # Cloudflare configuration
├── ecosystem.config.cjs    # PM2 configuration
├── package.json
└── README.md
```

## 🚀 Development

### Prerequisites
- Node.js 18+
- npm or pnpm

### Local Development

```bash
# Install dependencies
npm install

# Apply database migrations
npm run db:migrate:local

# Seed demo data
npm run db:seed

# Build the project
npm run build

# Start development server
pm2 start ecosystem.config.cjs

# View logs
pm2 logs webapp --nostream
```

### Database Commands

```bash
# Reset database
npm run db:reset

# Run migrations
npm run db:migrate:local

# Access database console
npm run db:console:local
```

## 📝 User Guide

### Getting Started

1. **Login**: Use the demo account or create a new account
2. **Add Subjects**: Navigate to "Subjects" and add your subjects with exam dates
3. **Generate Plan**: Go to "Planner" and generate your study schedule
4. **Track Progress**: Return to "Dashboard" to track daily progress
5. **Mark Complete**: Mark study sessions as completed/skipped

### Tips for Best Results

- Set realistic daily study hours
- Add all subjects with accurate exam dates
- Mark difficulty levels honestly
- Track progress regularly
- Adjust plans as needed

## 🎨 Features Showcase

- **Beautiful UI**: Modern, clean design with gradient backgrounds
- **Responsive**: Works on desktop, tablet, and mobile
- **Real-time Updates**: Instant feedback on all actions
- **Visual Progress**: Color-coded subjects and progress bars
- **Smart Prioritization**: Automatic priority scoring
- **Intuitive Navigation**: Easy-to-use navigation bar

## 📊 Deployment Status

- **Platform**: Cloudflare Pages (Ready for deployment)
- **Status**: ✅ Active (Local Development)
- **Database**: Cloudflare D1 (Local mode)
- **Last Updated**: 2026-02-01

## 🔒 Security Notes

- Passwords are stored in plain text for demo purposes
- In production, use bcrypt/argon2 for password hashing
- Implement proper JWT-based authentication
- Add CSRF protection
- Enable HTTPS only

## 📄 License

This project is created for educational purposes.

---

**Built with ❤️ using Hono, Cloudflare Workers, and modern web technologies**
