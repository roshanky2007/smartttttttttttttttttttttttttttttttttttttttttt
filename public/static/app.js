// Smart Study Planner - Frontend Application

// State Management
const state = {
  currentUser: null,
  currentPage: 'login',
  subjects: [],
  todayPlans: [],
  upcomingPlans: [],
  stats: {},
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
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.opacity = '0';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

function formatDate(dateStr) {
  return dayjs(dateStr).format('MMM DD, YYYY');
}

function getDaysRemaining(examDate) {
  const days = dayjs(examDate).diff(dayjs(), 'day');
  return days;
}

function getProgressPercentage(completed, total) {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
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
  } catch (error) {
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
      <!-- Welcome Section -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-800">Welcome back, ${state.currentUser.full_name}!</h1>
        <p class="text-gray-600 mt-2">Here's your study progress today</p>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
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
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Today's Study Plan -->
        <div class="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-xl font-bold text-gray-800">
              <i class="fas fa-calendar-day mr-2 text-indigo-600"></i>Today's Study Plan
            </h2>
            <button onclick="navigateTo('planner')" class="text-indigo-600 hover:text-indigo-800 text-sm font-semibold">
              View Calendar <i class="fas fa-arrow-right ml-1"></i>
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

      <!-- Upcoming Sessions -->
      ${state.upcomingPlans.length > 0 ? `
        <div class="mt-6 bg-white rounded-xl shadow-md p-6">
          <h2 class="text-xl font-bold text-gray-800 mb-4">
            <i class="fas fa-calendar-week mr-2 text-indigo-600"></i>Upcoming Sessions (Next 7 Days)
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            ${state.upcomingPlans.slice(0, 6).map(plan => `
              <div class="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 transition-colors">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-sm font-semibold text-indigo-600">${formatDate(plan.study_date)}</span>
                  <span class="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">${plan.planned_hours}h</span>
                </div>
                <h3 class="font-semibold text-gray-800">${plan.subject_name}</h3>
                <span class="text-xs px-2 py-1 rounded-full inline-block mt-2 ${
                  plan.difficulty_level === 'hard' ? 'bg-red-100 text-red-800' :
                  plan.difficulty_level === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }">${plan.difficulty_level}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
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
