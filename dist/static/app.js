// Smart Study Planner - Enhanced Frontend Application

// State Management
const state = {
  currentUser: null,
  currentPage: 'login',
  subjects: [],
  todayPlans: [],
  upcomingPlans: [],
  allPlans: [],
  stats: {},
  streakData: null,
  achievements: [],
  pomodoroTimer: null,
  pomodoroState: {
    isRunning: false,
    isPaused: false,
    minutes: 25,
    seconds: 0,
    type: 'work', // 'work' or 'break'
    currentPlanId: null
  },
  isLoading: false
};

// API Base URL
const API_BASE = window.location.origin + '/api';

// ============ UTILITY FUNCTIONS ============
function showLoading(show = true) {
  state.isLoading = show;
  const loader = document.getElementById('loading-overlay');
  if (loader) {
    loader.style.display = show ? 'flex' : 'none';
  }
}

function showNotification(message, type = 'info') {
  const colors = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-blue-500',
    warning: 'bg-yellow-500'
  };

  const notification = document.createElement('div');
  notification.className = `fixed top-4 right-4 ${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg z-50 transform transition-all duration-300`;
  notification.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'} mr-2"></i>${message}`;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.opacity = '0';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

function formatDate(dateStr) {
  return dayjs(dateStr).format('MMM DD, YYYY');
}

function formatTime(dateStr) {
  return dayjs(dateStr).format('HH:mm');
}

function getDaysRemaining(examDate) {
  const days = dayjs(examDate).diff(dayjs(), 'day');
  return days;
}

function getProgressPercentage(completed, total) {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}

// ============ POMODORO TIMER FUNCTIONS ============
function startPomodoro(planId = null) {
  if (state.pomodoroState.isRunning && !state.pomodoroState.isPaused) {
    showNotification('Timer is already running!', 'warning');
    return;
  }

  state.pomodoroState.currentPlanId = planId;
  state.pomodoroState.isRunning = true;
  state.pomodoroState.isPaused = false;

  if (!state.pomodoroTimer) {
    state.pomodoroTimer = setInterval(() => {
      if (state.pomodoroState.isPaused) return;

      if (state.pomodoroState.seconds === 0) {
        if (state.pomodoroState.minutes === 0) {
          // Timer finished
          playNotificationSound();
          if (state.pomodoroState.type === 'work') {
            showNotification('Work session complete! Take a break.', 'success');
            state.pomodoroState.type = 'break';
            state.pomodoroState.minutes = 5;
          } else {
            showNotification('Break complete! Ready for next session.', 'success');
            state.pomodoroState.type = 'work';
            state.pomodoroState.minutes = 25;
          }
          state.pomodoroState.isRunning = false;
          clearInterval(state.pomodoroTimer);
          state.pomodoroTimer = null;
        } else {
          state.pomodoroState.minutes--;
          state.pomodoroState.seconds = 59;
        }
      } else {
        state.pomodoroState.seconds--;
      }
      updatePomodoroDisplay();
    }, 1000);
  }
  updatePomodoroDisplay();
}

function pausePomodoro() {
  state.pomodoroState.isPaused = true;
  updatePomodoroDisplay();
}

function resumePomodoro() {
  state.pomodoroState.isPaused = false;
  updatePomodoroDisplay();
}

function stopPomodoro() {
  state.pomodoroState.isRunning = false;
  state.pomodoroState.isPaused = false;
  state.pomodoroState.minutes = 25;
  state.pomodoroState.seconds = 0;
  state.pomodoroState.type = 'work';
  if (state.pomodoroTimer) {
    clearInterval(state.pomodoroTimer);
    state.pomodoroTimer = null;
  }
  updatePomodoroDisplay();
}

function updatePomodoroDisplay() {
  const display = document.getElementById('pomodoro-display');
  if (display) {
    const mins = String(state.pomodoroState.minutes).padStart(2, '0');
    const secs = String(state.pomodoroState.seconds).padStart(2, '0');
    display.textContent = `${mins}:${secs}`;
  }

  const typeLabel = document.getElementById('pomodoro-type');
  if (typeLabel) {
    typeLabel.textContent = state.pomodoroState.type === 'work' ? 'Focus Time' : 'Break Time';
    typeLabel.className = `text-sm font-semibold ${state.pomodoroState.type === 'work' ? 'text-indigo-600' : 'text-green-600'}`;
  }

  const controls = document.getElementById('pomodoro-controls');
  if (controls) {
    if (!state.pomodoroState.isRunning) {
      controls.innerHTML = `
        <button onclick="startPomodoro()" class="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
          <i class="fas fa-play mr-2"></i>Start
        </button>
      `;
    } else if (state.pomodoroState.isPaused) {
      controls.innerHTML = `
        <button onclick="resumePomodoro()" class="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
          <i class="fas fa-play mr-2"></i>Resume
        </button>
        <button onclick="stopPomodoro()" class="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700">
          <i class="fas fa-stop mr-2"></i>Stop
        </button>
      `;
    } else {
      controls.innerHTML = `
        <button onclick="pausePomodoro()" class="flex-1 bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700">
          <i class="fas fa-pause mr-2"></i>Pause
        </button>
        <button onclick="stopPomodoro()" class="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700">
          <i class="fas fa-stop mr-2"></i>Stop
        </button>
      `;
    }
  }
}

function playNotificationSound() {
  const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUKrj7rdkGwc5k9n0yX4xBSl+zPLaizsKFGS56+yrVxQKR6Hh8r5uIgUtg9Dy2Ik3CBtpvPDmnE4MDlCq4+63ZBsHOJPZ9Ml+MQUpfsz02Ys7ChRkuevtvVoUC0ei4vK+bSIFLYPQ8tiJNwgbabzw5pxODA5QquPut2QbBziT2fTJfjEFKX7M9NmLOwoUZLnr7b1aFAtHouLyvm0iBSyD0PLYiTcIG2m88OacTgwOT6rj7rdkGwc4k9n0yX4xBSl+zPTZizsKFGS56+29WhQLR6Li8r5tIgUsg9Dy2Ik3CBtpvPDmnE4MDk+q4+63ZBsHOJPZ9Ml+MQUpfsz02Ys7ChRkuevtvVoUC0ei4vK+bSIFLIPQ8tiJNwgbabzw5pxODA5PquPut2QbBziT2fTJfjEFKX7M9NmLOwoUZLnr7b1aFAtHouLyvm0iBSyD0PLYiTcIG2m88OacTgwOT6rj7rdkGwc4k9n0yX4xBSl+zPTZizsKFGS56+29WhQLR6Li8r5tIgUsg9Dy2Ik3CBtpvPDmnE4MDk+q4+63ZBsHOJPZ9Ml+MQUpfsz02Ys7ChRkuevtvVoUC0ei4vK+bSIFLIPQ8tiJNwgbabzw5pxODA5PquPut2QbBziT2fTJfjEFKX7M9NmLOwoUZLnr7b1aFAtHouLyvm0iBSyD0PLYiTcIG2m88OacTgwOT6rj7rdkGwc4k9n0yX4xBSl+zPTZizsKFGS56+29WhQLR6Li8r5tIgUsg9Dy2Ik3CBtpvPDmnE4MDk+q4+63ZBsHOJPZ9Ml+MQUpfsz02Ys7ChRkuevtvVoUC0ei4vK+bSIFLIPQ8tiJNwgbabzw5pxODA5PquPut2QbBziT2fTJfjEFKX7M9NmLOwoUZLnr7b1aFAtHouLyvm0iBSyD0PLYiTcIG2m88OacTgwOT6rj7rdkGwc4k9n0yX4xBSl+zPTZizsKFGS56+29WhQLR6Li8r5tIgUsg9Dy2Ik3CBtpvPDmnE4MDk+q4+63ZBsHOJPZ9Ml+MQUpfsz02Ys7ChRkuevtvVoUC0ei4vK+bSIFLIPQ8tiJNwgbabzw5pxODA5PquPut2QbBziT2fTJfjEFKX7M9NmLOwoUZLnr7b1aFAtHouLyvm0iBSyD0PLYiTcIG2m88OacTgwOT6rj7rdkGwc4k9n0yX4xBSl+zPTZizsKFGS56+29WhQLR6Li8r5tIgUsg9Dy2Ik3CBtpvPDmnE4MDk+q4+63ZBsHOJPZ9Ml+MQUpfsz02Ys7ChRkuevtvVoUC0ei4vK+bSIFLIPQ8tiJNwgbabzw5pxODA5PquPut2QbBziT2fTJfjEFKX7M9NmLOwoUZLnr7b1aFAtHouLyvm0iBSyD0PLYiTcIG2m88OacTgwOT6rj7rdkGwc4k9n0yX4xBSl+zPTZizsKFGS56+29WhQLR6Li8r5tIgU=');
  audio.play().catch(() => {});
}

