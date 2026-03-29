# Cloudflare Pages Deployment Guide

## 🚀 Smart Study Planner - Production Deployment

This guide will help you deploy the Smart Study Planner to Cloudflare Pages.

---

## ⚠️ Important Note

Due to IP restrictions on the Cloudflare API token in the sandbox environment, automatic deployment cannot be completed. However, the application is **fully built and ready for deployment**.

---

## 📋 Prerequisites

1. **Cloudflare Account**: Sign up at https://dash.cloudflare.com/sign-up
2. **Wrangler CLI**: Already installed in this project
3. **Git Repository**: Code is version controlled and ready

---

## 🛠️ Manual Deployment Steps

### Option 1: Deploy via Wrangler CLI (Recommended)

```bash
# 1. Navigate to project directory
cd /home/user/webapp

# 2. Login to Cloudflare (on your local machine with unrestricted IP)
npx wrangler login

# 3. Create D1 production database
npx wrangler d1 create webapp-production

# 4. Copy the database_id from output and update wrangler.jsonc
# Replace "placeholder-will-be-updated-after-creation" with your actual database_id

# 5. Apply database migrations to production
npx wrangler d1 migrations apply webapp-production

# 6. (Optional) Seed production database
npx wrangler d1 execute webapp-production --file=./seed.sql

# 7. Create Cloudflare Pages project
npx wrangler pages project create smart-study-planner \
  --production-branch main \
  --compatibility-date 2026-03-29

# 8. Deploy to production
npx wrangler pages deploy dist --project-name smart-study-planner
```

### Option 2: Deploy via Cloudflare Dashboard (Easiest)

1. **Upload Project**:
   - Download project backup: https://www.genspark.ai/api/files/s/h2Y6yUE6
   - Extract the archive
   - Push to your GitHub repository

2. **Connect GitHub to Cloudflare Pages**:
   - Go to https://dash.cloudflare.com/
   - Navigate to Pages → Create a project
   - Connect to your GitHub account
   - Select the repository: `smart-study-planner`
   - Configure build settings:
     - **Build command**: `npm run build`
     - **Build output directory**: `dist`
     - **Root directory**: `/`

3. **Create D1 Database**:
   - Go to Storage → D1
   - Click "Create database"
   - Name: `webapp-production`
   - Copy the database ID
   - Go to your Pages project → Settings → Bindings
   - Add D1 database binding:
     - Variable name: `DB`
     - D1 database: `webapp-production`

4. **Apply Database Migrations**:
   - Use Wrangler CLI:
     ```bash
     npx wrangler d1 migrations apply webapp-production
     ```
   - Or manually execute SQL from `migrations/0001_initial_schema.sql` in D1 console

5. **Deploy**:
   - Cloudflare will automatically build and deploy
   - Your site will be live at: `https://smart-study-planner.pages.dev`

---

## 🗄️ Database Setup

### Migration Files
All migrations are in: `/home/user/webapp/migrations/`

### Seed Data (Optional)
Demo data is in: `/home/user/webapp/seed.sql`

To add demo data:
```bash
npx wrangler d1 execute webapp-production --file=./seed.sql
```

---

## ⚙️ Configuration Files

### wrangler.jsonc
```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "smart-study-planner",
  "compatibility_date": "2026-03-29",
  "pages_build_output_dir": "./dist",
  "compatibility_flags": ["nodejs_compat"],
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "webapp-production",
      "database_id": "YOUR_DATABASE_ID_HERE"
    }
  ]
}
```

### package.json Scripts
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "deploy": "npm run build && wrangler pages deploy dist",
    "deploy:prod": "npm run build && wrangler pages deploy dist --project-name smart-study-planner"
  }
}
```

---

## 🔗 URLs After Deployment

- **Production**: `https://smart-study-planner.pages.dev`
- **Custom Domain**: Can be added in Cloudflare dashboard

---

## 📦 What's Included

✅ **Complete Application**:
- Frontend: Enhanced with Pomodoro, streaks, achievements, analytics
- Backend: Hono API with all endpoints
- Database: D1 schema with migrations
- Build: Pre-configured Vite setup

✅ **Features**:
- User authentication
- Subject management
- Smart study plan generator
- Pomodoro timer
- Study streak tracking
- 10 achievement badges
- Analytics dashboard with charts
- Visual timetable view
- Progress tracking

---

## 🧪 Testing After Deployment

1. **Create Account**: Register a new user
2. **Add Subjects**: Add 2-3 subjects with exam dates
3. **Generate Plan**: Create a study plan for next 7 days
4. **Use Pomodoro**: Start a Pomodoro timer session
5. **Mark Complete**: Mark some sessions as completed
6. **Check Streak**: View your study streak
7. **View Analytics**: Check the analytics dashboard
8. **See Timetable**: View the visual timetable
9. **Unlock Achievements**: Complete sessions to unlock badges

---

## 🔒 Security Recommendations

Before deploying to production:

1. **Password Hashing**: Implement bcrypt/argon2 for password hashing
2. **JWT Tokens**: Add JWT-based authentication instead of localStorage
3. **Environment Variables**: Store sensitive data in Cloudflare secrets
4. **CORS**: Configure proper CORS settings
5. **Rate Limiting**: Add rate limiting to API endpoints
6. **Input Validation**: Add comprehensive input validation
7. **HTTPS**: Ensure all requests use HTTPS (automatic on Cloudflare)

---

## 📊 Monitoring

After deployment, monitor:
- D1 database usage
- Pages analytics
- Error logs in Cloudflare dashboard
- User activity patterns

---

## 🆘 Troubleshooting

### Build Fails
- Check Node.js version (18+)
- Run `npm install` to update dependencies
- Check build logs in Cloudflare dashboard

### Database Issues
- Verify D1 binding is configured correctly
- Check migration files applied successfully
- Test database queries in D1 console

### API Errors
- Check environment variables
- Verify D1 database is accessible
- Review Wrangler logs

---

## 📞 Support

- **GitHub Issues**: For bug reports and feature requests
- **Cloudflare Docs**: https://developers.cloudflare.com/pages/
- **Wrangler Docs**: https://developers.cloudflare.com/workers/wrangler/

---

## 🎉 Success!

Once deployed, your Smart Study Planner will be live and accessible worldwide via Cloudflare's edge network!

**Demo Account for Testing**:
- Email: `demo@student.com`
- Password: `demo123`

(Remember to seed the database if you want demo data)

---

**Project Backup**: https://www.genspark.ai/api/files/s/h2Y6yUE6

**Built with ❤️ for students everywhere!**
