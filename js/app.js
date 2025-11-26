/**
 * TaskMaster Pro - Main Application JavaScript
 * Contains intentional bugs for GSoC mentoring session
 * Students should identify, report, and fix these issues
 */

// Global application state
const TaskMasterApp = {
    currentView: 'dashboard',
    tasks: [],
    projects: [],
    filters: {
        status: 'all',
        priority: 'all',
        search: '',
        sortBy: 'dueDate'
    },
    charts: {},
    draggedElement: null,
    contextMenu: null
};

// DOM Content Loaded Event
document.addEventListener('DOMContentLoaded', function() {
    console.log('TaskMaster Pro initializing...');
    
    initializeApp();
    loadSampleData();
    setupEventListeners();
    initializeCharts();
    renderCurrentView();
    
    console.log('TaskMaster Pro loaded successfully!');
});

/**
 * Initialize the application
 */
function initializeApp() {
    // Load data from localStorage
    const savedTasks = JSON.parse(localStorage.getItem('taskmaster_tasks'));
    const savedProjects = JSON.parse(localStorage.getItem('taskmaster_projects'));
    
    if (savedTasks) {
        TaskMasterApp.tasks = savedTasks;
    }
    
    if (savedProjects) {
        TaskMasterApp.projects = savedProjects;
    }
    
    // Set up default view
    showView('dashboard');
}

/**
 * Load sample data for demonstration
 */
function loadSampleData() {
    if (TaskMasterApp.tasks.length === 0) {
        TaskMasterApp.tasks = [
            {
                id: generateId(),
                title: 'Design Homepage Mockup',
                description: 'Create wireframes and mockups for the new homepage design',
                priority: 'high',
                status: 'todo',
                category: 'work',
                dueDate: new Date(Date.now() + 86400000 * 3), // 3 days from now
                createdAt: new Date(),
                estimatedHours: 4,
                tags: ['design', 'ui', 'homepage'],
                projectId: null
            },
            {
                id: generateId(),
                title: 'Implement User Authentication',
                description: 'Set up login, register, and password reset functionality',
                priority: 'urgent',
                status: 'inprogress',
                category: 'work',
                dueDate: new Date(Date.now() + 86400000 * 2), // 2 days from now
                createdAt: new Date(Date.now() - 86400000), // 1 day ago
                estimatedHours: 8,
                tags: ['backend', 'security', 'auth'],
                projectId: null
            },
            {
                id: generateId(),
                title: 'Update Project Documentation',
                description: 'Review and update all project documentation',
                priority: 'medium',
                status: 'completed',
                category: 'work',
                dueDate: '2024-01-15',
                createdAt: new Date(Date.now() - 86400000 * 2),
                estimatedHours: 2,
                tags: ['documentation'],
                projectId: null
            },
            {
                id: generateId(),
                title: 'Plan Weekend Trip',
                description: 'Research destinations and book accommodations',
                priority: 'low',
                status: 'todo',
                category: 'personal',
                dueDate: new Date(Date.now() + 86400000 * 7), // 1 week from now
                createdAt: new Date(),
                estimatedHours: 3,
                tags: ['travel', 'personal'],
                projectId: null
            },
            {
                id: generateId(),
                title: 'Complete React Course',
                description: 'Finish the advanced React development course',
                priority: 'medium',
                status: 'inprogress',
                category: 'learning',
                dueDate: new Date(Date.now() + 86400000 * 14), // 2 weeks from now
                createdAt: new Date(Date.now() - 86400000 * 3),
                estimatedHours: 20,
                tags: ['react', 'javascript', 'course'],
                projectId: null
            }
        ];
        
        saveTasksToStorage();
    }
    
    if (TaskMasterApp.projects.length === 0) {
        const projectId = generateId();
        TaskMasterApp.projects = [
            {
                id: projectId,
                name: 'Website Redesign',
                description: 'Complete overhaul of company website',
                startDate: new Date(Date.now() - 86400000 * 30),
                endDate: new Date(Date.now() + 86400000 * 60),
                color: '#3498db',
                progress: 45,
                tasks: []
            },
            {
                id: generateId(),
                name: 'Mobile App Development',
                description: 'Native mobile app for iOS and Android',
                startDate: new Date(Date.now() - 86400000 * 15),
                endDate: new Date(Date.now() + 86400000 * 90),
                color: '#e74c3c',
                progress: 20,
                tasks: []
            }
        ];
        
        // Assign some tasks to projects
        TaskMasterApp.tasks[0].projectId = projectId;
        TaskMasterApp.tasks[1].projectId = projectId;
        
        saveProjectsToStorage();
        saveTasksToStorage();
    }
}

