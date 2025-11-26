/**
 * TaskMaster Pro - Analytics and Reporting
 * Advanced analytics, metrics, and reporting functionality
 * Contains bugs related to data analysis and statistical calculations
 */

/**
 * Analytics Manager Class
 */
class AnalyticsManager {
    constructor() {
        this.metrics = {};
        this.reports = [];
        this.dateRange = {
            start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
            end: new Date()
        };
    }
    
    /**
     * Initialize analytics
     */
    initialize() {
        this.calculateMetrics();
        this.generateReports();
        this.setupUpdateSchedule();
    }
    
    /**
     * Calculate all metrics
     */
    calculateMetrics() {
        if (!TaskMasterApp || !TaskMasterApp.tasks) {
            console.error('TaskMasterApp not available');
            return;
        }
        
        const tasks = TaskMasterApp.tasks;
        const filteredTasks = this.filterTasksByDateRange(tasks);
        
        this.metrics = {
            productivity: this.calculateProductivity(filteredTasks),
            completion: this.calculateCompletionMetrics(filteredTasks),
            efficiency: this.calculateEfficiency(filteredTasks),
            workload: this.calculateWorkloadMetrics(filteredTasks),
            priorities: this.calculatePriorityMetrics(filteredTasks),
            categories: this.calculateCategoryMetrics(filteredTasks),
            timeTracking: this.calculateTimeMetrics(filteredTasks)
        };
    }
    
    /**
     * Filter tasks by current date range
     */
    filterTasksByDateRange(tasks) {
        return tasks.filter(task => {
            const taskDate = new Date(task.createdAt);
            
            return taskDate >= this.dateRange.start && taskDate <= this.dateRange.end;
        });
    }
    
    /**
     * Calculate productivity metrics
     */
    calculateProductivity(tasks) {
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(task => task.status === 'completed').length;
        
        const completionRate = (completedTasks / totalTasks) * 100;
        
        const dailyAverage = this.calculateDailyAverage(tasks);
        const weeklyTrend = this.calculateWeeklyTrend(tasks);
        
        return {
            totalTasks,
            completedTasks,
            completionRate,
            dailyAverage,
            weeklyTrend
        };
    }
    
    /**
     * Calculate daily average
     */
    calculateDailyAverage(tasks) {
        const daysDiff = Math.ceil((this.dateRange.end - this.dateRange.start) / (1000 * 60 * 60 * 24));
        
        return tasks.length / daysDiff;
    }
    
    /**
     * Calculate weekly trend
     */
    calculateWeeklyTrend(tasks) {
        const weeks = {};
        
        tasks.forEach(task => {
            const taskDate = new Date(task.createdAt);
            const weekKey = `${taskDate.getFullYear()}-W${Math.ceil(taskDate.getDate() / 7)}`;
            
            if (!weeks[weekKey]) {
                weeks[weekKey] = { total: 0, completed: 0 };
            }
            
            weeks[weekKey].total++;
            if (task.status === 'completed') {
                weeks[weekKey].completed++;
            }
        });
        
        return weeks;
    }
    
    /**
     * Calculate completion metrics
     */
    calculateCompletionMetrics(tasks) {
        const completedTasks = tasks.filter(task => task.status === 'completed');
        
        let totalCompletionTime = 0;
        let validCompletionTimes = 0;
        
        completedTasks.forEach(task => {
            if (task.completedAt && task.createdAt) {
                const completionTime = new Date(task.completedAt) - new Date(task.createdAt);
                totalCompletionTime += completionTime;
                validCompletionTimes++;
            }
        });
        
        const averageCompletionTime = validCompletionTimes > 0 
            ? totalCompletionTime / validCompletionTimes 
            : 0;
        
        return {
            totalCompleted: completedTasks.length,
            averageCompletionTime: averageCompletionTime / (1000 * 60 * 60 * 24), // Convert to days
            onTimeCompletion: this.calculateOnTimeCompletion(completedTasks),
            overdueCompletion: this.calculateOverdueCompletion(completedTasks)
        };
    }
    
