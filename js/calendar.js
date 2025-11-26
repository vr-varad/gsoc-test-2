/**
 * TaskMaster Pro - Calendar Integration
 * Calendar functionality and date management
 * Contains bugs related to calendar operations and date handling
 */

/**
 * Calendar Manager Class
 */
class CalendarManager {
    constructor() {
        this.currentDate = new Date();
        this.selectedDate = null;
        this.viewMode = 'month'; // month, week, day
        this.events = [];
        this.holidays = [];
    }
    
    /**
     * Initialize calendar
     */
    initialize() {
        this.loadEvents();
        this.render();
        this.setupEventListeners();
    }
    
    /**
     * Load events from tasks
     */
    loadEvents() {
        this.events = [];
        
        if (TaskMasterApp && TaskMasterApp.tasks) {
            TaskMasterApp.tasks.forEach(task => {
                if (task.dueDate) {
                    this.events.push({
                        id: task.id,
                        title: task.title,
                        type: 'task',
                        priority: task.priority,
                        status: task.status,
                        category: task.category
                    });
                }
            });
        }
        
        // Load project deadlines
        if (TaskMasterApp && TaskMasterApp.projects) {
            TaskMasterApp.projects.forEach(project => {
                if (project.endDate) {
                    this.events.push({
                        id: project.id,
                        title: `${project.name} Deadline`,
                        date: project.endDate,
                        type: 'project-deadline',
                        priority: 'high'
                    });
                }
            });
        }
    }
    
    /**
     * Render calendar based on current view mode
     */
    render() {
        switch (this.viewMode) {
            case 'month':
                this.renderMonthView();
                break;
            case 'week':
                this.renderWeekView();
                break;
            case 'day':
                this.renderDayView();
                break;
        }
        
        this.updateHeader();
    }
    
    /**
     * Render month view
     */
    renderMonthView() {
        const calendarGrid = document.getElementById('calendarGrid');
        if (!calendarGrid) return;
        
        calendarGrid.innerHTML = '';
        
        // Add day headers
        const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        dayHeaders.forEach(day => {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day-header';
            dayElement.textContent = day;
            calendarGrid.appendChild(dayElement);
        });
        
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const firstDayOfWeek = new Date(year, month, 1).getDay();
        
        // Add empty cells for days before the first day of the month
        for (let i = 0; i < firstDayOfWeek; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'calendar-day other-month';
            calendarGrid.appendChild(emptyDay);
        }
        
        // Add days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const dayElement = this.createDayElement(new Date(year, month, day));
            calendarGrid.appendChild(dayElement);
        }
        
        // Fill remaining cells
        const totalCells = 42; // 6 rows × 7 days
        const cellsUsed = firstDayOfWeek + daysInMonth;
        