// ============ STREAK FUNCTIONS ============
function calculateStreak() {
  // Calculate current study streak
  const sessions = state.allPlans.filter(p => p.status === 'completed').sort((a, b) => new Date(b.study_date) - new Date(a.study_date));
  
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  let lastDate = dayjs();

  for (let i = 0; i < sessions.length; i++) {
    const sessionDate = dayjs(sessions[i].study_date);
    const daysDiff = lastDate.diff(sessionDate, 'day');

    if (daysDiff <= 1) {
      tempStreak++;
      if (i === 0) currentStreak = tempStreak;
      longestStreak = Math.max(longestStreak, tempStreak);
    } else {
      tempStreak = 1;
    }
    lastDate = sessionDate;
  }

  state.streakData = {
    current: currentStreak,
    longest: longestStreak,
    totalSessions: sessions.length
  };
}

// ============ ACHIEVEMENTS FUNCTIONS ============
function checkAchievements() {
  const achievements = [
    { id: 'first_session', name: 'First Step', description: 'Complete your first study session', icon: 'fa-star', color: 'yellow', condition: () => state.stats.completed_sessions >= 1 },
    { id: 'week_warrior', name: 'Week Warrior', description: 'Study for 7 days straight', icon: 'fa-fire', color: 'orange', condition: () => state.streakData?.current >= 7 },
    { id: 'marathon', name: 'Marathon Student', description: 'Complete 50 study sessions', icon: 'fa-trophy', color: 'gold', condition: () => state.stats.completed_sessions >= 50 },
    { id: 'early_bird', name: 'Early Bird', description: 'Study 10 hours in total', icon: 'fa-sun', color: 'yellow', condition: () => state.stats.total_hours_studied >= 10 },
    { id: 'dedicated', name: 'Dedicated Learner', description: 'Study 100 hours in total', icon: 'fa-medal', color: 'purple', condition: () => state.stats.total_hours_studied >= 100 },
    { id: 'subject_master', name: 'Subject Master', description: 'Complete all topics in a subject', icon: 'fa-graduation-cap', color: 'blue', condition: () => state.subjects.some(s => s.completed_topics > 0 && s.completed_topics >= s.total_topics) },
    { id: 'consistent', name: 'Consistent', description: 'Maintain a 14-day streak', icon: 'fa-chart-line', color: 'green', condition: () => state.streakData?.current >= 14 },
    { id: 'dedicated_month', name: 'Monthly Dedication', description: 'Maintain a 30-day streak', icon: 'fa-calendar-check', color: 'indigo', condition: () => state.streakData?.current >= 30 }
  ];

  state.achievements = achievements.filter(a => a.condition());
}

// ============ AUTH FUNCTIONS ============
async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  try {
    showLoading(true);
    const response = await axios.post(`${API_BASE}/auth/login`, { email, password });
    
    if (response.data.success) {
      state.currentUser = response.data.user;
      localStorage.setItem('studyPlannerUser', JSON.stringify(response.data.user));
      showNotification('Login successful!', 'success');
      navigateTo('dashboard');
      await loadDashboard();
    }
  } catch (error) {
    showNotification(error.response?.data?.error || 'Login failed', 'error');
  } finally {
    showLoading(false);
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const email = document.getElementById('register-email').value;
  const password = document.getElementById('register-password').value;
  const full_name = document.getElementById('register-name').value;

  try {
    showLoading(true);
    const response = await axios.post(`${API_BASE}/auth/register`, { email, password, full_name });
    
    if (response.data.success) {
      showNotification('Registration successful! Please login.', 'success');
      navigateTo('login');
    }
  } catch (error) {
    showNotification(error.response?.data?.error || 'Registration failed', 'error');
  } finally {
    showLoading(false);
  }
}

function logout() {
  state.currentUser = null;
  localStorage.removeItem('studyPlannerUser');
  navigateTo('login');
  showNotification('Logged out successfully', 'info');
}

// ============ NAVIGATION ============
function navigateTo(page) {
  state.currentPage = page;
  render();
}

// ============ DATA LOADING ============
async function loadDashboard() {
  if (!state.currentUser) return;
  
  try {
    showLoading(true);
    const response = await axios.get(`${API_BASE}/dashboard/${state.currentUser.id}`);
    state.subjects = response.data.subjects || [];
    state.todayPlans = response.data.todayPlans || [];
    state.upcomingPlans = response.data.upcomingPlans || [];
    state.stats = response.data.stats || {};

    // Load all plans for analytics
    const plansResponse = await axios.get(`${API_BASE}/study-plans/${state.currentUser.id}`);
    state.allPlans = plansResponse.data.plans || [];

    calculateStreak();
    checkAchievements();
  } catch (error) {
    showNotification('Failed to load dashboard', 'error');
  } finally {
    showLoading(false);
  }
}

async function loadSubjects() {
  if (!state.currentUser) return;
  
  try {
    showLoading(true);
    const response = await axios.get(`${API_BASE}/subjects/${state.currentUser.id}`);
    state.subjects = response.data.subjects || [];
  } catch (error) {
    showNotification('Failed to load subjects', 'error');
  } finally {
    showLoading(false);
  }
}

async function addSubject(subjectData) {
  try {
    showLoading(true);
    await axios.post(`${API_BASE}/subjects`, {
      ...subjectData,
      user_id: state.currentUser.id
    });
    showNotification('Subject added successfully!', 'success');
    await loadSubjects();
  } catch (error) {
    showNotification('Failed to add subject', 'error');
  } finally {
    showLoading(false);
  }
}

async function deleteSubject(id) {
  if (!confirm('Are you sure you want to delete this subject?')) return;
  
  try {
    showLoading(true);
    await axios.delete(`${API_BASE}/subjects/${id}`);
    showNotification('Subject deleted successfully!', 'success');
    await loadSubjects();
    render(); // Re-render the page after deleting
  } catch (error) {
    console.error('Delete error:', error);
    showNotification('Failed to delete subject', 'error');
  } finally {
    showLoading(false);
  }
}

async function generateStudyPlan() {
  const dailyHours = parseFloat(document.getElementById('daily-hours').value);
  const startDate = document.getElementById('start-date').value;
  const endDate = document.getElementById('end-date').value;

  if (!dailyHours || !startDate || !endDate) {
    showNotification('Please fill all fields', 'warning');
    return;
  }

  try {
    showLoading(true);
    const response = await axios.post(`${API_BASE}/study-plans/generate`, {
      user_id: state.currentUser.id,
      daily_hours: dailyHours,
      start_date: startDate,
      end_date: endDate
    });
    showNotification(`Study plan generated! ${response.data.plans_created} sessions created.`, 'success');
    await loadDashboard();
    navigateTo('dashboard');
  } catch (error) {
    showNotification(error.response?.data?.error || 'Failed to generate study plan', 'error');
  } finally {
    showLoading(false);
  }
}