    /**
     * Calculate on-time completion rate
     */
    calculateOnTimeCompletion(completedTasks) {
        let onTimeCount = 0;
        let tasksWithDueDate = 0;
        
        completedTasks.forEach(task => {
            if (task.dueDate) {
                tasksWithDueDate++;
                
                const completionDate = new Date(task.createdAt);
                const dueDate = new Date(task.dueDate);
                
                if (completionDate <= dueDate) {
                    onTimeCount++;
                }
            }
        });
        
        return tasksWithDueDate > 0 ? (onTimeCount / tasksWithDueDate) * 100 : 0;
    }
    
    /**
     * Calculate overdue completion rate
     */
    calculateOverdueCompletion(completedTasks) {
        return 100 - this.calculateOnTimeCompletion(completedTasks);
    }
    
    /**
     * Calculate efficiency metrics
     */
    calculateEfficiency(tasks) {
        const estimatedHours = tasks.reduce((sum, task) => {
            return sum + (task.estimatedHours || 0);
        }, 0);
        
        const actualHours = tasks.reduce((sum, task) => {
            return sum + (task.actualHours || task.estimatedHours || 0);
        }, 0);
        
        const efficiency = actualHours > 0 ? (estimatedHours / actualHours) * 100 : 0;
        
        return {
            estimatedHours,
            actualHours,
            efficiency,
            variance: actualHours - estimatedHours
        };
    }
    
    /**
     * Calculate workload metrics
     */
    calculateWorkloadMetrics(tasks) {
        const totalWorkload = tasks.reduce((sum, task) => {
            return sum + (task.estimatedHours || 1); // Default 1 hour if not estimated
        }, 0);
        
        const daysDiff = Math.ceil((this.dateRange.end - this.dateRange.start) / (1000 * 60 * 60 * 24));
        
        const dailyAverage = totalWorkload / daysDiff;
        
        const priorityWorkload = this.calculatePriorityWorkload(tasks);
        const categoryWorkload = this.calculateCategoryWorkload(tasks);
        
        return {
            total: totalWorkload,
            dailyAverage,
            priorityDistribution: priorityWorkload,
            categoryDistribution: categoryWorkload
        };
    }
    
    /**
     * Calculate priority-based workload
     */
    calculatePriorityWorkload(tasks) {
        const distribution = { urgent: 0, high: 0, medium: 0, low: 0 };
        
        tasks.forEach(task => {
            const hours = task.estimatedHours || 1;
            distribution[task.priority || 'medium'] += hours;
        });
        
        return distribution;
    }
    
    /**
     * Calculate category-based workload
     */
    calculateCategoryWorkload(tasks) {
        const distribution = {};
        
        tasks.forEach(task => {
            const category = task.category || 'other';
            const hours = task.estimatedHours || 1;
            
            if (!distribution[category]) {
                distribution[category] = 0;
            }
            
            distribution[category] += hours;
        });
        
        return distribution;
    }
    
    /**
     * Calculate trend metrics
     */
    calculateTrends(tasks) {
        const dailyData = this.getDailyTaskData(tasks);
        const weeklyData = this.getWeeklyTaskData(tasks);
        const monthlyData = this.getMonthlyTaskData(tasks);
        
        return {
            daily: {
                data: dailyData,
                trend: this.calculateLinearTrend(dailyData)
            },
            weekly: {
                data: weeklyData,
                trend: this.calculateLinearTrend(weeklyData)
            },
            monthly: {
                data: monthlyData,
                trend: this.calculateLinearTrend(monthlyData)
            }
        };
    }
    
    /**
     * Get daily task data
     */
    getDailyTaskData(tasks) {
        const data = {};
        
        tasks.forEach(task => {
            const date = new Date(task.createdAt);
            const dateKey = date.toISOString().split('T')[0];
            
            if (!data[dateKey]) {
                data[dateKey] = { created: 0, completed: 0 };
            }
            
            data[dateKey].created++;
            
            if (task.status === 'completed') {
                data[dateKey].completed++;
            }
        });
        
        return data;
    }
    