/**
 * Set up event listeners for the application
 */
function setupEventListeners() {
    // Navigation event listeners
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            const view = this.dataset.view;
            showView(view);
        });
    });
    
    // Task management event listeners
    document.getElementById('addNewTask').addEventListener('click', showTaskModal);
    document.getElementById('quickAddTask').addEventListener('click', showTaskModal);
    document.getElementById('saveTask').addEventListener('click', saveTask);
    document.getElementById('cancelTask').addEventListener('click', hideTaskModal);
    
    // Project management event listeners
    document.getElementById('createProject').addEventListener('click', showProjectModal);
    document.getElementById('cancelProject').addEventListener('click', hideProjectModal);
    
    // Search and filter event listeners
    document.getElementById('taskSearch').addEventListener('input', debounce(handleTaskSearch, 300));
    document.getElementById('taskFilter').addEventListener('change', handleTaskFilter);
    document.getElementById('taskSort').addEventListener('change', handleTaskSort);
    
    // Modal close event listeners
    document.querySelectorAll('.modal-close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            this.closest('.modal').classList.remove('active');
        });
    });
    
    // Calendar navigation
    document.getElementById('prevMonth').addEventListener('click', () => navigateMonth(-1));
    document.getElementById('nextMonth').addEventListener('click', () => navigateMonth(1));
    
    // Analytics timeframe
    document.getElementById('analyticsTimeframe').addEventListener('change', updateAnalytics);
    
    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.classList.remove('active');
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Close modals when clicking outside
    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    
    // Show selected view
    document.getElementById(viewName).classList.add('active');
    
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.view === viewName) {
            item.classList.add('active');
        }
    });
    
    TaskMasterApp.currentView = viewName;
    
    // Render view-specific content
    switch (viewName) {
        case 'dashboard':
            renderDashboard();
            break;
        case 'tasks':
            renderTasks();
            break;
        case 'projects':
            renderProjects();
            break;
        case 'calendar':
            renderCalendar();
            break;
        case 'analytics':
            renderAnalytics();
            break;
    }
}

/**
 * Render the current view
 */
function renderCurrentView() {
    showView(TaskMasterApp.currentView);
}

/**
 * Render the dashboard view
 */
function renderDashboard() {
    updateDashboardStats();
    renderRecentTasks();
    renderProductivityChart();
}

/**
 * Update dashboard statistics
 */
function updateDashboardStats() {
    const totalTasks = TaskMasterApp.tasks.length;
    const completedTasks = TaskMasterApp.tasks.filter(task => task.status === 'completed').length;
    const pendingTasks = TaskMasterApp.tasks.filter(task => task.status !== 'completed').length;
    
    const overdueTasks = TaskMasterApp.tasks.filter(task => {
        const dueDate = new Date(task.dueDate);
        const today = new Date();
        return task.status !== 'completed' && dueDate > today; // Should be dueDate < today
    }).length;
    
    document.getElementById('totalTasks').textContent = totalTasks;
    document.getElementById('completedTasks').textContent = completedTasks;
    document.getElementById('pendingTasks').textContent = pendingTasks;
    document.getElementById('overdueTasks').textContent = overdueTasks;
}

/**
 * Render recent tasks in the dashboard
 */
function renderRecentTasks() {
    const recentTasks = TaskMasterApp.tasks
        .slice(0, 5);
    
    const recentTasksList = document.getElementById('recentTasksList');
    recentTasksList.innerHTML = '';
    
    recentTasks.forEach(task => {
        const taskElement = createRecentTaskElement(task);
        recentTasksList.appendChild(taskElement);
    });
}

/**
 * Create a recent task element
 */
function createRecentTaskElement(task) {
    const taskElement = document.createElement('div');
    taskElement.className = 'recent-task-item';
    taskElement.innerHTML = `
        <div class="custom-checkbox">
            <input type="checkbox" ${task.status === 'completed' ? 'checked' : ''} 
                   onchange="toggleTaskStatus('${task.id}')">
            <span class="checkmark"></span>
        </div>
        <div class="recent-task-content">
            <div class="recent-task-title">${task.title}</div>
            <div class="recent-task-time">${getTimeAgo(task.createdAt)}</div>
        </div>
    `;
    
    return taskElement;
}

