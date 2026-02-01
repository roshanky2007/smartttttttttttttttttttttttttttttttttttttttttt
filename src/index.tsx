import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'

type Bindings = {
  DB: D1Database;
}

const app = new Hono<{ Bindings: Bindings }>()

// Enable CORS for frontend-backend communication
app.use('/api/*', cors())

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))

// ============ AUTH APIs ============
app.post('/api/auth/register', async (c) => {
  try {
    const { email, password, full_name } = await c.req.json()
    
    // Basic validation
    if (!email || !password || !full_name) {
      return c.json({ error: 'All fields are required' }, 400)
    }

    // Check if user exists
    const existing = await c.env.DB.prepare(
      'SELECT id FROM users WHERE email = ?'
    ).bind(email).first()

    if (existing) {
      return c.json({ error: 'Email already registered' }, 409)
    }

    // For demo purposes, using simple password storage
    // In production, use proper password hashing (bcrypt/argon2)
    const result = await c.env.DB.prepare(
      'INSERT INTO users (email, password, full_name) VALUES (?, ?, ?)'
    ).bind(email, password, full_name).run()

    // Create default user settings
    await c.env.DB.prepare(
      'INSERT INTO user_settings (user_id, daily_study_hours) VALUES (?, ?)'
    ).bind(result.meta.last_row_id, 4.0).run()

    return c.json({ 
      success: true, 
      user: { 
        id: result.meta.last_row_id, 
        email, 
        full_name 
      } 
    })
  } catch (error) {
    console.error('Register error:', error)
    return c.json({ error: 'Registration failed' }, 500)
  }
})

app.post('/api/auth/login', async (c) => {
  try {
    const { email, password } = await c.req.json()
    
    if (!email || !password) {
      return c.json({ error: 'Email and password required' }, 400)
    }

    const user = await c.env.DB.prepare(
      'SELECT id, email, full_name, password FROM users WHERE email = ?'
    ).bind(email).first()

    if (!user || user.password !== password) {
      return c.json({ error: 'Invalid credentials' }, 401)
    }

    return c.json({ 
      success: true, 
      user: { 
        id: user.id, 
        email: user.email, 
        full_name: user.full_name 
      } 
    })
  } catch (error) {
    console.error('Login error:', error)
    return c.json({ error: 'Login failed' }, 500)
  }
})

// ============ DASHBOARD APIs ============
app.get('/api/dashboard/:userId', async (c) => {
  try {
    const userId = c.req.param('userId')

    // Get subjects with progress
    const subjects = await c.env.DB.prepare(`
      SELECT 
        id, name, exam_date, difficulty_level, 
        total_topics, completed_topics, priority_score,
        CAST((julianday(exam_date) - julianday('now')) AS INTEGER) as days_remaining
      FROM subjects 
      WHERE user_id = ?
      ORDER BY exam_date ASC
    `).bind(userId).all()

    // Get today's study plan
    const todayPlans = await c.env.DB.prepare(`
      SELECT 
        sp.id, sp.planned_hours, sp.actual_hours, sp.status, sp.topics_covered,
        s.name as subject_name, s.difficulty_level
      FROM study_plans sp
      JOIN subjects s ON sp.subject_id = s.id
      WHERE sp.user_id = ? AND sp.study_date = date('now')
      ORDER BY sp.id
    `).bind(userId).all()

    // Get upcoming plans (next 7 days)
    const upcomingPlans = await c.env.DB.prepare(`
      SELECT 
        sp.id, sp.study_date, sp.planned_hours, sp.status,
        s.name as subject_name, s.difficulty_level
      FROM study_plans sp
      JOIN subjects s ON sp.subject_id = s.id
      WHERE sp.user_id = ? AND sp.study_date > date('now') AND sp.study_date <= date('now', '+7 days')
      ORDER BY sp.study_date ASC
    `).bind(userId).all()

    // Get study statistics
    const stats = await c.env.DB.prepare(`
      SELECT 
        COUNT(DISTINCT subject_id) as total_subjects,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_sessions,
        SUM(actual_hours) as total_hours_studied
      FROM study_plans
      WHERE user_id = ?
    `).bind(userId).first()

    return c.json({
      subjects: subjects.results || [],
      todayPlans: todayPlans.results || [],
      upcomingPlans: upcomingPlans.results || [],
      stats: stats || { total_subjects: 0, completed_sessions: 0, total_hours_studied: 0 }
    })
  } catch (error) {
    console.error('Dashboard error:', error)
    return c.json({ error: 'Failed to load dashboard' }, 500)
  }
})