async function updateStudyPlan(planId, updates) {
  try {
    await axios.put(`${API_BASE}/study-plans/${planId}`, updates);
    showNotification('Progress updated!', 'success');
    await loadDashboard();
  } catch (error) {
    showNotification('Failed to update progress', 'error');
  }
}

// ============ RENDER FUNCTIONS ============
function renderLoginPage() {
  return `
    <div class="min-h-screen gradient-bg flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div class="text-center mb-8">
          <div class="inline-block bg-indigo-100 rounded-full p-4 mb-4">
            <i class="fas fa-graduation-cap text-4xl text-indigo-600"></i>
          </div>
          <h1 class="text-3xl font-bold text-gray-800">Smart Study Planner</h1>
          <p class="text-gray-600 mt-2">Organize, Plan, Succeed</p>
        </div>

        <div class="mb-6">
          <div class="flex border-b border-gray-200">
            <button class="flex-1 py-3 text-center font-semibold border-b-2 border-indigo-600 text-indigo-600" id="login-tab">
              Login
            </button>
            <button class="flex-1 py-3 text-center font-semibold text-gray-500 hover:text-indigo-600" id="register-tab" onclick="navigateTo('register')">
              Register
            </button>
          </div>
        </div>

        <form onsubmit="handleLogin(event)" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input type="email" id="login-email" value="demo@student.com" required
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input type="password" id="login-password" value="demo123" required
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
          </div>
          <button type="submit" class="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors">
            <i class="fas fa-sign-in-alt mr-2"></i>Login
          </button>
        </form>

        <div class="mt-6 p-4 bg-blue-50 rounded-lg">
          <p class="text-sm text-blue-800">
            <i class="fas fa-info-circle mr-2"></i>
            <strong>Demo Account:</strong><br>
            Email: demo@student.com<br>
            Password: demo123
          </p>
        </div>
      </div>
    </div>
  `;
}

function renderRegisterPage() {
  return `
    <div class="min-h-screen gradient-bg flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div class="text-center mb-8">
          <div class="inline-block bg-indigo-100 rounded-full p-4 mb-4">
            <i class="fas fa-user-plus text-4xl text-indigo-600"></i>
          </div>
          <h1 class="text-3xl font-bold text-gray-800">Create Account</h1>
          <p class="text-gray-600 mt-2">Start your study journey</p>
        </div>

        <div class="mb-6">
          <div class="flex border-b border-gray-200">
            <button class="flex-1 py-3 text-center font-semibold text-gray-500 hover:text-indigo-600" onclick="navigateTo('login')">
              Login
            </button>
            <button class="flex-1 py-3 text-center font-semibold border-b-2 border-indigo-600 text-indigo-600">
              Register
            </button>
          </div>
        </div>

        <form onsubmit="handleRegister(event)" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
            <input type="text" id="register-name" required
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input type="email" id="register-email" required
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input type="password" id="register-password" required minlength="6"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
          </div>
          <button type="submit" class="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors">
            <i class="fas fa-user-plus mr-2"></i>Create Account
          </button>
        </form>
      </div>
    </div>
  `;
}

