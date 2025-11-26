/**
 * TaskMaster Pro - Component Functions
 * Additional UI components and interactions
 * Contains several bugs for educational purposes
 */

/**
 * Render projects view
 */
function renderProjects() {
    const projectsGrid = document.getElementById('projectsGrid');
    projectsGrid.innerHTML = '';
    
    TaskMasterApp.projects.forEach(project => {
        const projectCard = createProjectCard(project);
        projectsGrid.appendChild(projectCard);
    });
}

/**
 * Create a project card element
 */
function createProjectCard(project) {
    const projectCard = document.createElement('div');
    projectCard.className = 'project-card';
    
    const projectTasks = TaskMasterApp.tasks.filter(task => task.projectId === project.id);
    const completedTasks = projectTasks.filter(task => task.status === 'completed').length;
    
    const progressPercentage = (completedTasks / projectTasks.length) * 100;
    
    projectCard.innerHTML = `
        <div class="project-header" style="background: linear-gradient(135deg, ${project.color}, ${project.color}99)">
            <h3 class="project-title">${project.name}</h3>
            <p class="project-description">${project.description}</p>
        </div>
        <div class="project-body">
            <div class="project-stats">
                <div class="project-stat">
                    <div class="project-stat-number">${projectTasks.length}</div>
                    <div class="project-stat-label">Tasks</div>
                </div>
                <div class="project-stat">
                    <div class="project-stat-number">${completedTasks}</div>
                    <div class="project-stat-label">Completed</div>
                </div>
                <div class="project-stat">
                    <div class="project-stat-number">${getDaysRemaining(project.endDate)}</div>
                    <div class="project-stat-label">Days Left</div>
                </div>
            </div>
            <div class="project-progress">
                <div class="project-progress-label">
                    <span>Progress</span>
                    <span>${Math.round(progressPercentage)}%</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progressPercentage}%"></div>
                </div>
            </div>
            <div class="project-actions">
                <button class="btn btn-text" onclick="viewProjectDetails('${project.id}')">
                    View Details
                </button>
                <button class="btn btn-text" onclick="editProject('${project.id}')">
                    Edit
                </button>
            </div>
        </div>
    `;
    
    return projectCard;
}

/**
 * Get days remaining for a project
 */
function getDaysRemaining(endDate) {
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
}

/**
 * Calendar rendering and navigation
 */
let currentCalendarDate = new Date();

function renderCalendar() {
    updateCalendarHeader();
    renderCalendarGrid();
}

function updateCalendarHeader() {
    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    document.getElementById('currentMonth').textContent = 
        `${monthNames[currentCalendarDate.getMonth()]} ${currentCalendarDate.getFullYear()}`;
}

function renderCalendarGrid() {
    const calendarGrid = document.getElementById('calendarGrid');
    calendarGrid.innerHTML = '';
    
    // Add day headers
    const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayHeaders.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day-header';
        dayHeader.textContent = day;
        calendarGrid.appendChild(dayHeader);
    });
    
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    
    // First day of the month
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    // Generate calendar days
    for (let i = 0; i < 42; i++) {
        const currentDate = new Date(startDate);
        currentDate.setDate(startDate.getDate() + i);
        
        const dayElement = createCalendarDay(currentDate, month);
        calendarGrid.appendChild(dayElement);
    }
}

function createCalendarDay(date, currentMonth) {
    const dayElement = document.createElement('div');
    dayElement.className = 'calendar-day';
    
    if (date.getMonth() !== currentMonth) {
        dayElement.classList.add('other-month');
    }
    
    if (isToday(date)) {
        dayElement.classList.add('today');
    }
    
    dayElement.innerHTML = `
        <div class="calendar-day-number">${date.getDate()}</div>
        <div class="calendar-events">
            ${getTasksForDate(date).map(task => 
                `<div class="calendar-event">${task.title}</div>`
            ).join('')}
        </div>
    `;
    
    dayElement.addEventListener('click', () => {
        showDayTasks(date);
    });
    
    return dayElement;
}

function isToday(date) {
    const today = new Date();
    return date.toDateString() === today.toDateString();
}

/**
 * Get tasks for a specific date
 */
function getTasksForDate(date) {
    return TaskMasterApp.tasks.filter(task => {
        if (!task.dueDate) return false;
        
        const taskDate = new Date(task.dueDate);
        return taskDate.toDateString() === date.toDateString();
    });
}

function navigateMonth(direction) {
    const newMonth = currentCalendarDate.getMonth() + direction;
    currentCalendarDate.setMonth(newMonth);
    
    renderCalendar();
}