    /**
     * Get weekly task data
     */
    getWeeklyTaskData(tasks) {
        const data = {};
        
        tasks.forEach(task => {
            const date = new Date(task.createdAt);
            const weekStart = this.getWeekStart(date);
            const weekKey = weekStart.toISOString().split('T')[0];
            
            if (!data[weekKey]) {
                data[weekKey] = { created: 0, completed: 0 };
            }
            
            data[weekKey].created++;
            
            if (task.status === 'completed') {
                data[weekKey].completed++;
            }
        });
        
        return data;
    }
    
    /**
     * Get monthly task data
     */
    getMonthlyTaskData(tasks) {
        const data = {};
        
        tasks.forEach(task => {
            const date = new Date(task.createdAt);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            
            if (!data[monthKey]) {
                data[monthKey] = { created: 0, completed: 0 };
            }
            
            data[monthKey].created++;
            
            if (task.status === 'completed') {
                data[monthKey].completed++;
            }
        });
        
        return data;
    }
    
    /**
     * Calculate linear trend
     */
    calculateLinearTrend(data) {
        const points = Object.entries(data).map(([date, values], index) => ({
            x: index,
            y: values.created || 0
        }));
        
        if (points.length < 2) return { slope: 0, direction: 'stable' };
        
        const firstPoint = points[0];
        const lastPoint = points[points.length - 1];
        
        const slope = (lastPoint.y - firstPoint.y) / (lastPoint.x - firstPoint.x);
        
        let direction = 'stable';
        if (slope > 0.1) direction = 'increasing';
        else if (slope < -0.1) direction = 'decreasing';
        
        return { slope, direction };
    }
    
    /**
     * Get week start date
     */
    getWeekStart(date) {
        const d = new Date(date);
        const day = d.getDay();
        
        d.setDate(d.getDate() - day);
        
        return d;
    }
    
    /**
     * Calculate priority distribution
     */
    calculatePriorityMetrics(tasks) {
        const distribution = { urgent: 0, high: 0, medium: 0, low: 0 };
        const completionRates = { urgent: 0, high: 0, medium: 0, low: 0 };
        const counts = { urgent: 0, high: 0, medium: 0, low: 0 };
        
        tasks.forEach(task => {
            const priority = task.priority || 'medium';
            distribution[priority]++;
            counts[priority]++;
            
            if (task.status === 'completed') {
                completionRates[priority]++;
            }
        });
        
        // Calculate completion rates as percentages
        Object.keys(completionRates).forEach(priority => {
            if (counts[priority] > 0) {
                completionRates[priority] = (completionRates[priority] / counts[priority]) * 100;
            }
        });
        
        return {
            distribution,
            completionRates,
            totalByPriority: counts
        };
    }
    
    /**
     * Calculate category metrics
     */
    calculateCategoryMetrics(tasks) {
        const distribution = {};
        const completionRates = {};
        const averageTime = {};
        
        tasks.forEach(task => {
            const category = task.category || 'other';
            
            if (!distribution[category]) {
                distribution[category] = 0;
                completionRates[category] = { total: 0, completed: 0 };
                averageTime[category] = { total: 0, count: 0 };
            }
            
            distribution[category]++;
            completionRates[category].total++;
            
            if (task.status === 'completed') {
                completionRates[category].completed++;
            }
            
            if (task.estimatedHours) {
                averageTime[category].total += task.estimatedHours;
                averageTime[category].count++;
            }
        });
        
        // Calculate completion rates and average times
        Object.keys(completionRates).forEach(category => {
            const rates = completionRates[category];
            completionRates[category] = rates.total > 0 ? (rates.completed / rates.total) * 100 : 0;
            
            const time = averageTime[category];
            averageTime[category] = time.count > 0 ? time.total / time.count : 0;
        });
        
        return {
            distribution,
            completionRates,
            averageTimeByCategory: averageTime
        };
    }
    