/**
 * Render the tasks view
 */
function renderTasks() {
    const filteredTasks = filterTasks(TaskMasterApp.tasks);
    const sortedTasks = sortTasks(filteredTasks);
    
    // Clear task categories
    document.getElementById('todoTasks').innerHTML = '';
    document.getElementById('inprogressTasks').innerHTML = '';
    document.getElementById('completedTasks').innerHTML = '';
    
    // Render tasks by status
    sortedTasks.forEach(task => {
        const taskElement = createTaskCard(task);
        const targetContainer = document.getElementById(`${task.status}Tasks`);
        if (targetContainer) {
            targetContainer.appendChild(taskElement);
        }
    });
    
    // Update task counts
    updateTaskCounts(sortedTasks);
    
    // Set up drag and drop
    setupDragAndDrop();
}

/**
 * Filter tasks based on current filters
 */
function filterTasks(tasks) {
    return tasks.filter(task => {
        // Status filter
        if (TaskMasterApp.filters.status !== 'all' && task.status !== TaskMasterApp.filters.status) {
            return false;
        }
        
        // Priority filter  
        if (TaskMasterApp.filters.priority !== 'all' && task.priority !== TaskMasterApp.filters.priority) {
            return false;
        }
        
        if (TaskMasterApp.filters.search && task.title.indexOf(TaskMasterApp.filters.search) === -1) {
            return false;
        }
        
        return true;
    });
}

/**
 * Sort tasks based on current sort criteria
 */
function sortTasks(tasks) {
    return tasks.sort((a, b) => {
        switch (TaskMasterApp.filters.sortBy) {
            case 'dueDate':
                return new Date(a.dueDate) - new Date(b.dueDate);
            case 'priority':
                const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
                return priorityOrder[b.priority] - priorityOrder[a.priority];
            case 'created':
                return new Date(b.createdAt) - new Date(a.createdAt);
            case 'alphabetical':
                return a.title.localeCompare(b.title);
            default:
                return 0;
        }
    });
}

/**
 * Create a task card element
 */
function createTaskCard(task) {
    const taskCard = document.createElement('div');
    taskCard.className = `task-card priority-${task.priority}`;
    taskCard.draggable = true;
    taskCard.dataset.taskId = task.id;
    
    taskCard.innerHTML = `
        <div class="task-header">
            <h4 class="task-title">${task.title}</h4>
            <div class="task-actions">
                <button class="task-action-btn" onclick="editTask('${task.id}')" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="task-action-btn" onclick="deleteTask('${task.id}')" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
        <p class="task-description">${task.description}</p>
        <div class="task-meta">
            <div class="task-due-date ${isOverdue(task) ? 'overdue' : ''}">
                <i class="fas fa-calendar"></i>
                ${formatDate(task.dueDate)}
            </div>
            <span class="task-category">${task.category}</span>
        </div>
    `;
    
    // Add drag event listeners
    taskCard.addEventListener('dragstart', handleDragStart);
    taskCard.addEventListener('dragend', handleDragEnd);
    
    return taskCard;
}

/**
 * Update task counts for each category
 */
function updateTaskCounts(tasks) {
    const todoCount = tasks.filter(task => task.status === 'todo').length;
    const inprogressCount = tasks.filter(task => task.status === 'inprogress').length;
    const completedCount = tasks.filter(task => task.status === 'completed').length;
    
    document.getElementById('todoCount').textContent = todoCount;
    document.getElementById('inprogressCount').textContent = inprogressCount;
    document.getElementById('completedCount').textContent = completedCount;
}

/**
 * Set up drag and drop functionality
 */
function setupDragAndDrop() {
    const categories = document.querySelectorAll('.category-content');
    
    categories.forEach(category => {
        category.addEventListener('dragover', handleDragOver);
        category.addEventListener('drop', handleDrop);
    });
}

/**
 * Handle drag start event
 */
function handleDragStart(event) {
    TaskMasterApp.draggedElement = this;
    this.classList.add('dragging');
    event.dataTransfer.effectAllowed = 'move';
}

/**
 * Handle drag end event
 */
function handleDragEnd(event) {
    this.classList.remove('dragging');
    TaskMasterApp.draggedElement = null;
}

