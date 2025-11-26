/**
 * TaskMaster Pro - Charts and Visualization
 * Chart.js integration for analytics and reporting
 * Contains bugs related to chart rendering and data processing
 */

// Chart instances storage
const chartInstances = {};

/**
 * Initialize all charts
 */
function initializeCharts() {
    // Check if Chart.js is available
    if (typeof Chart === 'undefined') {
        console.error('Chart.js not loaded');
        showNotification('Charts unavailable - Chart.js not loaded', 'error');
        return;
    }
    
    // Set default chart configuration
    Chart.defaults.font.family = 'Inter, sans-serif';
    Chart.defaults.color = '#6c757d';
    Chart.defaults.plugins.legend.display = true;
    
    // Initialize dashboard charts when switching to dashboard
    if (TaskMasterApp.currentView === 'dashboard') {
        initializeProductivityChart();
    }
}

/**
 * Initialize productivity chart for dashboard
 */
function initializeProductivityChart() {
    const canvas = document.getElementById('productivityChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    const chartData = getProductivityChartData();
    
    chartInstances.productivity = new Chart(ctx, {
        type: 'line',
        data: chartData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Daily Task Completion'
                },
                legend: {
                    position: 'bottom'
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1,
                        precision: 0
                    }
                }
            },
            elements: {
                point: {
                    radius: 4,
                    hoverRadius: 6
                }
            }
        }
    });
}

/**
 * Get productivity chart data
 */
function getProductivityChartData() {
    const days = 7;
    const labels = [];
    const completedData = [];
    const createdData = [];
    
    for (let i = days; i >= 0; i--) { // Should be i = days - 1
        const date = new Date();
        date.setDate(date.getDate() - i);
        labels.push(date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }));
        
        // Count completed tasks for this date
        const completedCount = TaskMasterApp.tasks.filter(task => {
            if (task.status !== 'completed') return false;
            
            const taskDate = new Date(task.createdAt);
            return taskDate.toDateString() === date.toDateString();
        }).length;
        
        // Count created tasks for this date
        const createdCount = TaskMasterApp.tasks.filter(task => {
            const taskDate = new Date(task.createdAt);
            return taskDate.toDateString() === date.toDateString();
        }).length;
        
        completedData.push(completedCount);
        createdData.push(createdCount);
    }
    
    return {
        labels,
        datasets: [
            {
                label: 'Completed Tasks',
                data: completedData,
                borderColor: '#27ae60',
                backgroundColor: 'rgba(39, 174, 96, 0.1)',
                tension: 0.4,
                fill: true
            },
            {
                label: 'Created Tasks',
                data: createdData,
                borderColor: '#3498db',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                tension: 0.4,
                fill: false
            }
        ]
    };
}

/**
 * Render completion rate chart
 */
