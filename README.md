# Smart Study Planner - Enhanced Edition

A comprehensive web application designed to help students organize, manage, and optimize their study schedules effectively. Built with Hono, Cloudflare Workers, and D1 Database.

## 🌐 Live Demo

**Development URL**: https://3000-iqd5tzpk5epxn5bgba8ic-0e616f0a.sandbox.novita.ai

**Demo Account**:
- Email: `demo@student.com`
- Password: `demo123`

## ✨ All Features Implemented

### 🎯 Core Features

1. **User Authentication**
   - Login and registration system
   - Session management with local storage
   - Secure user data handling

2. **Dashboard Overview**
   - Real-time study statistics with 5 key metrics
   - Today's study plan with progress tracking
   - Quick overview of all subjects
   - Upcoming study sessions (next 7 days)
   - Visual progress indicators
   - Study streak counter prominently displayed

3. **Subject Management**
   - Add/edit/delete subjects
   - Set exam dates and difficulty levels
   - Track total topics and completion
   - Smart priority scoring based on:
     - Difficulty level (easy/medium/hard)
     - Days remaining until exam
     - Current progress
   - Color-coded difficulty indicators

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

### 🆕 New Enhanced Features

#### 1. **Pomodoro Timer** ⏱️
- **Integrated Study Timer**:
  - 25-minute focus sessions
  - 5-minute break periods
  - Visual countdown display
  - Start, pause, resume, and stop controls
  - Audio notifications when timer completes
  - Can be linked to specific study sessions
  - Work/Break mode indicator

- **Features**:
  - Beautiful gradient design on dashboard
  - Real-time countdown display
  - Automatic mode switching (work → break → work)
  - Sound alerts on completion
  - Session tracking integration

#### 2. **Study Streak Tracking** 🔥
- **Streak System**:
  - Current streak counter (consecutive days studied)
  - Longest streak record
  - Prominent display on dashboard with fire icon
  - Gradient orange-to-red badge design
  - Motivates consistent study habits

- **Streak Logic**:
  - Increments on consecutive days with completed sessions
  - Resets if a day is missed
  - Tracks historical longest streak

#### 3. **Achievement Badges** 🏆
- **10 Unlockable Achievements**:
  - **First Step**: Complete your first study session
  - **Week Warrior**: Study for 7 days straight
  - **Marathon Student**: Complete 50 study sessions
  - **Early Bird**: Study 10 hours in total
  - **Dedicated Learner**: Study 100 hours in total
  - **Subject Master**: Complete all topics in a subject
  - **Consistent**: Maintain a 14-day streak
  - **Monthly Dedication**: Maintain a 30-day streak
  - **Hundred Club**: Complete 100 study sessions
  - **Night Owl**: Study 50 hours in total

- **Achievement Display**:
  - Dedicated achievements page
  - Colorful gradient cards for unlocked badges
  - Locked/unlocked visual states
  - Progress percentage tracker
  - Mini achievement preview on dashboard

#### 4. **Study Analytics Dashboard** 📊
- **Comprehensive Analytics Page**:
  - Total study hours tracked
  - Completed sessions count
  - Current and longest streak metrics
  - Interactive charts using Chart.js

- **Visual Charts**:
  - **Bar Chart**: Study hours by subject
  - **Doughnut Chart**: Subject progress percentages
  - Color-coded for easy understanding
  - Responsive design

- **Recent Activity**:
  - List of last 10 completed study sessions
  - Session date and duration
  - Subject name with completion badge
  - Timeline-style display

#### 5. **Visual Timetable View** 📅
- **Comprehensive Timetable Interface**:
  - Full table view of all study plans
  - Date-wise organization
  - Subject legend with color coding
  - Circular progress indicators for each day
  - Total hours per day calculation

- **Features**:
  - Color-coded subject badges
  - Completion percentage per day
  - Session count tracking
  - Today indicator
  - Past/future date distinction
  - Difficulty level dots
  - Summary statistics (total days, sessions, hours)

- **Table Columns**:
  - Date and day of week
  - Study sessions with subject badges
  - Total hours per day
  - Visual progress ring
  - Completion status

### 🎨 UI/UX Enhancements