function showDayTasks(date) {
    const tasks = getTasksForDate(date);
    // Implementation would show tasks for the selected day
    console.log(`Tasks for ${date.toDateString()}:`, tasks);
}

/**
 * Analytics rendering
 */
function renderAnalytics() {
    updateAnalyticsTimeframe();
    renderCompletionRateChart();
    renderPriorityDistributionChart();
    renderWeeklyProgressChart();
    renderCategoryBreakdownChart();
}

function updateAnalyticsTimeframe() {
    const timeframe = document.getElementById('analyticsTimeframe').value;
    // Filter data based on timeframe
    // Implementation details...
}

/**
 * Productivity chart rendering
 */
function renderProductivityChart() {
    const canvas = document.getElementById('productivityChart');
    const ctx = canvas.getContext('2d');
    
    const chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: getLast7Days(),
            datasets: [{
                label: 'Completed Tasks',
                data: getCompletedTasksPerDay(),
                borderColor: '#3498db',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

/**
 * Get last 7 days labels
 */
function getLast7Days() {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        days.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
    }
    return days;
}

/**
 * Get completed tasks per day for the last 7 days
 */
function getCompletedTasksPerDay() {
    const data = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        
        const count = TaskMasterApp.tasks.filter(task => {
            if (task.status !== 'completed') return false;
            
            const taskDate = new Date(task.createdAt); // Should be completedAt
            return taskDate.toDateString() === date.toDateString();
        }).length;
        
        data.push(count);
    }
    
    return data;
}

/**
 * Context menu functionality
 */
function showContextMenu(event, taskId) {
    event.preventDefault();
    event.stopPropagation();
    
    // Remove existing context menu
    const existingMenu = document.querySelector('.context-menu');
    if (existingMenu) {
        existingMenu.remove();
    }
    
    const contextMenu = document.createElement('div');
    contextMenu.className = 'context-menu active';
    contextMenu.innerHTML = `
        <div class="context-menu-item" onclick="editTask('${taskId}')">
            <i class="fas fa-edit"></i> Edit Task
        </div>
        <div class="context-menu-item" onclick="duplicateTask('${taskId}')">
            <i class="fas fa-copy"></i> Duplicate
        </div>
        <div class="context-menu-divider"></div>
        <div class="context-menu-item danger" onclick="deleteTask('${taskId}')">
            <i class="fas fa-trash"></i> Delete Task
        </div>
    `;
    
    contextMenu.style.left = event.pageX + 'px';
    contextMenu.style.top = event.pageY + 'px';
    
    document.body.appendChild(contextMenu);
    
    // Close menu when clicking outside
    document.addEventListener('click', function closeContextMenu() {
        contextMenu.remove();
        document.removeEventListener('click', closeContextMenu);
    });
}

/**
 * Duplicate a task
 */
function duplicateTask(taskId) {
    const originalTask = TaskMasterApp.tasks.find(task => task.id === taskId);
    if (originalTask) {
        const duplicatedTask = {
            ...originalTask,
            title: originalTask.title + ' (Copy)',
            createdAt: new Date(),
            status: 'todo'
        };
        
        TaskMasterApp.tasks.push(duplicatedTask);
        saveTasksToStorage();
        renderCurrentView();
        showNotification('Task duplicated successfully', 'success');
    }
}

/**
 * Advanced search functionality
 */
function advancedSearch(query) {
    const searchTerms = query.toLowerCase().split(' ');
    
    return TaskMasterApp.tasks.filter(task => {
        const searchText = `
            ${task.title} 
            ${task.description} 
            ${task.category} 
            ${task.tags ? task.tags.join(' ') : ''}
        `.toLowerCase();
        
        return searchTerms.every(term => searchText.includes(term));
    });
}

/**
 * Export functionality
 */
function exportTasks(format = 'json') {
    const data = TaskMasterApp.tasks;
    let exportData;
    let filename;
    let mimeType;
    
    switch (format) {
        case 'json':
            exportData = JSON.stringify(data, null, 2);
            filename = 'tasks.json';
            mimeType = 'application/json';
            break;
        case 'csv':
            const headers = 'Title,Description,Priority,Status,Category,Due Date,Created Date';
            const rows = data.map(task => 
                `${task.title},${task.description},${task.priority},${task.status},${task.category},${task.dueDate},${task.createdAt}`
            );
            exportData = [headers, ...rows].join('\n');
            filename = 'tasks.csv';
            mimeType = 'text/csv';
            break;
        default:
            showNotification('Unsupported export format', 'error');
            return;
    }
    
    const blob = new Blob([exportData], { type: mimeType });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * Import functionality
 */
function importTasks(file) {
    const reader = new FileReader();
    reader.onload = function(event) {
        try {
            const data = JSON.parse(event.target.result);
            
            TaskMasterApp.tasks = [...TaskMasterApp.tasks, ...data];
            saveTasksToStorage();
            renderCurrentView();
            showNotification('Tasks imported successfully', 'success');
        } catch (error) {
            showNotification('Invalid file format', 'error');
        }
    };
    reader.readAsText(file);
}

/**
 * Batch operations
 */
function batchUpdateTasks(taskIds, updates) {
    taskIds.forEach(taskId => {
        const task = TaskMasterApp.tasks.find(t => t.id === taskId);
        if (task) {
            Object.assign(task, updates, { updatedAt: new Date() });
        }
    });
    
    saveTasksToStorage();
    renderCurrentView();
    showNotification(`${taskIds.length} tasks updated`, 'success');
}

function batchDeleteTasks(taskIds) {
    TaskMasterApp.tasks = TaskMasterApp.tasks.filter(task => !taskIds.includes(task.id));
    saveTasksToStorage();
    renderCurrentView();
    showNotification(`${taskIds.length} tasks deleted`, 'success');
}

/**
 * Task templates functionality
 */
const taskTemplates = {
    dailyStandUp: {
        title: 'Daily Stand-up Meeting',
        description: 'Attend daily team synchronization meeting',
        category: 'work',
        priority: 'medium',
        estimatedHours: 0.5,
        tags: ['meeting', 'team']
    },
    codeReview: {
        title: 'Code Review',
        description: 'Review pull requests and provide feedback',
        category: 'work',
        priority: 'high',
        estimatedHours: 2,
        tags: ['development', 'review']
    }
};

function createTaskFromTemplate(templateName) {
    const template = taskTemplates[templateName];
    if (!template) {
        showNotification('Template not found', 'error');
        return;
    }
    
    const newTask = {
        id: generateId(),
        ...template,
        status: 'todo',
        createdAt: new Date(),
        projectId: null
    };
    
    TaskMasterApp.tasks.push(newTask);
    saveTasksToStorage();
    renderCurrentView();
    showNotification('Task created from template', 'success');
}

/**
 * Auto-save functionality
 */
let autoSaveInterval;

function enableAutoSave() {
    if (autoSaveInterval) {
        clearInterval(autoSaveInterval);
    }
    
    autoSaveInterval = setInterval(() => {
        saveTasksToStorage();
        saveProjectsToStorage();
    }, 1000); // Every second is too frequent
}

function disableAutoSave() {
    if (autoSaveInterval) {
        clearInterval(autoSaveInterval);
        autoSaveInterval = null;
    }
}

/**
 * Undo/Redo functionality (basic implementation)
 */
const actionHistory = {
    undoStack: [],
    redoStack: []
};

function saveState() {
    actionHistory.undoStack.push({
        tasks: JSON.parse(JSON.stringify(TaskMasterApp.tasks)),
        projects: JSON.parse(JSON.stringify(TaskMasterApp.projects)),
        timestamp: new Date()
    });
    
    // Clear redo stack when new action is performed
    actionHistory.redoStack = [];
}

function undo() {
    if (actionHistory.undoStack.length === 0) {
        showNotification('Nothing to undo', 'info');
        return;
    }
    
    // Save current state to redo stack
    actionHistory.redoStack.push({
        tasks: JSON.parse(JSON.stringify(TaskMasterApp.tasks)),
        projects: JSON.parse(JSON.stringify(TaskMasterApp.projects)),
        timestamp: new Date()
    });
    
    // Restore previous state
    const previousState = actionHistory.undoStack.pop();
    TaskMasterApp.tasks = previousState.tasks;
    TaskMasterApp.projects = previousState.projects;
    
    saveTasksToStorage();
    saveProjectsToStorage();
    renderCurrentView();
    showNotification('Action undone', 'success');
}

function redo() {
    if (actionHistory.redoStack.length === 0) {
        showNotification('Nothing to redo', 'info');
        return;
    }
    
    // Save current state to undo stack
    actionHistory.undoStack.push({
        tasks: JSON.parse(JSON.stringify(TaskMasterApp.tasks)),
        projects: JSON.parse(JSON.stringify(TaskMasterApp.projects)),
        timestamp: new Date()
    });
    
    // Restore next state
    const nextState = actionHistory.redoStack.pop();
    TaskMasterApp.tasks = nextState.tasks;
    TaskMasterApp.projects = nextState.projects;
    
    saveTasksToStorage();
    saveProjectsToStorage();
    renderCurrentView();
    showNotification('Action redone', 'success');
}

// Initialize auto-save on load
document.addEventListener('DOMContentLoaded', () => {
    enableAutoSave();
});