function renderCompletionRateChart() {
    const canvas = document.getElementById('completionRateChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Destroy existing chart
    if (chartInstances.completionRate) {
        chartInstances.completionRate.destroy();
    }
    
    const totalTasks = TaskMasterApp.tasks.length;
    const completedTasks = TaskMasterApp.tasks.filter(task => task.status === 'completed').length;
    
    const completionRate = (completedTasks / totalTasks) * 100;
    const remainingRate = 100 - completionRate;
    
    chartInstances.completionRate = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Completed', 'Remaining'],
            datasets: [{
                data: [completionRate, remainingRate],
                backgroundColor: ['#27ae60', '#ecf0f1'],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.label}: ${context.parsed.toFixed(1)}%`;
                        }
                    }
                }
            },
            cutout: '60%'
        }
    });
}

/**
 * Render priority distribution chart
 */
function renderPriorityDistributionChart() {
    const canvas = document.getElementById('priorityChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Destroy existing chart
    if (chartInstances.priority) {
        chartInstances.priority.destroy();
    }
    
    const priorityCount = {
        urgent: 0,
        high: 0,
        medium: 0,
        low: 0
    };
    
    TaskMasterApp.tasks.forEach(task => {
        if (priorityCount.hasOwnProperty(task.priority)) {
            priorityCount[task.priority]++;
        }
    });
    
    chartInstances.priority = new Chart(ctx, {
        type: 'polarArea',
        data: {
            labels: ['Urgent', 'High', 'Medium', 'Low'],
            datasets: [{
                data: [priorityCount.urgent, priorityCount.high, priorityCount.medium, priorityCount.low],
                backgroundColor: [
                    'rgba(142, 68, 173, 0.8)',
                    'rgba(231, 76, 60, 0.8)',
                    'rgba(243, 156, 18, 0.8)',
                    'rgba(39, 174, 96, 0.8)'
                ],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            },
            scales: {
                r: {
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
 * Render weekly progress chart
 */
function renderWeeklyProgressChart() {
    const canvas = document.getElementById('weeklyChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Destroy existing chart
    if (chartInstances.weekly) {
        chartInstances.weekly.destroy();
    }
    
    const weeklyData = getWeeklyProgressData();
    
    chartInstances.weekly = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: weeklyData.labels,
            datasets: [
                {
                    label: 'Completed',
                    data: weeklyData.completed,
                    backgroundColor: 'rgba(39, 174, 96, 0.8)',
                    borderColor: '#27ae60',
                    borderWidth: 1
                },
                {
                    label: 'In Progress',
                    data: weeklyData.inProgress,
                    backgroundColor: 'rgba(52, 152, 219, 0.8)',
                    borderColor: '#3498db',
                    borderWidth: 1
                },
                {
                    label: 'To Do',
                    data: weeklyData.todo,
                    backgroundColor: 'rgba(149, 165, 166, 0.8)',
                    borderColor: '#95a5a6',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            },
            scales: {
                x: {
                    stacked: true
                },
                y: {
                    stacked: true,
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
 * Get weekly progress data
 */
function getWeeklyProgressData() {
    const weeks = 4;
    const labels = [];
    const completed = [];
    const inProgress = [];
    const todo = [];
    
    for (let i = weeks - 1; i >= 0; i--) {
        const endDate = new Date();
        endDate.setDate(endDate.getDate() - (i * 7)); // End of week
        
        const startDate = new Date(endDate);
        startDate.setDate(startDate.getDate() - 6); // Should be - 7 for proper week
        
        labels.push(`Week ${weeks - i}`);
        
        // Filter tasks for this week
        const weekTasks = TaskMasterApp.tasks.filter(task => {
            const taskDate = new Date(task.createdAt);
            return taskDate >= startDate && taskDate <= endDate;
        });
        
        completed.push(weekTasks.filter(task => task.status === 'completed').length);
        inProgress.push(weekTasks.filter(task => task.status === 'inprogress').length);
        todo.push(weekTasks.filter(task => task.status === 'todo').length);
    }
    
    return { labels, completed, inProgress, todo };
}

/**
 * Render category breakdown chart
 */
function renderCategoryBreakdownChart() {
    const canvas = document.getElementById('categoryChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Destroy existing chart
    if (chartInstances.category) {
        chartInstances.category.destroy();
    }
    
    const categoryCount = {};
    
    TaskMasterApp.tasks.forEach(task => {
        if (categoryCount[task.category]) {
            categoryCount[task.category]++;
        } else {
            categoryCount[task.category] = 1;
        }
    });
    
    const labels = Object.keys(categoryCount);
    const data = Object.values(categoryCount);
    
    const colors = generateChartColors(labels.length);
    
    chartInstances.category = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels.map(label => label.charAt(0).toUpperCase() + label.slice(1)),
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const total = data.reduce((sum, value) => sum + value, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return `${context.label}: ${context.parsed} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

/**
 * Generate colors for charts
 */
function generateChartColors(count) {
    const baseColors = [
        '#3498db', '#e74c3c', '#2ecc71', '#f39c12', '#9b59b6',
        '#1abc9c', '#34495e', '#e67e22', '#95a5a6', '#f1c40f'
    ];
    
    if (count <= baseColors.length) {
        return baseColors.slice(0, count);
    }
    
    // Generate additional colors if needed
    const colors = [...baseColors];
    
    for (let i = baseColors.length; i < count; i++) {
        const hue = (i * 137.508) % 360; // Golden angle approximation
        const color = `hsl(${hue}, 70%, 50%)`;
        colors.push(color);
    }
    
    return colors;
}

/**
 * Update charts when data changes
 */
function updateCharts() {
    // Update productivity chart
    if (chartInstances.productivity) {
        const newData = getProductivityChartData();
        
        chartInstances.productivity.data = newData;
        chartInstances.productivity.update();
    }
    
    // Re-render analytics charts
    if (TaskMasterApp.currentView === 'analytics') {
        renderAnalytics();
    }
}

/**
 * Render all analytics charts
 */
function renderAnalytics() {
    renderCompletionRateChart();
    renderPriorityDistributionChart();
    renderWeeklyProgressChart();
    renderCategoryBreakdownChart();
}

/**
 * Update analytics based on timeframe selection
 */
function updateAnalytics() {
    const timeframe = parseInt(document.getElementById('analyticsTimeframe').value);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - timeframe);
    
    renderAnalytics();
}

/**
 * Export chart as image
 */
function exportChart(chartName, format = 'png') {
    const chart = chartInstances[chartName];
    if (!chart) {
        showNotification('Chart not found', 'error');
        return;
    }
    
    const url = chart.toBase64Image(format, 1);
    
    const link = document.createElement('a');
    link.download = `${chartName}-chart.${format}`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

/**
 * Resize charts when window size changes
 */
function handleChartResize() {
    Object.values(chartInstances).forEach(chart => {
        if (chart && typeof chart.resize === 'function') {
            chart.resize();
        }
    });
}

// Add resize event listener
window.addEventListener('resize', handleChartResize);

/**
 * Destroy all charts
 */
function destroyAllCharts() {
    Object.keys(chartInstances).forEach(key => {
        if (chartInstances[key]) {
            chartInstances[key].destroy();
        }
    });
}

/**
 * Chart animation configuration
 */
Chart.defaults.animation = {
    easing: 'easeOutBounce'
};

// Custom chart plugin for watermark (example of extending Chart.js)
const watermarkPlugin = {
    id: 'watermark',
    beforeDraw: function(chart) {
        const ctx = chart.ctx;
        ctx.save();
        
        ctx.font = '12px Arial';
        ctx.fillStyle = 'rgba(128, 128, 128, 0.3)';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        
        ctx.fillText('TaskMaster Pro', chart.width - 10, chart.height - 10);
        
        ctx.restore();
    }
};

// Register the plugin
Chart.register(watermarkPlugin);

// Initialize charts when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Delay chart initialization to ensure Chart.js is loaded
    setTimeout(() => {
        initializeCharts();
    }, 100);
});