function renderDashboard() {
  const todayProgress = state.todayPlans.length > 0 
    ? Math.round((state.todayPlans.filter(p => p.status === 'completed').length / state.todayPlans.length) * 100)
    : 0;

  const totalHoursToday = state.todayPlans.reduce((sum, p) => sum + (p.actual_hours || 0), 0);
  const plannedHoursToday = state.todayPlans.reduce((sum, p) => sum + p.planned_hours, 0);

  return `
    ${renderNavbar()}
    <div class="max-w-7xl mx-auto p-6">
      <!-- Welcome Section with Streak -->
      <div class="mb-8 flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-800">Welcome back, ${state.currentUser.full_name}!</h1>
          <p class="text-gray-600 mt-2">Here's your study progress today</p>
        </div>
        <div class="bg-gradient-to-r from-orange-400 to-red-500 text-white rounded-xl p-4 shadow-lg">
          <div class="flex items-center space-x-3">
            <i class="fas fa-fire text-3xl"></i>
            <div>
              <p class="text-sm opacity-90">Current Streak</p>
              <p class="text-2xl font-bold">${state.streakData?.current || 0} days</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <div class="bg-white rounded-xl shadow-md p-6 card-hover">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">Total Subjects</p>
              <p class="text-3xl font-bold text-indigo-600 mt-2">${state.subjects.length}</p>
            </div>
            <div class="bg-indigo-100 rounded-full p-4">
              <i class="fas fa-book text-2xl text-indigo-600"></i>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-md p-6 card-hover">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">Today's Progress</p>
              <p class="text-3xl font-bold text-green-600 mt-2">${todayProgress}%</p>
            </div>
            <div class="bg-green-100 rounded-full p-4">
              <i class="fas fa-check-circle text-2xl text-green-600"></i>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-md p-6 card-hover">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">Hours Studied</p>
              <p class="text-3xl font-bold text-blue-600 mt-2">${totalHoursToday.toFixed(1)}h</p>
              <p class="text-xs text-gray-500 mt-1">of ${plannedHoursToday.toFixed(1)}h planned</p>
            </div>
            <div class="bg-blue-100 rounded-full p-4">
              <i class="fas fa-clock text-2xl text-blue-600"></i>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-md p-6 card-hover">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">Completed Sessions</p>
              <p class="text-3xl font-bold text-purple-600 mt-2">${state.stats.completed_sessions || 0}</p>
            </div>
            <div class="bg-purple-100 rounded-full p-4">
              <i class="fas fa-trophy text-2xl text-purple-600"></i>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-md p-6 card-hover">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">Achievements</p>
              <p class="text-3xl font-bold text-yellow-600 mt-2">${state.achievements.length}</p>
            </div>
            <div class="bg-yellow-100 rounded-full p-4">
              <i class="fas fa-medal text-2xl text-yellow-600"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Today's Study Plan with Pomodoro -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Pomodoro Timer -->
          <div class="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-xl font-bold">
                <i class="fas fa-stopwatch mr-2"></i>Pomodoro Timer
              </h2>
              <div id="pomodoro-type" class="text-sm font-semibold">Focus Time</div>
            </div>
            <div class="text-center">
              <div id="pomodoro-display" class="text-6xl font-bold mb-6">25:00</div>
              <div id="pomodoro-controls" class="flex space-x-3">
                <button onclick="startPomodoro()" class="flex-1 bg-white text-indigo-600 px-4 py-2 rounded-lg hover:bg-gray-100 font-semibold">
                  <i class="fas fa-play mr-2"></i>Start
                </button>
              </div>
            </div>
          </div>

          <!-- Today's Tasks -->
          <div class="bg-white rounded-xl shadow-md p-6">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-bold text-gray-800">
                <i class="fas fa-calendar-day mr-2 text-indigo-600"></i>Today's Study Plan
              </h2>
              <button onclick="navigateTo('timetable')" class="text-indigo-600 hover:text-indigo-800 text-sm font-semibold">
                View Timetable <i class="fas fa-arrow-right ml-1"></i>
              </button>
            </div>

            ${state.todayPlans.length === 0 ? `
              <div class="text-center py-12">
                <i class="fas fa-calendar-plus text-6xl text-gray-300 mb-4"></i>
                <p class="text-gray-600 mb-4">No study sessions planned for today</p>
                <button onclick="navigateTo('planner')" class="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700">
                  Generate Study Plan
                </button>
              </div>
            ` : `
              <div class="space-y-4">
                ${state.todayPlans.map(plan => `
                  <div class="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 transition-colors">
                    <div class="flex items-center justify-between mb-2">
                      <div class="flex items-center space-x-3">
                        <div class="w-2 h-2 rounded-full ${
                          plan.difficulty_level === 'hard' ? 'bg-red-500' :
                          plan.difficulty_level === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                        }"></div>
                        <h3 class="font-semibold text-gray-800">${plan.subject_name}</h3>
                        <span class="text-xs px-2 py-1 rounded-full ${
                          plan.status === 'completed' ? 'bg-green-100 text-green-800' :
                          plan.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }">${plan.status}</span>
                      </div>
                      <span class="text-sm text-gray-600">${plan.planned_hours}h planned</span>
                    </div>
                    
                    ${plan.status === 'pending' ? `
                      <div class="flex space-x-2 mt-3">
                        <button onclick="startPomodoro(${plan.id})" 
                          class="flex-1 bg-indigo-500 text-white px-4 py-2 rounded-lg hover:bg-indigo-600 text-sm">
                          <i class="fas fa-stopwatch mr-1"></i>Start Timer
                        </button>
                        <button onclick="markAsCompleted(${plan.id}, ${plan.planned_hours})" 
                          class="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 text-sm">
                          <i class="fas fa-check mr-1"></i>Complete
                        </button>
                        <button onclick="markAsSkipped(${plan.id})" 
                          class="flex-1 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 text-sm">
                          <i class="fas fa-times mr-1"></i>Skip
                        </button>
                      </div>
                    ` : plan.status === 'completed' ? `
                      <div class="mt-2 text-sm text-green-600">
                        <i class="fas fa-check-circle mr-1"></i>
                        Completed ${plan.actual_hours}h of study
                      </div>
                    ` : ''}
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </div>

        <!-- Sidebar -->
        <div class="space-y-6">
          <!-- Achievements -->
          <div class="bg-white rounded-xl shadow-md p-6">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-xl font-bold text-gray-800">
                <i class="fas fa-trophy mr-2 text-yellow-500"></i>Achievements
              </h2>
              <button onclick="navigateTo('achievements')" class="text-indigo-600 hover:text-indigo-800 text-sm font-semibold">
                View All
              </button>
            </div>
            ${state.achievements.length === 0 ? `
              <p class="text-gray-600 text-sm text-center py-4">Keep studying to unlock achievements!</p>
            ` : `
              <div class="space-y-3">
                ${state.achievements.slice(0, 3).map(achievement => `
                  <div class="flex items-center space-x-3 bg-${achievement.color}-50 p-3 rounded-lg">
                    <i class="fas ${achievement.icon} text-2xl text-${achievement.color}-600"></i>
                    <div class="flex-1">
                      <p class="font-semibold text-gray-800 text-sm">${achievement.name}</p>
                      <p class="text-xs text-gray-600">${achievement.description}</p>
                    </div>
                  </div>
                `).join('')}
              </div>
            `}
          </div>

          <!-- Subjects Overview -->
          <div class="bg-white rounded-xl shadow-md p-6">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-bold text-gray-800">
                <i class="fas fa-book-open mr-2 text-indigo-600"></i>Subjects
              </h2>
              <button onclick="navigateTo('subjects')" class="text-indigo-600 hover:text-indigo-800 text-sm font-semibold">
                Manage
              </button>
            </div>

            <div class="space-y-4">
              ${state.subjects.slice(0, 5).map(subject => {
                const progress = getProgressPercentage(subject.completed_topics, subject.total_topics);
                const daysLeft = getDaysRemaining(subject.exam_date);
                return `
                  <div class="border-l-4 ${
                    subject.difficulty_level === 'hard' ? 'border-red-500' :
                    subject.difficulty_level === 'medium' ? 'border-yellow-500' : 'border-green-500'
                  } bg-gray-50 rounded-r-lg p-3">
                    <div class="flex items-center justify-between mb-2">
                      <h3 class="font-semibold text-gray-800 text-sm">${subject.name}</h3>
                      <span class="text-xs px-2 py-1 rounded-full ${
                        daysLeft < 7 ? 'bg-red-100 text-red-800' :
                        daysLeft < 14 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }">${daysLeft}d left</span>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                      <div class="bg-indigo-600 h-2 rounded-full" style="width: ${progress}%"></div>
                    </div>
                    <p class="text-xs text-gray-600">${subject.completed_topics}/${subject.total_topics} topics • ${progress}%</p>
                  </div>
                `;
              }).join('')}

              ${state.subjects.length === 0 ? `
                <div class="text-center py-8">
                  <i class="fas fa-book text-4xl text-gray-300 mb-3"></i>
                  <p class="text-gray-600 text-sm mb-3">No subjects added yet</p>
                  <button onclick="navigateTo('subjects')" class="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700">
                    Add Subject
                  </button>
                </div>
              ` : ''}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderSubjectsPage() {
  return `
    ${renderNavbar()}
    <div class="max-w-7xl mx-auto p-6">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-3xl font-bold text-gray-800">My Subjects</h1>
          <p class="text-gray-600 mt-2">Manage your subjects and track progress</p>
        </div>
        <button onclick="showAddSubjectModal()" class="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 font-semibold">
          <i class="fas fa-plus mr-2"></i>Add Subject
        </button>
      </div>

      ${state.subjects.length === 0 ? `
        <div class="bg-white rounded-xl shadow-md p-12 text-center">
          <i class="fas fa-book text-6xl text-gray-300 mb-4"></i>
          <h2 class="text-2xl font-bold text-gray-800 mb-2">No Subjects Yet</h2>
          <p class="text-gray-600 mb-6">Start by adding your first subject</p>
          <button onclick="showAddSubjectModal()" class="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700">
            <i class="fas fa-plus mr-2"></i>Add Your First Subject
          </button>
        </div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${state.subjects.map(subject => {
            const progress = getProgressPercentage(subject.completed_topics, subject.total_topics);
            const daysLeft = getDaysRemaining(subject.exam_date);
            return `
              <div class="bg-white rounded-xl shadow-md overflow-hidden card-hover">
                <div class="h-2 ${
                  subject.difficulty_level === 'hard' ? 'bg-red-500' :
                  subject.difficulty_level === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                }"></div>
                <div class="p-6">
                  <div class="flex items-center justify-between mb-4">
                    <h3 class="text-xl font-bold text-gray-800">${subject.name}</h3>
                    <button onclick="deleteSubject(${subject.id})" class="text-red-500 hover:text-red-700">
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                  
                  <div class="space-y-3 mb-4">
                    <div class="flex items-center justify-between text-sm">
                      <span class="text-gray-600">
                        <i class="fas fa-calendar mr-2"></i>Exam Date
                      </span>
                      <span class="font-semibold">${formatDate(subject.exam_date)}</span>
                    </div>
                    
                    <div class="flex items-center justify-between text-sm">
                      <span class="text-gray-600">
                        <i class="fas fa-clock mr-2"></i>Time Left
                      </span>
                      <span class="font-semibold px-3 py-1 rounded-full ${
                        daysLeft < 7 ? 'bg-red-100 text-red-800' :
                        daysLeft < 14 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }">${daysLeft} days</span>
                    </div>
                    
                    <div class="flex items-center justify-between text-sm">
                      <span class="text-gray-600">
                        <i class="fas fa-signal mr-2"></i>Difficulty
                      </span>
                      <span class="font-semibold capitalize">${subject.difficulty_level}</span>
                    </div>
                  </div>

                  <div class="mb-3">
                    <div class="flex items-center justify-between text-sm mb-2">
                      <span class="text-gray-600">Progress</span>
                      <span class="font-semibold text-indigo-600">${progress}%</span>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-3">
                      <div class="bg-indigo-600 h-3 rounded-full transition-all" style="width: ${progress}%"></div>
                    </div>
                    <p class="text-xs text-gray-600 mt-1">${subject.completed_topics} of ${subject.total_topics} topics completed</p>
                  </div>

                  <div class="pt-3 border-t border-gray-200">
                    <span class="text-xs px-3 py-1 rounded-full font-semibold ${
                      subject.priority_score >= 80 ? 'bg-red-100 text-red-800' :
                      subject.priority_score >= 60 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }">
                      Priority: ${subject.priority_score}
                    </span>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>

    <!-- Add Subject Modal -->
    <div id="addSubjectModal" class="hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md">
        <h2 class="text-2xl font-bold text-gray-800 mb-6">Add New Subject</h2>
        <form onsubmit="handleAddSubject(event)" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Subject Name</label>
            <input type="text" id="subject-name" required
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Exam Date</label>
            <input type="date" id="subject-exam-date" required min="${new Date().toISOString().split('T')[0]}"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Difficulty Level</label>
            <select id="subject-difficulty" required
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
              <option value="">Select difficulty...</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Total Topics</label>
            <input type="number" id="subject-topics" required min="1" value="10"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
          </div>
          <div class="flex space-x-3 mt-6">
            <button type="button" onclick="hideAddSubjectModal()" class="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400">
              Cancel
            </button>
            <button type="submit" class="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700">
              Add Subject
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function renderPlannerPage() {
  const today = new Date().toISOString().split('T')[0];
  const oneWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  return `
    ${renderNavbar()}
    <div class="max-w-7xl mx-auto p-6">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-800">Study Planner</h1>
        <p class="text-gray-600 mt-2">Generate your personalized study schedule</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Planner Form -->
        <div class="lg:col-span-1 bg-white rounded-xl shadow-md p-6">
          <h2 class="text-xl font-bold text-gray-800 mb-6">
            <i class="fas fa-cog mr-2 text-indigo-600"></i>Plan Settings
          </h2>
          
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Daily Study Hours</label>
              <input type="number" id="daily-hours" value="4" min="1" max="12" step="0.5"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
              <p class="text-xs text-gray-500 mt-1">How many hours per day can you study?</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
              <input type="date" id="start-date" value="${today}" min="${today}"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">End Date</label>
              <input type="date" id="end-date" value="${oneWeek}" min="${today}"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
            </div>

            <button onclick="generateStudyPlan()" class="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700">
              <i class="fas fa-magic mr-2"></i>Generate Study Plan
            </button>
          </div>

          <div class="mt-6 p-4 bg-blue-50 rounded-lg">
            <h3 class="font-semibold text-blue-900 mb-2">
              <i class="fas fa-lightbulb mr-2"></i>Smart Algorithm
            </h3>
            <ul class="text-sm text-blue-800 space-y-1">
              <li>• Prioritizes difficult subjects</li>
              <li>• Considers exam dates</li>
              <li>• Optimizes daily schedule</li>
              <li>• Balances workload evenly</li>
            </ul>
          </div>
        </div>

        <!-- Calendar View -->
        <div class="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
          <h2 class="text-xl font-bold text-gray-800 mb-6">
            <i class="fas fa-calendar-alt mr-2 text-indigo-600"></i>Study Calendar
          </h2>

          ${state.upcomingPlans.length === 0 ? `
            <div class="text-center py-16">
              <i class="fas fa-calendar-plus text-6xl text-gray-300 mb-4"></i>
              <h3 class="text-xl font-bold text-gray-800 mb-2">No Study Plan Yet</h3>
              <p class="text-gray-600 mb-6">Generate a study plan to see your schedule</p>
            </div>
          ` : `
            <div class="space-y-4">
              ${groupPlansByDate(state.upcomingPlans).map(group => `
                <div class="border border-gray-200 rounded-lg p-4">
                  <div class="flex items-center justify-between mb-4">
                    <h3 class="font-bold text-gray-800">
                      <i class="fas fa-calendar-day mr-2 text-indigo-600"></i>
                      ${formatDate(group.date)}
                    </h3>
                    <span class="text-sm text-gray-600">
                      ${group.plans.reduce((sum, p) => sum + p.planned_hours, 0).toFixed(1)} hours
                    </span>
                  </div>
                  <div class="space-y-2">
                    ${group.plans.map(plan => `
                      <div class="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                        <div class="flex items-center space-x-3">
                          <div class="w-2 h-2 rounded-full ${
                            plan.difficulty_level === 'hard' ? 'bg-red-500' :
                            plan.difficulty_level === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                          }"></div>
                          <span class="font-semibold text-gray-800">${plan.subject_name}</span>
                        </div>
                        <span class="text-sm text-gray-600">${plan.planned_hours}h</span>
                      </div>
                    `).join('')}
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

function renderTimetablePage() {
  // Create a PROPER weekly timetable with time slots
  
  // Get next 7 days starting from today
  const weekDates = [];
  for (let i = 0; i < 7; i++) {
    weekDates.push(dayjs().add(i, 'day').format('YYYY-MM-DD'));
  }
  
  // Time slots (9 AM to 9 PM)
  const timeSlots = [
    '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', 
    '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'
  ];
  
  // Group plans by date
  const groupedPlans = {};
  state.allPlans.forEach(plan => {
    if (!groupedPlans[plan.study_date]) {
      groupedPlans[plan.study_date] = [];
    }
    groupedPlans[plan.study_date].push(plan);
  });

  // Subject colors
  const subjectColors = {};
  state.subjects.forEach((subject, index) => {
    const colors = [
      { bg: 'bg-blue-500', text: 'text-white', border: 'border-blue-600' },
      { bg: 'bg-green-500', text: 'text-white', border: 'border-green-600' },
      { bg: 'bg-purple-500', text: 'text-white', border: 'border-purple-600' },
      { bg: 'bg-pink-500', text: 'text-white', border: 'border-pink-600' },
      { bg: 'bg-yellow-500', text: 'text-white', border: 'border-yellow-600' },
      { bg: 'bg-indigo-500', text: 'text-white', border: 'border-indigo-600' },
      { bg: 'bg-red-500', text: 'text-white', border: 'border-red-600' },
      { bg: 'bg-teal-500', text: 'text-white', border: 'border-teal-600' }
    ];
    subjectColors[subject.name] = colors[index % colors.length];
  });
  
  // Assign time slots to plans (distribute plans across the day)
  Object.keys(groupedPlans).forEach(date => {
    const plans = groupedPlans[date];
    plans.forEach((plan, index) => {
      // Distribute plans across available time slots
      const slotsNeeded = Math.ceil(plan.planned_hours);
      plan.startSlot = (index * 2) % (timeSlots.length - 2); // Distribute throughout day
      plan.endSlot = Math.min(plan.startSlot + slotsNeeded, timeSlots.length - 1);
    });
  });

  return `
    ${renderNavbar()}
    <div class="max-w-full mx-auto p-6">
      <div class="mb-8 flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-800">
            <i class="fas fa-calendar-week mr-3 text-indigo-600"></i>Weekly Timetable
          </h1>
          <p class="text-gray-600 mt-2">Your study schedule for the week</p>
        </div>
        <button onclick="navigateTo('planner')" class="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
          <i class="fas fa-magic mr-2"></i>Generate New Plan
        </button>
      </div>

      ${state.allPlans.length === 0 ? `
        <div class="bg-white rounded-xl shadow-md p-12 text-center">
          <i class="fas fa-calendar-times text-6xl text-gray-300 mb-4"></i>
          <h2 class="text-2xl font-bold text-gray-800 mb-2">No Study Plans Yet</h2>
          <p class="text-gray-600 mb-6">Generate a study plan to see your weekly timetable</p>
          <button onclick="navigateTo('planner')" class="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700">
            <i class="fas fa-magic mr-2"></i>Generate Study Plan
          </button>
        </div>
      ` : `
        <!-- Subject Legend -->
        <div class="bg-white rounded-xl shadow-md p-4 mb-6">
          <div class="flex items-center gap-4 flex-wrap">
            <span class="font-semibold text-gray-700">
              <i class="fas fa-palette mr-2"></i>Subjects:
            </span>
            ${state.subjects.map(subject => {
              const color = subjectColors[subject.name] || { bg: 'bg-gray-500', text: 'text-white' };
              return `
                <div class="flex items-center space-x-2 px-3 py-1 rounded-lg ${color.bg} ${color.text}">
                  <div class="w-2 h-2 rounded-full ${
                    subject.difficulty_level === 'hard' ? 'bg-red-300' :
                    subject.difficulty_level === 'medium' ? 'bg-yellow-300' : 'bg-green-300'
                  }"></div>
                  <span class="text-sm font-medium">${subject.name}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Weekly Timetable Grid -->
        <div class="bg-white rounded-xl shadow-lg overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full border-collapse">
              <thead>
                <tr class="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                  <th class="border border-indigo-700 px-3 py-4 text-center font-bold w-24">
                    <i class="fas fa-clock"></i> Time
                  </th>
                  ${weekDates.map(date => {
                    const isToday = date === dayjs().format('YYYY-MM-DD');
                    return `
                      <th class="border border-indigo-700 px-3 py-4 text-center font-bold ${isToday ? 'bg-yellow-500' : ''}">
                        <div class="text-sm">${dayjs(date).format('ddd')}</div>
                        <div class="text-xs mt-1">${dayjs(date).format('MMM DD')}</div>
                        ${isToday ? '<div class="text-xs mt-1">TODAY</div>' : ''}
                      </th>
                    `;
                  }).join('')}
                </tr>
              </thead>
              <tbody>
                ${timeSlots.map((time, timeIndex) => `
                  <tr class="hover:bg-gray-50">
                    <td class="border border-gray-200 px-3 py-4 text-center font-semibold text-gray-700 bg-gray-50">
                      ${time}
                    </td>
                    ${weekDates.map(date => {
                      const isToday = date === dayjs().format('YYYY-MM-DD');
                      const plansForDate = groupedPlans[date] || [];
                      
                      // Find plans that fall in this time slot
                      const plansInSlot = plansForDate.filter(plan => 
                        timeIndex >= plan.startSlot && timeIndex < plan.endSlot
                      );
                      
                      if (plansInSlot.length > 0) {
                        const plan = plansInSlot[0]; // Show first plan in slot
                        const color = subjectColors[plan.subject_name] || { bg: 'bg-gray-500', text: 'text-white', border: 'border-gray-600' };
                        const isFirstSlot = timeIndex === plan.startSlot;
                        
                        return `
                          <td class="border border-gray-200 ${isToday ? 'bg-yellow-50' : ''} p-2 align-top">
                            ${isFirstSlot ? `
                              <div class="${color.bg} ${color.text} ${color.border} border-2 rounded-lg p-2 h-full">
                                <div class="font-bold text-sm mb-1">${plan.subject_name}</div>
                                <div class="text-xs opacity-90">
                                  <i class="fas fa-clock mr-1"></i>${plan.planned_hours}h
                                </div>
                                <div class="text-xs mt-1">
                                  ${plan.status === 'completed' ? '<i class="fas fa-check-circle"></i> Done' : 
                                    plan.status === 'skipped' ? '<i class="fas fa-times-circle"></i> Skipped' : 
                                    '<i class="fas fa-circle"></i> Pending'}
                                </div>
                              </div>
                            ` : ''}
                          </td>
                        `;
                      } else {
                        return `<td class="border border-gray-200 ${isToday ? 'bg-yellow-50' : ''} p-2"></td>`;
                      }
                    }).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Quick Stats -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div class="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg p-4 shadow-md">
            <div class="text-sm opacity-90">This Week</div>
            <div class="text-2xl font-bold mt-1">${weekDates.filter(d => groupedPlans[d]).length} days</div>
          </div>
          <div class="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg p-4 shadow-md">
            <div class="text-sm opacity-90">Total Sessions</div>
            <div class="text-2xl font-bold mt-1">${weekDates.reduce((sum, d) => sum + (groupedPlans[d] || []).length, 0)}</div>
          </div>
          <div class="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-lg p-4 shadow-md">
            <div class="text-sm opacity-90">Total Hours</div>
            <div class="text-2xl font-bold mt-1">${weekDates.reduce((sum, d) => sum + (groupedPlans[d] || []).reduce((s, p) => s + p.planned_hours, 0), 0).toFixed(1)}h</div>
          </div>
          <div class="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-lg p-4 shadow-md">
            <div class="text-sm opacity-90">Completed</div>
            <div class="text-2xl font-bold mt-1">${weekDates.reduce((sum, d) => sum + (groupedPlans[d] || []).filter(p => p.status === 'completed').length, 0)}</div>
          </div>
        </div>

        <!-- Tips -->
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
          <div class="flex items-start space-x-3">
            <i class="fas fa-lightbulb text-blue-600 text-xl mt-1"></i>
            <div>
              <h3 class="font-bold text-blue-900 mb-1">Timetable Tips</h3>
              <ul class="text-sm text-blue-800 space-y-1">
                <li>• Each colored block represents a study session</li>
                <li>• Sessions are automatically distributed throughout the day</li>
                <li>• Yellow background indicates today's schedule</li>
                <li>• Click "Generate New Plan" to create a fresh schedule</li>
              </ul>
            </div>
          </div>
        </div>
      `}
    </div>
  `;
}

function renderAchievementsPage() {
  const allAchievements = [
    { id: 'first_session', name: 'First Step', description: 'Complete your first study session', icon: 'fa-star', color: 'yellow', condition: () => state.stats.completed_sessions >= 1 },
    { id: 'week_warrior', name: 'Week Warrior', description: 'Study for 7 days straight', icon: 'fa-fire', color: 'orange', condition: () => state.streakData?.current >= 7 },
    { id: 'marathon', name: 'Marathon Student', description: 'Complete 50 study sessions', icon: 'fa-trophy', color: 'gold', condition: () => state.stats.completed_sessions >= 50 },
    { id: 'early_bird', name: 'Early Bird', description: 'Study 10 hours in total', icon: 'fa-sun', color: 'yellow', condition: () => state.stats.total_hours_studied >= 10 },
    { id: 'dedicated', name: 'Dedicated Learner', description: 'Study 100 hours in total', icon: 'fa-medal', color: 'purple', condition: () => state.stats.total_hours_studied >= 100 },
    { id: 'subject_master', name: 'Subject Master', description: 'Complete all topics in a subject', icon: 'fa-graduation-cap', color: 'blue', condition: () => state.subjects.some(s => s.completed_topics > 0 && s.completed_topics >= s.total_topics) },
    { id: 'consistent', name: 'Consistent', description: 'Maintain a 14-day streak', icon: 'fa-chart-line', color: 'green', condition: () => state.streakData?.current >= 14 },
    { id: 'dedicated_month', name: 'Monthly Dedication', description: 'Maintain a 30-day streak', icon: 'fa-calendar-check', color: 'indigo', condition: () => state.streakData?.current >= 30 },
    { id: 'hundred_club', name: 'Hundred Club', description: 'Complete 100 study sessions', icon: 'fa-crown', color: 'yellow', condition: () => state.stats.completed_sessions >= 100 },
    { id: 'night_owl', name: 'Night Owl', description: 'Study 50 hours in total', icon: 'fa-moon', color: 'indigo', condition: () => state.stats.total_hours_studied >= 50 }
  ];

  const earned = allAchievements.filter(a => a.condition());
  const locked = allAchievements.filter(a => !a.condition());

  return `
    ${renderNavbar()}
    <div class="max-w-7xl mx-auto p-6">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-800">
          <i class="fas fa-trophy mr-3 text-yellow-500"></i>Achievements
        </h1>
        <p class="text-gray-600 mt-2">Track your study milestones and unlock badges</p>
      </div>

      <!-- Progress Overview -->
      <div class="bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-xl shadow-lg p-8 mb-8">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-2xl font-bold mb-2">Achievement Progress</h2>
            <p class="text-lg">${earned.length} of ${allAchievements.length} unlocked</p>
          </div>
          <div class="text-6xl font-bold">${Math.round((earned.length / allAchievements.length) * 100)}%</div>
        </div>
        <div class="mt-4 bg-white bg-opacity-30 rounded-full h-4">
          <div class="bg-white rounded-full h-4 transition-all" style="width: ${(earned.length / allAchievements.length) * 100}%"></div>
        </div>
      </div>

      <!-- Earned Achievements -->
      <div class="mb-8">
        <h2 class="text-2xl font-bold text-gray-800 mb-4">
          <i class="fas fa-medal mr-2 text-yellow-500"></i>Unlocked (${earned.length})
        </h2>
        ${earned.length === 0 ? `
          <div class="bg-white rounded-xl shadow-md p-8 text-center">
            <i class="fas fa-lock text-6xl text-gray-300 mb-4"></i>
            <p class="text-gray-600">Keep studying to unlock your first achievement!</p>
          </div>
        ` : `
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            ${earned.map(achievement => `
              <div class="bg-gradient-to-br from-${achievement.color}-400 to-${achievement.color}-600 text-white rounded-xl shadow-lg p-6 transform hover:scale-105 transition-transform">
                <div class="flex items-center space-x-4 mb-4">
                  <div class="bg-white bg-opacity-30 rounded-full p-4">
                    <i class="fas ${achievement.icon} text-3xl"></i>
                  </div>
                  <div class="flex-1">
                    <h3 class="text-xl font-bold">${achievement.name}</h3>
                    <p class="text-sm opacity-90">${achievement.description}</p>
                  </div>
                </div>
                <div class="flex items-center justify-between pt-4 border-t border-white border-opacity-30">
                  <span class="text-sm font-semibold">UNLOCKED</span>
                  <i class="fas fa-check-circle text-2xl"></i>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>

      <!-- Locked Achievements -->
      <div>
        <h2 class="text-2xl font-bold text-gray-800 mb-4">
          <i class="fas fa-lock mr-2 text-gray-400"></i>Locked (${locked.length})
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${locked.map(achievement => `
            <div class="bg-white border-2 border-gray-200 rounded-xl shadow-md p-6 opacity-60">
              <div class="flex items-center space-x-4 mb-4">
                <div class="bg-gray-200 rounded-full p-4">
                  <i class="fas ${achievement.icon} text-3xl text-gray-400"></i>
                </div>
                <div class="flex-1">
                  <h3 class="text-xl font-bold text-gray-700">${achievement.name}</h3>
                  <p class="text-sm text-gray-600">${achievement.description}</p>
                </div>
              </div>
              <div class="flex items-center justify-between pt-4 border-t border-gray-200">
                <span class="text-sm font-semibold text-gray-500">LOCKED</span>
                <i class="fas fa-lock text-xl text-gray-400"></i>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderAnalyticsPage() {
  return `
    ${renderNavbar()}
    <div class="max-w-7xl mx-auto p-6">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-800">
          <i class="fas fa-chart-line mr-3 text-indigo-600"></i>Study Analytics
        </h1>
        <p class="text-gray-600 mt-2">Detailed insights into your study performance</p>
      </div>

      <!-- Key Metrics -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div class="bg-white rounded-xl shadow-md p-6">
          <div class="flex items-center justify-between mb-4">
            <div class="bg-indigo-100 rounded-full p-3">
              <i class="fas fa-graduation-cap text-2xl text-indigo-600"></i>
            </div>
            <i class="fas fa-arrow-up text-green-500"></i>
          </div>
          <p class="text-sm text-gray-600">Total Study Hours</p>
          <p class="text-3xl font-bold text-gray-800 mt-2">${(state.stats.total_hours_studied || 0).toFixed(1)}h</p>
        </div>

        <div class="bg-white rounded-xl shadow-md p-6">
          <div class="flex items-center justify-between mb-4">
            <div class="bg-green-100 rounded-full p-3">
              <i class="fas fa-check-double text-2xl text-green-600"></i>
            </div>
            <i class="fas fa-arrow-up text-green-500"></i>
          </div>
          <p class="text-sm text-gray-600">Completed Sessions</p>
          <p class="text-3xl font-bold text-gray-800 mt-2">${state.stats.completed_sessions || 0}</p>
        </div>

        <div class="bg-white rounded-xl shadow-md p-6">
          <div class="flex items-center justify-between mb-4">
            <div class="bg-orange-100 rounded-full p-3">
              <i class="fas fa-fire text-2xl text-orange-600"></i>
            </div>
            <i class="fas fa-arrow-up text-green-500"></i>
          </div>
          <p class="text-sm text-gray-600">Current Streak</p>
          <p class="text-3xl font-bold text-gray-800 mt-2">${state.streakData?.current || 0} days</p>
        </div>

        <div class="bg-white rounded-xl shadow-md p-6">
          <div class="flex items-center justify-between mb-4">
            <div class="bg-purple-100 rounded-full p-3">
              <i class="fas fa-trophy text-2xl text-purple-600"></i>
            </div>
            <i class="fas fa-arrow-up text-green-500"></i>
          </div>
          <p class="text-sm text-gray-600">Longest Streak</p>
          <p class="text-3xl font-bold text-gray-800 mt-2">${state.streakData?.longest || 0} days</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <!-- Study Hours Chart -->
        <div class="bg-white rounded-xl shadow-md p-6">
          <h3 class="text-lg font-bold text-gray-800 mb-4">
            <i class="fas fa-chart-bar mr-2 text-indigo-600"></i>Study Hours by Subject
          </h3>
          <canvas id="hoursChart" height="250"></canvas>
        </div>

        <!-- Progress Chart -->
        <div class="bg-white rounded-xl shadow-md p-6">
          <h3 class="text-lg font-bold text-gray-800 mb-4">
            <i class="fas fa-chart-pie mr-2 text-green-600"></i>Subject Progress
          </h3>
          <canvas id="progressChart" height="250"></canvas>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="bg-white rounded-xl shadow-md p-6">
        <h3 class="text-lg font-bold text-gray-800 mb-4">
          <i class="fas fa-history mr-2 text-blue-600"></i>Recent Study Sessions
        </h3>
        <div class="space-y-3">
          ${state.allPlans.filter(p => p.status === 'completed').slice(0, 10).map(plan => `
            <div class="flex items-center justify-between border-b border-gray-100 pb-3">
              <div class="flex items-center space-x-3">
                <div class="bg-green-100 rounded-full p-2">
                  <i class="fas fa-check text-green-600"></i>
                </div>
                <div>
                  <p class="font-semibold text-gray-800">${plan.subject_name}</p>
                  <p class="text-sm text-gray-600">${formatDate(plan.study_date)}</p>
                </div>
              </div>
              <span class="text-sm font-semibold text-gray-600">${plan.actual_hours || plan.planned_hours}h</span>
            </div>
          `).join('')}
          ${state.allPlans.filter(p => p.status === 'completed').length === 0 ? `
            <p class="text-center text-gray-500 py-8">No completed sessions yet</p>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function renderNavbar() {
  return `
    <nav class="bg-white shadow-md mb-6">
      <div class="max-w-7xl mx-auto px-6 py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-8">
            <div class="flex items-center space-x-2">
              <i class="fas fa-graduation-cap text-2xl text-indigo-600"></i>
              <span class="text-xl font-bold text-gray-800">Smart Study Planner</span>
            </div>
            
            <div class="hidden md:flex space-x-1">
              <button onclick="navigateTo('dashboard')" class="${state.currentPage === 'dashboard' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-600 hover:bg-gray-100'} px-4 py-2 rounded-lg font-medium transition-colors">
                <i class="fas fa-home mr-2"></i>Dashboard
              </button>
              <button onclick="navigateTo('subjects')" class="${state.currentPage === 'subjects' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-600 hover:bg-gray-100'} px-4 py-2 rounded-lg font-medium transition-colors">
                <i class="fas fa-book mr-2"></i>Subjects
              </button>
              <button onclick="navigateTo('planner')" class="${state.currentPage === 'planner' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-600 hover:bg-gray-100'} px-4 py-2 rounded-lg font-medium transition-colors">
                <i class="fas fa-calendar-alt mr-2"></i>Planner
              </button>
              <button onclick="navigateTo('timetable')" class="${state.currentPage === 'timetable' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-600 hover:bg-gray-100'} px-4 py-2 rounded-lg font-medium transition-colors">
                <i class="fas fa-table mr-2"></i>Timetable
              </button>
              <button onclick="navigateTo('analytics')" class="${state.currentPage === 'analytics' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-600 hover:bg-gray-100'} px-4 py-2 rounded-lg font-medium transition-colors">
                <i class="fas fa-chart-line mr-2"></i>Analytics
              </button>
              <button onclick="navigateTo('achievements')" class="${state.currentPage === 'achievements' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-600 hover:bg-gray-100'} px-4 py-2 rounded-lg font-medium transition-colors">
                <i class="fas fa-trophy mr-2"></i>Achievements
              </button>
            </div>
          </div>

          <div class="flex items-center space-x-4">
            <div class="hidden md:block text-right">
              <p class="text-sm font-semibold text-gray-800">${state.currentUser.full_name}</p>
              <p class="text-xs text-gray-600">${state.currentUser.email}</p>
            </div>
            <button onclick="logout()" class="text-red-600 hover:text-red-800 font-medium">
              <i class="fas fa-sign-out-alt mr-2"></i>Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  `;
}

// ============ HELPER FUNCTIONS ============
function groupPlansByDate(plans) {
  const grouped = {};
  plans.forEach(plan => {
    if (!grouped[plan.study_date]) {
      grouped[plan.study_date] = [];
    }
    grouped[plan.study_date].push(plan);
  });

  return Object.keys(grouped).sort().map(date => ({
    date,
    plans: grouped[date]
  }));
}

function showAddSubjectModal() {
  document.getElementById('addSubjectModal').classList.remove('hidden');
}

function hideAddSubjectModal() {
  document.getElementById('addSubjectModal').classList.add('hidden');
}

async function handleAddSubject(e) {
  e.preventDefault();
  const name = document.getElementById('subject-name').value;
  const exam_date = document.getElementById('subject-exam-date').value;
  const difficulty_level = document.getElementById('subject-difficulty').value;
  const total_topics = parseInt(document.getElementById('subject-topics').value);

  await addSubject({ name, exam_date, difficulty_level, total_topics });
  hideAddSubjectModal();
  e.target.reset();
}

async function markAsCompleted(planId, hours) {
  await updateStudyPlan(planId, {
    actual_hours: hours,
    status: 'completed',
    topics_covered: '',
    notes: ''
  });
}

async function markAsSkipped(planId) {
  await updateStudyPlan(planId, {
    actual_hours: 0,
    status: 'skipped',
    topics_covered: '',
    notes: 'Skipped'
  });
}

function initCharts() {
  if (state.currentPage === 'analytics') {
    // Study Hours by Subject Chart
    setTimeout(() => {
      const hoursCtx = document.getElementById('hoursChart');
      if (hoursCtx) {
        const subjectHours = {};
        state.allPlans.filter(p => p.status === 'completed').forEach(plan => {
          if (!subjectHours[plan.subject_name]) {
            subjectHours[plan.subject_name] = 0;
          }
          subjectHours[plan.subject_name] += plan.actual_hours || 0;
        });

        new Chart(hoursCtx, {
          type: 'bar',
          data: {
            labels: Object.keys(subjectHours),
            datasets: [{
              label: 'Hours Studied',
              data: Object.values(subjectHours),
              backgroundColor: [
                'rgba(99, 102, 241, 0.8)',
                'rgba(16, 185, 129, 0.8)',
                'rgba(251, 191, 36, 0.8)',
                'rgba(239, 68, 68, 0.8)',
                'rgba(139, 92, 246, 0.8)'
              ],
              borderRadius: 8
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false }
            },
            scales: {
              y: { beginAtZero: true }
            }
          }
        });
      }

      // Subject Progress Chart
      const progressCtx = document.getElementById('progressChart');
      if (progressCtx) {
        const labels = state.subjects.map(s => s.name);
        const data = state.subjects.map(s => getProgressPercentage(s.completed_topics, s.total_topics));

        new Chart(progressCtx, {
          type: 'doughnut',
          data: {
            labels: labels,
            datasets: [{
              data: data,
              backgroundColor: [
                'rgba(99, 102, 241, 0.8)',
                'rgba(16, 185, 129, 0.8)',
                'rgba(251, 191, 36, 0.8)',
                'rgba(239, 68, 68, 0.8)',
                'rgba(139, 92, 246, 0.8)'
              ]
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false
          }
        });
      }
    }, 100);
  }
}

// ============ MAIN RENDER ============
function render() {
  const app = document.getElementById('app');
  let content = '';

  switch (state.currentPage) {
    case 'login':
      content = renderLoginPage();
      break;
    case 'register':
      content = renderRegisterPage();
      break;
    case 'dashboard':
      content = renderDashboard();
      break;
    case 'subjects':
      content = renderSubjectsPage();
      break;
    case 'planner':
      content = renderPlannerPage();
      break;
    case 'timetable':
      content = renderTimetablePage();
      break;
    case 'analytics':
      content = renderAnalyticsPage();
      break;
    case 'achievements':
      content = renderAchievementsPage();
      break;
    default:
      content = renderLoginPage();
  }

  app.innerHTML = content + `
    <div id="loading-overlay" style="display: none;" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-xl p-8 text-center">
        <i class="fas fa-spinner fa-spin text-4xl text-indigo-600 mb-4"></i>
        <p class="text-gray-800 font-semibold">Loading...</p>
      </div>
    </div>
  `;

  // Initialize charts if on analytics page
  initCharts();

  // Update pomodoro display if active
  if (state.pomodoroState.isRunning) {
    updatePomodoroDisplay();
  }
}

// ============ INITIALIZATION ============
document.addEventListener('DOMContentLoaded', () => {
  // Check for saved user
  const savedUser = localStorage.getItem('studyPlannerUser');
  if (savedUser) {
    state.currentUser = JSON.parse(savedUser);
    state.currentPage = 'dashboard';
    loadDashboard();
  }
  
  render();
});