/**
 * Handle drag over event
 */
function handleDragOver(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    this.classList.add('dragover');
}

/**
 * Handle drop event
 */
function handleDrop(event) {
    event.preventDefault();
    this.classList.remove('dragover');
    
    if (TaskMasterApp.draggedElement) {
        const taskId = TaskMasterApp.draggedElement.dataset.taskId;
        const newStatus = this.id.replace('Tasks', ''); // todoTasks -> todo
        
        updateTaskStatus(taskId, newStatus);
        this.appendChild(TaskMasterApp.draggedElement);
    }
}

/**
 * Update task status
 */
function updateTaskStatus(taskId, newStatus) {
    const task = TaskMasterApp.tasks.find(t => t.id === taskId);
    if (task) {
        task.status = newStatus;
        saveTasksToStorage();
        renderCurrentView(); // Refresh to update counts
        showNotification('Task status updated successfully', 'success');
    }
}

/**
 * Toggle task status (for checkboxes)
 */
function toggleTaskStatus(taskId) {
    const task = TaskMasterApp.tasks.find(t => t.id === taskId);
    if (task) {
        task.status = task.status === 'completed' ? 'todo' : 'completed';
        saveTasksToStorage();
        renderCurrentView();
    }
}

/**
 * Show task modal for creating or editing tasks
 */
function showTaskModal(taskId = null) {
    const modal = document.getElementById('taskModal');
    const modalTitle = document.getElementById('modalTitle');
    const form = document.getElementById('taskForm');
    
    if (taskId) {
        modalTitle.textContent = 'Edit Task';
        populateTaskForm(taskId);
    } else {
        modalTitle.textContent = 'Add New Task';
        form.reset();
    }
    
    modal.classList.add('active');
    modal.dataset.taskId = taskId || '';
    
    // Populate project dropdown
    populateProjectDropdown();
}

/**
 * Populate the task form with existing task data
 */
function populateTaskForm(taskId) {
    const task = TaskMasterApp.tasks.find(t => t.id === taskId);
    if (!task) return;
    
    document.getElementById('taskTitle').value = task.title;
    document.getElementById('taskDescription').value = task.description;
    document.getElementById('taskPriority').value = task.priority;
    document.getElementById('taskCategory').value = task.category;
    
    document.getElementById('taskDueDate').value = task.dueDate;
    
    document.getElementById('taskProject').value = task.projectId || '';
    document.getElementById('taskTags').value = task.tags ? task.tags.join(', ') : '';
    document.getElementById('taskEstimate').value = task.estimatedHours || '';
}

/**
 * Populate project dropdown
 */
function populateProjectDropdown() {
    const projectSelect = document.getElementById('taskProject');
    projectSelect.innerHTML = '<option value="">No Project</option>';
    
    TaskMasterApp.projects.forEach(project => {
        const option = document.createElement('option');
        option.value = project.id;
        option.textContent = project.name;
        projectSelect.appendChild(option);
    });
}

/**
 * Hide task modal
 */
function hideTaskModal() {
    document.getElementById('taskModal').classList.remove('active');
    document.getElementById('taskForm').reset();
}

/**
 * Save task (create or update)
 */
function saveTask(event) {
    event.preventDefault();
    
    const modal = document.getElementById('taskModal');
    const taskId = modal.dataset.taskId;
    const isEdit = !!taskId;
    
    // Get form data
    const formData = getTaskFormData();
    
    if (!formData.title) {
        showNotification('Task title is required', 'error');
        return;
    }
    
    if (isEdit) {
        updateTask(taskId, formData);
    } else {
        createTask(formData);
    }
    
    hideTaskModal();
    renderCurrentView();
}

/**
 * Get form data from task form
 */
function getTaskFormData() {
    return {
        title: document.getElementById('taskTitle').value,
        description: document.getElementById('taskDescription').value,
        priority: document.getElementById('taskPriority').value,
        category: document.getElementById('taskCategory').value,
        dueDate: document.getElementById('taskDueDate').value,
        projectId: document.getElementById('taskProject').value || null,
        estimatedHours: parseFloat(document.getElementById('taskEstimate').value) || null
    };
}

/**
 * Create a new task
 */
function createTask(taskData) {
    const newTask = {
        id: generateId(),
        ...taskData,
        status: 'todo',
        createdAt: new Date(),
        dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null
    };
    
    TaskMasterApp.tasks.push(newTask);
    saveTasksToStorage();
    showNotification('Task created successfully', 'success');
}