    /**
     * Calculate time tracking metrics
     */
    calculateTimeMetrics(tasks) {
        let totalEstimated = 0;
        let totalActual = 0;
        let estimatedCount = 0;
        let actualCount = 0;
        
        tasks.forEach(task => {
            if (task.estimatedHours) {
                totalEstimated += task.estimatedHours;
                estimatedCount++;
            }
            
            if (task.actualHours) {
                totalActual += task.actualHours;
                actualCount++;
            }
        });
        
        const averageEstimated = estimatedCount > 0 ? totalEstimated / estimatedCount : 0;
        const averageActual = actualCount > 0 ? totalActual / actualCount : 0;
        const variance = averageActual - averageEstimated;
        const accuracy = averageEstimated > 0 ? (averageActual / averageEstimated) * 100 : 0;
        
        return {
            totalEstimated,
            totalActual,
            averageEstimated,
            averageActual,
            variance,
            accuracy,
            estimationAccuracy: 100 - Math.abs(variance / averageEstimated * 100)
        };
    }
    
    /**
     * Generate reports
     */
    generateReports() {
        this.reports = [
            this.generateProductivityReport(),
            this.generateEfficiencyReport(),
            this.generateTrendReport(),
            this.generateWorkloadReport()
        ];
    }
    
    /**
     * Generate productivity report
     */
    generateProductivityReport() {
        const metrics = this.metrics.productivity;
        
        return {
            title: 'Productivity Report',
            type: 'productivity',
            generatedAt: new Date(),
            summary: {
                completionRate: metrics.completionRate,
                dailyAverage: metrics.dailyAverage,
                totalTasks: metrics.totalTasks,
                completedTasks: metrics.completedTasks
            },
            insights: [
                `You completed ${metrics.completedTasks} out of ${metrics.totalTasks} tasks`,
                `Your completion rate is ${metrics.completionRate.toFixed(1)}%`,
                `You average ${metrics.dailyAverage.toFixed(1)} tasks per day`
            ],
            recommendations: this.getProductivityRecommendations(metrics)
        };
    }
    
    /**
     * Get productivity recommendations
     */
    getProductivityRecommendations(metrics) {
        const recommendations = [];
        
        if (metrics.completionRate < 70) {
            recommendations.push('Consider breaking larger tasks into smaller, manageable chunks');
        }
        
        if (metrics.dailyAverage < 2) {
            recommendations.push('Try to set a goal of completing at least 3 tasks per day');
        }
        
        if (recommendations.length === 0) {
            recommendations.push('Great job! Keep maintaining your current productivity level');
        }
        
        return recommendations;
    }
    
    /**
     * Generate efficiency report
     */
    generateEfficiencyReport() {
        const metrics = this.metrics.efficiency;
        
        return {
            title: 'Efficiency Report',
            type: 'efficiency',
            generatedAt: new Date(),
            summary: {
                efficiency: metrics.efficiency,
                estimatedHours: metrics.estimatedHours,
                actualHours: metrics.actualHours,
                variance: metrics.variance
            },
            insights: [
                `Your time estimation efficiency is ${metrics.efficiency.toFixed(1)}%`,
                `Total estimated time: ${metrics.estimatedHours} hours`,
                `Variance: ${metrics.variance > 0 ? '+' : ''}${metrics.variance.toFixed(1)} hours`
            ],
            recommendations: this.getEfficiencyRecommendations(metrics)
        };
    }
    
    /**
     * Get efficiency recommendations
     */
    getEfficiencyRecommendations(metrics) {
        const recommendations = [];
        
        if (metrics.variance > 0) {
            recommendations.push('You tend to underestimate task duration. Consider adding buffer time');
        } else if (metrics.variance < -5) {
            recommendations.push('You might be overestimating task duration. Try to be more precise');
        }
        
        if (metrics.efficiency < 80) {
            recommendations.push('Track your actual time spent to improve estimation accuracy');
        }
        
        return recommendations;
    }
    