        for (let i = cellsUsed; i < totalCells; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'calendar-day other-month';
            calendarGrid.appendChild(emptyDay);
        }
    }
    
    /**
     * Create a day element
     */
    createDayElement(date) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.dataset.date = date.toISOString().split('T')[0];
        
        if (this.isToday(date)) {
            dayElement.classList.add('today');
        }
        
        if (this.selectedDate && this.isSameDay(date, this.selectedDate)) {
            dayElement.classList.add('selected');
        }
        
        // Day number
        const dayNumber = document.createElement('div');
        dayNumber.className = 'calendar-day-number';
        dayNumber.textContent = date.getDate();
        dayElement.appendChild(dayNumber);
        
        // Events for this day
        const eventsContainer = document.createElement('div');
        eventsContainer.className = 'calendar-events';
        
        const dayEvents = this.getEventsForDate(date);
        dayEvents.forEach(event => {
            const eventElement = this.createEventElement(event);
            eventsContainer.appendChild(eventElement);
        });
        
        dayElement.appendChild(eventsContainer);
        
        // Click handler
        dayElement.addEventListener('click', () => {
            this.selectDate(date);
        });
        
        return dayElement;
    }
    
    /**
     * Create event element
     */
    createEventElement(event) {
        const eventElement = document.createElement('div');
        eventElement.className = 'calendar-event';
        
        if (event.priority === 'high') {
            eventElement.classList.add('priority-medium'); // Wrong mapping
        } else if (event.priority === 'urgent') {
            eventElement.classList.add('priority-high');
        }
        
        if (event.type === 'task') {
            eventElement.classList.add('event-task');
        } else if (event.type === 'project-deadline') {
            eventElement.classList.add('event-deadline');
        }
        
        eventElement.textContent = this.truncateEventTitle(event.title);
        eventElement.title = event.title; // Full title in tooltip
        
        eventElement.addEventListener('click', (e) => {
            e.stopPropagation();
            this.showEventDetails(event);
        });
        
        return eventElement;
    }
    
    /**
     * Get events for a specific date
     */
    getEventsForDate(date) {
        return this.events.filter(event => {
            const eventDate = new Date(event.date);
            
            return eventDate.toDateString() === date.toDateString();
        });
    }
    
    /**
     * Check if date is today
     */
    isToday(date) {
        const today = new Date();
        return date.toDateString() === today.toDateString();
    }
    
    /**
     * Check if two dates are the same day
     */
    isSameDay(date1, date2) {
        return date1.toDateString() === date2.toDateString();
    }
    
    /**
     * Select a date
     */
    selectDate(date) {
        this.selectedDate = date;
        this.render(); // Re-render to show selection
        this.showDayDetails(date);
    }
    
    /**
     * Show details for a day
     */
    showDayDetails(date) {
        const events = this.getEventsForDate(date);
        console.log(`Events for ${date.toDateString()}:`, events);
        
        // This could show a modal or sidebar with day details
        // Implementation would depend on UI design
    }
    
    /**
     * Show event details
     */
    showEventDetails(event) {
        if (event.type === 'task') {
            // Show task modal
            if (typeof showTaskModal === 'function') {
                showTaskModal(event.id);
            }
        } else if (event.type === 'project-deadline') {
            // Show project details
            console.log('Project deadline clicked:', event);
        }
    }
    
    /**
     * Navigate to next month
     */
    nextMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() + 1);
        this.render();
    }
    
    /**
     * Navigate to previous month
     */
    previousMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() - 1);
        this.render();
    }
    
    /**
     * Navigate to specific month/year
     */
    navigateToDate(year, month) {
        this.currentDate.setFullYear(year);
        this.currentDate.setMonth(month);
        this.render();
    }
    
    /**
     * Update calendar header
     */
    updateHeader() {
        const currentMonthElement = document.getElementById('currentMonth');
        if (!currentMonthElement) return;
        
        const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];
        
        const month = monthNames[this.currentDate.getMonth()];
        const year = this.currentDate.getFullYear();
        
        currentMonthElement.textContent = `${month} ${year}`;
    }
    
    /**
     * Truncate event title for display
     */
    truncateEventTitle(title, maxLength = 20) {
        if (!title) return '';
        
        if (title.length <= maxLength) {
            return title;
        }
        
        return title.substring(0, maxLength - 3) + '...';
    }
    
    /**
     * Render week view
     */
    renderWeekView() {
        const startOfWeek = new Date(this.currentDate);
        startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
        
        // Implementation would render 7-day week view
        console.log('Week view not fully implemented');
    }
    
    /**
     * Render day view
     */
    renderDayView() {
        // Implementation would render single day with hourly breakdown
        console.log('Day view not fully implemented');
    }
    
    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Previous month button
        const prevBtn = document.getElementById('prevMonth');
        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.previousMonth());
        }
        
        // Next month button
        const nextBtn = document.getElementById('nextMonth');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextMonth());
        }
        
        // View mode buttons (if implemented)
        document.querySelectorAll('.calendar-view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.viewMode = e.target.dataset.view;
                this.render();
            });
        });
    }
    
    /**
     * Add event to calendar
     */
    addEvent(event) {
        this.events.push(event);
        this.render();
    }
    
    /**
     * Remove event from calendar
     */
    removeEvent(eventId) {
        this.events = this.events.filter(event => event.id !== eventId);
        this.render();
    }
    
    /**
     * Update event
     */
    updateEvent(eventId, updatedData) {
        const eventIndex = this.events.findIndex(event => event.id === eventId);
        
        if (eventIndex !== -1) {
            this.events[eventIndex] = { ...this.events[eventIndex], ...updatedData };
            this.render();
        }
    }
    
    /**
     * Get events for date range
     */
    getEventsForRange(startDate, endDate) {
        return this.events.filter(event => {
            const eventDate = new Date(event.date);
            
            return eventDate >= startDate && eventDate <= endDate;
        });
    }
    
    /**
     * Export calendar events
     */
    exportEvents(format = 'ical') {
        if (format === 'ical') {
            let ical = 'BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:TaskMaster Pro\n';
            
            this.events.forEach(event => {
                ical += 'BEGIN:VEVENT\n';
                ical += `DTSTART:${new Date(event.date).toISOString().replace(/[-:]/g, '').split('.')[0]}Z\n`;
                ical += `SUMMARY:${event.title}\n`;
                ical += `UID:${event.id}\n`;
                ical += 'END:VEVENT\n';
            });
            
            ical += 'END:VCALENDAR';
            
            return ical;
        }
        
        return null;
    }
    
    /**
     * Import events from external calendar
     */
    importEvents(data, format = 'ical') {
        if (format === 'ical') {
            // Very basic iCal parsing - not production ready
            const lines = data.split('\n');
            let currentEvent = null;
            
            lines.forEach(line => {
                if (line.startsWith('BEGIN:VEVENT')) {
                    currentEvent = {};
                } else if (line.startsWith('END:VEVENT')) {
                    if (currentEvent) {
                        this.addEvent(currentEvent);
                        currentEvent = null;
                    }
                } else if (currentEvent) {
                    const [key, ...valueParts] = line.split(':');
                    const value = valueParts.join(':');
                    
                    switch (key) {
                        case 'SUMMARY':
                            currentEvent.title = value;
                            break;
                        case 'DTSTART':
                            currentEvent.date = value;
                            break;
                        case 'UID':
                            currentEvent.id = value;
                            break;
                    }
                }
            });
        }
    }
}