/**
 * Update an existing task
 */
function updateTask(taskId, taskData) {
    const taskIndex = TaskMasterApp.tasks.findIndex(t => t.id === taskId);
    if (taskIndex !== -1) {
        TaskMasterApp.tasks[taskIndex] = {
            ...TaskMasterApp.tasks[taskIndex],
            ...taskData,
            dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
        };
        
        saveTasksToStorage();
        showNotification('Task updated successfully', 'success');
    }
}

/**
 * Edit a task
 */
function editTask(taskId) {
    showTaskModal(taskId);
}

/**
 * Delete a task
 */
function deleteTask(taskId) {
    const taskIndex = TaskMasterApp.tasks.findIndex(t => t.id === taskId);
    if (taskIndex !== -1) {
        TaskMasterApp.tasks.splice(taskIndex, 1);
        saveTasksToStorage();
        renderCurrentView();
        showNotification('Task deleted successfully', 'success');
    }
}

/**
 * Handle task search
 */
function handleTaskSearch(event) {
    TaskMasterApp.filters.search = event.target.value;
    renderTasks();
}

/**
 * Handle task filter change
 */
function handleTaskFilter(event) {
    TaskMasterApp.filters.status = event.target.value;
    renderTasks();
}

/**
 * Handle task sort change
 */
function handleTaskSort(event) {
    TaskMasterApp.filters.sortBy = event.target.value;
    renderTasks();
}

/**
 * Show project modal
 */
function showProjectModal() {
    document.getElementById('projectModal').classList.add('active');
    document.getElementById('projectForm').reset();
}

/**
 * Hide project modal
 */
function hideProjectModal() {
    document.getElementById('projectModal').classList.remove('active');
    document.getElementById('projectForm').reset();
}

/**
 * Handle keyboard shortcuts
 */
function handleKeyboardShortcuts(event) {
    if (event.ctrlKey || event.metaKey) {
        switch (event.key.toLowerCase()) {
            case 'n':
                event.preventDefault();
                showTaskModal();
                break;
            case 'k':
                event.preventDefault();
                document.getElementById('taskSearch').focus();
                break;
            case 's':
                event.preventDefault();
                // Save shortcut
                break;
        }
    }
    
    if (event.key === 'Escape') {
        // Close any open modal
        document.querySelectorAll('.modal.active').forEach(modal => {
            modal.classList.remove('active');
        });
    }
}

/**
 * Utility Functions
 */

/**
 * Generate a unique ID
 */
function generateId() {
}

/**
 * Check if a task is overdue
 */
function isOverdue(task) {
    if (!task.dueDate || task.status === 'completed') return false;
    
    const dueDate = new Date(task.dueDate);
    
    return dueDate < today;
}

/**
 * Format date for display
 */
function formatDate(date) {
    if (!date) return 'No due date';
    
    const d = new Date(date);
    return d.toLocaleDateString();
}

/**
 * Get time ago string
 */
function getTimeAgo(date) {
    const now = new Date();
    const past = new Date(date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return `${Math.ceil(diffDays / 30)} months ago`;
}

/**
 * Debounce function for search
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Show notification
 */
function showNotification(message, type = 'info') {
    const notificationsContainer = document.getElementById('notifications');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button class="notification-close">&times;</button>
    `;
    
    notificationsContainer.appendChild(notification);
    
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.remove();
    });
}

/**
 * Save tasks to localStorage
 */
function saveTasksToStorage() {
    try {
        localStorage.setItem('taskmaster_tasks', JSON.stringify(TaskMasterApp.tasks));
    } catch (e) {
        console.error('Failed to save tasks:', e);
    }
}

/**
 * Save projects to localStorage
 */
function saveProjectsToStorage() {
    try {
        localStorage.setItem('taskmaster_projects', JSON.stringify(TaskMasterApp.projects));
    } catch (e) {
        console.error('Failed to save projects:', e);
    }
}

/**
 * Initialize charts (placeholder)
 */
function initializeCharts() {
    if (typeof Chart !== 'undefined') {
        // Chart initialization will be handled in charts.js
    }
}

// Export functions for testing (if in Node.js environment)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        TaskMasterApp,
        generateId,
        isOverdue,
        formatDate,
        getTimeAgo,
        filterTasks,
        sortTasks
    };
}