- **Navigation Bar**: 6 main pages (Dashboard, Subjects, Planner, Timetable, Analytics, Achievements)
- **Gradient Designs**: Pomodoro timer, achievement cards, streak badge
- **Hover Effects**: Card hover animations throughout
- **Responsive Layout**: Works on all device sizes
- **Icon Rich**: Font Awesome icons for every action
- **Color System**: Consistent purple/indigo theme
- **Notifications**: Toast notifications for all actions
- **Loading States**: Loading overlay for async operations

## 📊 Functional Entry URIs

### Authentication APIs
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Dashboard APIs
- `GET /api/dashboard/:userId` - Get dashboard data (subjects, todayPlans, upcomingPlans, stats)

### Subject APIs
- `GET /api/subjects/:userId` - Get all subjects
- `POST /api/subjects` - Add new subject
- `PUT /api/subjects/:id` - Update subject
- `DELETE /api/subjects/:id` - Delete subject

### Study Plan APIs
- `POST /api/study-plans/generate` - Generate study plan
- `GET /api/study-plans/:userId` - Get study plans with optional date filters
- `PUT /api/study-plans/:id` - Update study plan progress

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

## 🛠️ Tech Stack

- **Backend**: Hono (lightweight web framework)
- **Runtime**: Cloudflare Workers
- **Database**: Cloudflare D1 (SQLite)
- **Frontend**: Vanilla JavaScript, TailwindCSS
- **Charts**: Chart.js
- **Icons**: Font Awesome
- **Date Handling**: Day.js
- **HTTP Client**: Axios

## 📦 Project Structure

```
webapp/
├── src/
│   └── index.tsx           # Hono backend with all APIs (14KB)
├── public/static/
│   └── app.js              # Enhanced frontend (73KB with all features)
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
5. **Use Pomodoro**: Start Pomodoro timer for focused study sessions
6. **View Timetable**: Check "Timetable" for visual overview of all plans
7. **Check Analytics**: View "Analytics" for detailed study statistics
8. **Unlock Achievements**: Earn badges by maintaining study habits

### Tips for Best Results

- Set realistic daily study hours
- Add all subjects with accurate exam dates
- Mark difficulty levels honestly
- Use Pomodoro timer for focused sessions
- Track progress regularly
- Aim for daily streaks
- Check analytics to identify patterns
- Work towards unlocking all achievements

## 🎯 All Implemented Features Summary

✅ **Core Functionality**:
- User authentication and session management
- Subject management with difficulty levels
- Smart study plan generation
- Progress tracking and status updates
- Calendar view of study schedules

✅ **Enhanced Features** (New):
- ⏱️ Pomodoro timer with work/break modes
- 🔥 Study streak tracking (current & longest)
- 🏆 10 unlockable achievement badges
- 📊 Study analytics dashboard with charts
- 📅 Visual timetable view with completion tracking

✅ **UI/UX**:
- 6-page navigation system
- Responsive design for all devices
- Gradient and hover animations
- Toast notifications
- Loading states
- Icon-rich interface

## 🎨 Features Showcase

- **Beautiful UI**: Modern, clean design with gradient backgrounds
- **Gamification**: Streaks, achievements, and visual progress
- **Time Management**: Pomodoro timer integration
- **Data Visualization**: Charts and progress rings
- **Comprehensive Tracking**: Every study metric monitored
- **Motivational**: Achievement system encourages consistency

## 📊 Deployment Status

- **Platform**: Cloudflare Pages (Ready for deployment)
- **Status**: ✅ Active (Local Development)
- **Database**: Cloudflare D1 (Local mode)
- **Last Updated**: 2026-03-29

## 🔒 Security Notes

- Passwords are stored in plain text for demo purposes
- In production, use bcrypt/argon2 for password hashing
- Implement proper JWT-based authentication
- Add CSRF protection
- Enable HTTPS only

## 📄 License

This project is created for educational purposes.

---

**Built with ❤️ using Hono, Cloudflare Workers, Chart.js, and modern web technologies**

## 🎉 What Makes This Special

This Smart Study Planner is a **complete study management solution** with:
- **Productivity**: Pomodoro timer for focused work
- **Motivation**: Streaks and achievements for consistency
- **Insights**: Analytics dashboard for performance tracking
- **Organization**: Visual timetable for easy planning
- **Intelligence**: Smart algorithm for optimal scheduling

Perfect for students who want to take control of their study routine and achieve academic excellence! 🎓✨