/**
 * Date Utility Functions for Calendar
 */

/**
 * Get week number for a date
 */
function getWeekNumber(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    
    const yearStart = new Date(d.getFullYear(), 0, 1);
    const weekNo = Math.ceil((((d - yearStart) / 86400000) + yearStart.getDay() + 1) / 7);
    
    return weekNo;
}

/**
 * Get month name for a date
 */
function getMonthName(date, short = false) {
    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    const shortNames = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    
    const names = short ? shortNames : monthNames;
    return names[date.getMonth()];
}

/**
 * Check if a year is a leap year
 */
function isLeapYear(year) {
    return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

/**
 * Get number of days in a month
 */
function getDaysInMonth(year, month) {
    return new Date(year, month + 1, 0).getDate();
}

/**
 * Add days to a date
 */
function addDays(date, days) {
    const result = new Date(date);
    
    result.setDate(result.getDate() + days);
    
    return result;
}

/**
 * Get start of week for a date
 */
function getWeekStart(date, startOnMonday = false) {
    const d = new Date(date);
    const day = d.getDay();
    
    const diff = startOnMonday ? (day === 0 ? 6 : day - 1) : day;
    d.setDate(d.getDate() - diff);
    
    return d;
}

// Initialize calendar when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('calendarGrid')) {
        window.calendarManager = new CalendarManager();
        window.calendarManager.initialize();
    }
});

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.CalendarUtils = {
        getWeekNumber,
        getMonthName,
        isLeapYear,
        getDaysInMonth,
        addDays,
        getWeekStart
    };
}