// ============ SUBJECTS APIs ============
app.get('/api/subjects/:userId', async (c) => {
  try {
    const userId = c.req.param('userId')
    const subjects = await c.env.DB.prepare(`
      SELECT 
        id, name, exam_date, difficulty_level, 
        total_topics, completed_topics, priority_score,
        CAST((julianday(exam_date) - julianday('now')) AS INTEGER) as days_remaining
      FROM subjects 
      WHERE user_id = ?
      ORDER BY exam_date ASC
    `).bind(userId).all()

    return c.json({ subjects: subjects.results || [] })
  } catch (error) {
    return c.json({ error: 'Failed to load subjects' }, 500)
  }
})

app.post('/api/subjects', async (c) => {
  try {
    const { user_id, name, exam_date, difficulty_level, total_topics } = await c.req.json()
    
    if (!user_id || !name || !exam_date || !difficulty_level) {
      return c.json({ error: 'Missing required fields' }, 400)
    }

    // Calculate priority score based on difficulty and days remaining
    const daysRemaining = Math.floor((new Date(exam_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    let priority_score = 50
    if (difficulty_level === 'hard') priority_score += 30
    else if (difficulty_level === 'medium') priority_score += 15
    if (daysRemaining < 7) priority_score += 30
    else if (daysRemaining < 14) priority_score += 20
    else if (daysRemaining < 30) priority_score += 10

    const result = await c.env.DB.prepare(`
      INSERT INTO subjects (user_id, name, exam_date, difficulty_level, total_topics, priority_score)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(user_id, name, exam_date, difficulty_level, total_topics || 0, priority_score).run()

    return c.json({ success: true, id: result.meta.last_row_id })
  } catch (error) {
    console.error('Add subject error:', error)
    return c.json({ error: 'Failed to add subject' }, 500)
  }
})

app.put('/api/subjects/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const { name, exam_date, difficulty_level, total_topics, completed_topics } = await c.req.json()

    await c.env.DB.prepare(`
      UPDATE subjects 
      SET name = ?, exam_date = ?, difficulty_level = ?, total_topics = ?, completed_topics = ?
      WHERE id = ?
    `).bind(name, exam_date, difficulty_level, total_topics, completed_topics, id).run()

    return c.json({ success: true })
  } catch (error) {
    return c.json({ error: 'Failed to update subject' }, 500)
  }
})

app.delete('/api/subjects/:id', async (c) => {
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare('DELETE FROM subjects WHERE id = ?').bind(id).run()
    return c.json({ success: true })
  } catch (error) {
    return c.json({ error: 'Failed to delete subject' }, 500)
  }
})

// ============ STUDY PLANS APIs ============
app.post('/api/study-plans/generate', async (c) => {
  try {
    const { user_id, daily_hours, start_date, end_date } = await c.req.json()

    // Get user's subjects
    const subjects = await c.env.DB.prepare(`
      SELECT id, name, exam_date, difficulty_level, total_topics, completed_topics, priority_score
      FROM subjects 
      WHERE user_id = ? AND exam_date >= date('now')
      ORDER BY priority_score DESC, exam_date ASC
    `).bind(user_id).all()

    if (!subjects.results || subjects.results.length === 0) {
      return c.json({ error: 'No subjects found' }, 404)
    }

    // Clear existing plans in the date range
    await c.env.DB.prepare(`
      DELETE FROM study_plans 
      WHERE user_id = ? AND study_date >= ? AND study_date <= ?
    `).bind(user_id, start_date, end_date).run()

    // Generate study plans
    const plans = []
    const startDateTime = new Date(start_date)
    const endDateTime = new Date(end_date)
    const subjectsList = subjects.results as any[]

    for (let d = new Date(startDateTime); d <= endDateTime; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0]
      let remainingHours = daily_hours

      // Allocate hours to subjects based on priority
      for (const subject of subjectsList) {
        if (remainingHours <= 0) break

        // Skip if exam already passed
        if (new Date(subject.exam_date) < d) continue

        // Allocate hours based on difficulty and priority
        let allocatedHours = 0
        if (subject.difficulty_level === 'hard') {
          allocatedHours = Math.min(2.5, remainingHours)
        } else if (subject.difficulty_level === 'medium') {
          allocatedHours = Math.min(2.0, remainingHours)
        } else {
          allocatedHours = Math.min(1.5, remainingHours)
        }

        if (allocatedHours > 0) {
          plans.push({
            user_id,
            subject_id: subject.id,
            study_date: dateStr,
            planned_hours: allocatedHours,
            status: 'pending'
          })
          remainingHours -= allocatedHours
        }
      }
    }

    // Insert plans
    for (const plan of plans) {
      await c.env.DB.prepare(`
        INSERT INTO study_plans (user_id, subject_id, study_date, planned_hours, status)
        VALUES (?, ?, ?, ?, ?)
      `).bind(plan.user_id, plan.subject_id, plan.study_date, plan.planned_hours, plan.status).run()
    }

    return c.json({ success: true, plans_created: plans.length })
  } catch (error) {
    console.error('Generate plans error:', error)
    return c.json({ error: 'Failed to generate study plans' }, 500)
  }
})

app.get('/api/study-plans/:userId', async (c) => {
  try {
    const userId = c.req.param('userId')
    const { start_date, end_date } = c.req.query()

    let query = `
      SELECT 
        sp.id, sp.study_date, sp.planned_hours, sp.actual_hours, 
        sp.status, sp.topics_covered, sp.notes,
        s.name as subject_name, s.difficulty_level
      FROM study_plans sp
      JOIN subjects s ON sp.subject_id = s.id
      WHERE sp.user_id = ?
    `

    const params: any[] = [userId]

    if (start_date) {
      query += ' AND sp.study_date >= ?'
      params.push(start_date)
    }
    if (end_date) {
      query += ' AND sp.study_date <= ?'
      params.push(end_date)
    }

    query += ' ORDER BY sp.study_date ASC'

    const result = await c.env.DB.prepare(query).bind(...params).all()

    return c.json({ plans: result.results || [] })
  } catch (error) {
    return c.json({ error: 'Failed to load study plans' }, 500)
  }
})

app.put('/api/study-plans/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const { actual_hours, status, topics_covered, notes } = await c.req.json()

    await c.env.DB.prepare(`
      UPDATE study_plans 
      SET actual_hours = ?, status = ?, topics_covered = ?, notes = ?
      WHERE id = ?
    `).bind(actual_hours, status, topics_covered, notes, id).run()

    // Update subject progress if completed
    if (status === 'completed') {
      const plan = await c.env.DB.prepare(`
        SELECT subject_id FROM study_plans WHERE id = ?
      `).bind(id).first()

      if (plan) {
        await c.env.DB.prepare(`
          UPDATE subjects 
          SET completed_topics = completed_topics + 1
          WHERE id = ?
        `).bind(plan.subject_id).run()
      }
    }

    return c.json({ success: true })
  } catch (error) {
    return c.json({ error: 'Failed to update study plan' }, 500)
  }
})

// ============ USER SETTINGS APIs ============
app.get('/api/settings/:userId', async (c) => {
  try {
    const userId = c.req.param('userId')
    const settings = await c.env.DB.prepare(`
      SELECT * FROM user_settings WHERE user_id = ?
    `).bind(userId).first()

    return c.json({ settings: settings || {} })
  } catch (error) {
    return c.json({ error: 'Failed to load settings' }, 500)
  }
})

app.put('/api/settings/:userId', async (c) => {
  try {
    const userId = c.req.param('userId')
    const { daily_study_hours, study_start_time, study_end_time, break_duration, notifications_enabled, theme } = await c.req.json()

    await c.env.DB.prepare(`
      UPDATE user_settings 
      SET daily_study_hours = ?, study_start_time = ?, study_end_time = ?, 
          break_duration = ?, notifications_enabled = ?, theme = ?
      WHERE user_id = ?
    `).bind(daily_study_hours, study_start_time, study_end_time, break_duration, notifications_enabled, theme, userId).run()

    return c.json({ success: true })
  } catch (error) {
    return c.json({ error: 'Failed to update settings' }, 500)
  }
})

// ============ FRONTEND ROUTE ============
app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Smart Study Planner</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <script>
          tailwind.config = {
            theme: {
              extend: {
                colors: {
                  primary: '#6366f1',
                  secondary: '#8b5cf6',
                }
              }
            }
          }
        </script>
        <style>
          .gradient-bg {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          }
          .card-hover:hover {
            transform: translateY(-4px);
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
            transition: all 0.3s ease;
          }
          .progress-ring {
            transform: rotate(-90deg);
          }
        </style>
    </head>
    <body class="bg-gray-50">
        <div id="app"></div>
        
        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/dayjs@1.11.10/dayjs.min.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
        <script src="/static/app.js"></script>
    </body>
    </html>
  `)
})

export default app