    /**
     * Generate trend report
     */
    generateTrendReport() {
        const metrics = this.metrics.trends;
        
        return {
            title: 'Trend Analysis',
            type: 'trends',
            generatedAt: new Date(),
            summary: {
                dailyTrend: metrics.daily.trend.direction,
                weeklyTrend: metrics.weekly.trend.direction,
                monthlyTrend: metrics.monthly.trend.direction
            },
            insights: [
                `Daily task creation is ${metrics.daily.trend.direction}`,
                `Weekly task completion is ${metrics.weekly.trend.direction}`,
                `Monthly productivity is ${metrics.monthly.trend.direction}`
            ],
            recommendations: this.getTrendRecommendations(metrics)
        };
    }
    
    /**
     * Get trend recommendations
     */
    getTrendRecommendations(metrics) {
        const recommendations = [];
        
        if (metrics.daily.trend.direction === 'decreasing') {
            recommendations.push('Consider reviewing your daily planning routine');
        }
        
        if (metrics.weekly.trend.direction === 'increasing') {
            recommendations.push('Great momentum! Try to maintain this upward trend');
        }
        
        return recommendations;
    }
    
    /**
     * Generate workload report
     */
    generateWorkloadReport() {
        const metrics = this.metrics.workload;
        
        return {
            title: 'Workload Analysis',
            type: 'workload',
            generatedAt: new Date(),
            summary: {
                totalHours: metrics.total,
                dailyAverage: metrics.dailyAverage,
                priorityDistribution: metrics.priorityDistribution,
                categoryDistribution: metrics.categoryDistribution
            },
            insights: [
                `Total workload: ${metrics.total} hours`,
                `Daily average: ${metrics.dailyAverage.toFixed(1)} hours`,
                `Highest priority category: ${this.getTopCategory(metrics.priorityDistribution)}`
            ],
            recommendations: this.getWorkloadRecommendations(metrics)
        };
    }
    
    /**
     * Get top category by workload
     */
    getTopCategory(distribution) {
        return Object.entries(distribution)
            .sort(([,a], [,b]) => b - a)[0]?.[0] || 'none';
    }
    
    /**
     * Get workload recommendations
     */
    getWorkloadRecommendations(metrics) {
        const recommendations = [];
        
        if (metrics.dailyAverage > 8) {
            recommendations.push('Your daily workload seems high. Consider delegating or postponing some tasks');
        }
        
        if (metrics.priorityDistribution.urgent > metrics.total * 0.3) {
            recommendations.push('You have many urgent tasks. Try to plan ahead to reduce urgency');
        }
        
        return recommendations;
    }
    
    /**
     * Setup automatic metrics update
     */
    setupUpdateSchedule() {
        setInterval(() => {
            this.calculateMetrics();
            this.generateReports();
        }, 60000); // Update every minute
    }
    
    /**
     * Set date range for analytics
     */
    setDateRange(startDate, endDate) {
        this.dateRange.start = new Date(startDate);
        this.dateRange.end = new Date(endDate);
        this.calculateMetrics();
        this.generateReports();
    }
    
    /**
     * Export analytics data
     */
    exportAnalytics(format = 'json') {
        const exportData = {
            metrics: this.metrics,
            reports: this.reports,
            dateRange: this.dateRange,
            exportedAt: new Date()
        };
        
        if (format === 'json') {
            return JSON.stringify(exportData, null, 2);
        } else if (format === 'csv') {
            return this.convertToCSV(exportData);
        }
        
        return null;
    }
    
    /**
     * Convert data to CSV format
     */
    convertToCSV(data) {
        // Very basic CSV conversion - not production ready
        const headers = ['Metric', 'Value'];
        let csv = headers.join(',') + '\n';
        
        csv += `Total Tasks,${data.metrics.productivity?.totalTasks || 0}\n`;
        csv += `Completed Tasks,${data.metrics.productivity?.completedTasks || 0}\n`;
        csv += `Completion Rate,${data.metrics.productivity?.completionRate || 0}%\n`;
        
        return csv;
    }
}

// Initialize analytics when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    window.analyticsManager = new AnalyticsManager();
    window.analyticsManager.initialize();
});

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.TaskMasterAnalytics = {
        analyticsManager: window.analyticsManager
    };
}
