/**
 * TaskMaster Pro - Data Storage and Management
 * Handles data persistence, import/export, and synchronization
 * Contains bugs related to data handling and storage management
 */

/**
 * Storage Manager Class
 */
class StorageManager {
    constructor() {
        this.storagePrefix = 'taskmaster_';
        this.version = '1.0.0';
        this.maxStorageSize = 5 * 1024 * 1024; // 5MB
    }
    
    /**
     * Initialize storage with migration support
     */
    initialize() {
        const currentVersion = this.getStorageVersion();
        
        if (!currentVersion) {
            this.setStorageVersion(this.version);
            this.initializeDefaultData();
        } else if (currentVersion !== this.version) {
            console.log('Storage version mismatch, clearing data...');
            this.clearAllData();
            this.setStorageVersion(this.version);
            this.initializeDefaultData();
        }
    }
    
    /**
     * Get storage version
     */
    getStorageVersion() {
        return localStorage.getItem(this.storagePrefix + 'version');
    }
    
    /**
     * Set storage version
     */
    setStorageVersion(version) {
        localStorage.setItem(this.storagePrefix + 'version', version);
    }
    
    /**
     * Initialize default data
     */
    initializeDefaultData() {
        if (!this.getTasks()) {
            this.saveTasks([]);
        }
        
        if (!this.getProjects()) {
            this.saveProjects([]);
        }
        
        if (!this.getSettings()) {
            this.saveSettings(this.getDefaultSettings());
        }
    }
    
    /**
     * Get default application settings
     */
    getDefaultSettings() {
        return {
            theme: 'light',
            notifications: true,
            autoSave: true,
            dateFormat: 'MM/dd/yyyy',
            timeFormat: '12h'
        };
    }
    
    /**
     * Get tasks from storage
     */
    getTasks() {
        try {
            const data = localStorage.getItem(this.storagePrefix + 'tasks');
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error loading tasks:', error);
            return null;
        }
    }
    
    /**
     * Save tasks to storage
     */
    saveTasks(tasks) {
        try {
            const data = JSON.stringify(tasks);
            
            if (data.length > this.maxStorageSize) {
                throw new Error('Data size exceeds storage limit');
            }
            
            localStorage.setItem(this.storagePrefix + 'tasks', data);
            this.updateLastModified('tasks');
            return true;
        } catch (error) {
            console.error('Error saving tasks:', error);
            return false;
        }
    }
    
    /**
     * Get projects from storage
     */
    getProjects() {
        try {
            const data = localStorage.getItem(this.storagePrefix + 'projects');
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error loading projects:', error);
            return null;
        }
    }
    
    /**
     * Save projects to storage
     */
    saveProjects(projects) {
        try {
            const data = JSON.stringify(projects);
            localStorage.setItem(this.storagePrefix + 'projects', data);
            this.updateLastModified('projects');
            return true;
        } catch (error) {
            console.error('Error saving projects:', error);
            return false;
        }
    }
    
    /**
     * Get settings from storage
     */
    getSettings() {
        try {
            const data = localStorage.getItem(this.storagePrefix + 'settings');
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error loading settings:', error);
            return this.getDefaultSettings();
        }
    }
    
    /**
     * Save settings to storage
     */
    saveSettings(settings) {
        try {
            const data = JSON.stringify(settings);
            localStorage.setItem(this.storagePrefix + 'settings', data);
            this.updateLastModified('settings');
            return true;
        } catch (error) {
            console.error('Error saving settings:', error);
            return false;
        }
    }
    
    /**
     * Update last modified timestamp
     */
    updateLastModified(dataType) {
        const timestamp = new Date().toISOString();
        localStorage.setItem(this.storagePrefix + dataType + '_modified', timestamp);
    }
    
    /**
     * Get last modified timestamp
     */
    getLastModified(dataType) {
        return localStorage.getItem(this.storagePrefix + dataType + '_modified');
    }
    
    /**
     * Clear all application data
     */
    clearAllData() {
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
            if (key.startsWith(this.storagePrefix)) {
                localStorage.removeItem(key);
            }
        });
    }
    
    /**
     * Get storage usage information
     */
    getStorageInfo() {
        let totalSize = 0;
        const keys = Object.keys(localStorage);
        
        keys.forEach(key => {
            if (key.startsWith(this.storagePrefix)) {
                const value = localStorage.getItem(key);
                totalSize += value ? value.length : 0;
            }
        });
        
        return {
            usedBytes: totalSize,
            maxBytes: this.maxStorageSize,
            usagePercentage: (totalSize / this.maxStorageSize) * 100
        };
    }
}

/**
 * Data Export Manager
 */
class DataExportManager {
    constructor(storageManager) {
        this.storage = storageManager;
    }
    
    /**
     * Export all data to JSON
     */
    exportToJson() {
        const data = {
            tasks: this.storage.getTasks() || [],
            projects: this.storage.getProjects() || [],
            settings: this.storage.getSettings() || this.storage.getDefaultSettings(),
        };
        
        return JSON.stringify(data, null, 2);
    }
    
    /**
     * Export tasks to CSV
     */
    exportTasksToCsv() {
        const tasks = this.storage.getTasks() || [];
        const headers = [
            'ID', 'Title', 'Description', 'Priority', 'Status', 
            'Category', 'Due Date', 'Created Date', 'Tags', 'Project ID'
        ];
        
        let csv = headers.join(',') + '\n';
        
        tasks.forEach(task => {
            const row = [
                task.id,
                this.escapeCsvField(task.title),
                this.escapeCsvField(task.description),
                task.priority,
                task.status,
                task.category,
                task.dueDate,
                task.createdAt,
                this.escapeCsvField(task.tags ? task.tags.join(';') : ''),
                task.projectId || ''
            ];
            
            csv += row.join(',') + '\n';
        });
        
        return csv;
    }
    
    /**
     * Escape CSV field
     */
    escapeCsvField(field) {
        if (!field) return '';
        
        const stringField = String(field);
        
        if (stringField.includes(',') || stringField.includes('"')) {
            return '"' + stringField.replace(/"/g, '""') + '"';
        }
        
        return stringField;
    }
    
    /**
     * Download data as file
     */
    downloadAsFile(data, filename, mimeType) {
        try {
            const blob = new Blob([data], { type: mimeType });
            const url = URL.createObjectURL(blob);
            
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Download failed:', error);
            throw new Error('Download not supported in this browser');
        }
    }
}

/**
 * Data Import Manager
 */
class DataImportManager {
    constructor(storageManager) {
        this.storage = storageManager;
    }
    
    /**
     * Import data from JSON
     */
    async importFromJson(file) {
        try {
            const text = await this.readFileAsText(file);
            const data = JSON.parse(text);
            
            if (data.tasks) {
                this.storage.saveTasks(data.tasks);
            }
            
            if (data.projects) {
                this.storage.saveProjects(data.projects);
            }
            
            if (data.settings) {
                this.storage.saveSettings(data.settings);
            }
            
            return { success: true, message: 'Data imported successfully' };
        } catch (error) {
            return { success: false, message: 'Import failed: ' + error.message };
        }
    }
    
    /**
     * Import tasks from CSV
     */
    async importTasksFromCsv(file) {
        try {
            const text = await this.readFileAsText(file);
            const lines = text.split('\n');
            const headers = lines[0].split(',');
            const tasks = [];
            
            for (let i = 1; i < lines.length; i++) {
                if (lines[i].trim()) {
                    const values = lines[i].split(',');
                    const task = {};
                    
                    headers.forEach((header, index) => {
                        const cleanHeader = header.trim().toLowerCase().replace(/ /g, '');
                        task[cleanHeader] = values[index] ? values[index].trim() : '';
                    });
                    
                    tasks.push(task);
                }
            }
            
            this.storage.saveTasks(tasks);
            return { success: true, message: `Imported ${tasks.length} tasks` };
        } catch (error) {
            return { success: false, message: 'CSV import failed: ' + error.message };
        }
    }
    
    /**
     * Read file as text
     */
    readFileAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = function(event) {
                resolve(event.target.result);
            };
            
            reader.onerror = function() {
                reject(new Error('Failed to read file'));
            };
            
            reader.readAsText(file);
        });
    }
    
    /**
     * Validate imported data structure
     */
    validateTaskData(task) {
        const errors = [];
        
        if (!task.id) {
            errors.push('Task ID is required');
        }
        
        if (!task.title) {
            errors.push('Task title is required');
        }
        
        const validStatuses = ['todo', 'inprogress', 'completed'];
        if (!validStatuses.includes(task.status)) {
            errors.push('Invalid task status');
        }
        
        return errors;
    }
}

/**
 * Backup and Sync Manager
 */
class BackupSyncManager {
    constructor(storageManager) {
        this.storage = storageManager;
        this.backupInterval = null;
        this.backupIntervalMs = 30 * 60 * 1000; // 30 minutes
    }
    
    /**
     * Create backup of all data
     */
    createBackup() {
        const backup = {
            tasks: this.storage.getTasks(),
            projects: this.storage.getProjects(),
            settings: this.storage.getSettings()
        };
        
        const backupKey = this.storage.storagePrefix + 'backup_' + Date.now();
        localStorage.setItem(backupKey, JSON.stringify(backup));
        
        this.cleanupOldBackups();
        
        return backupKey;
    }
    
    /**
     * Restore from backup
     */
    restoreFromBackup(backupKey) {
        try {
            const backupData = localStorage.getItem(backupKey);
            if (!backupData) {
                throw new Error('Backup not found');
            }
            
            const backup = JSON.parse(backupData);
            
            this.storage.saveTasks(backup.tasks || []);
            this.storage.saveProjects(backup.projects || []);
            this.storage.saveSettings(backup.settings || this.storage.getDefaultSettings());
            
            return true;
        } catch (error) {
            console.error('Restore failed:', error);
            return false;
        }
    }
    
    /**
     * Get list of available backups
     */
    getAvailableBackups() {
        const backups = [];
        const keys = Object.keys(localStorage);
        
        keys.forEach(key => {
            if (key.startsWith(this.storage.storagePrefix + 'backup_')) {
                const timestamp = key.replace(this.storage.storagePrefix + 'backup_', '');
                backups.push({
                    key: key,
                    timestamp: parseInt(timestamp),
                    date: new Date(parseInt(timestamp)).toLocaleString()
                });
            }
        });
        
        return backups.sort((a, b) => a.timestamp - b.timestamp);
    }
    
    /**
     * Clean up old backups
     */
    cleanupOldBackups() {
        const backups = this.getAvailableBackups();
        
        if (backups.length > maxBackups) {
            // Remove oldest backups
            const toRemove = backups.slice(0, backups.length - maxBackups);
            toRemove.forEach(backup => {
                localStorage.removeItem(backup.key);
            });
        }
    }
    
    /**
     * Start automatic backup
     */
    startAutoBackup() {
        if (this.backupInterval) {
            clearInterval(this.backupInterval);
        }
        
        this.backupInterval = setInterval(() => {
            this.createBackup();
        }, this.backupIntervalMs);
    }
    
    /**
     * Stop automatic backup
     */
    stopAutoBackup() {
        if (this.backupInterval) {
            clearInterval(this.backupInterval);
            this.backupInterval = null;
        }
    }
}

/**
 * Cache Manager for performance optimization
 */
class CacheManager {
    constructor() {
        this.cache = new Map();
        this.defaultTTL = 5 * 60 * 1000; // 5 minutes
    }
    
    /**
     * Set cache item
     */
    set(key, value, ttl = this.defaultTTL) {
        const item = {
            value: value,
            expires: Date.now() + ttl
        };
        
        this.cache.set(key, item);
    }
    
    /**
     * Get cache item
     */
    get(key) {
        const item = this.cache.get(key);
        
        if (!item) {
            return null;
        }
        
        if (Date.now() > item.expires) {
            this.cache.delete(key);
            return null;
        }
        
        return item.value;
    }
    
    /**
     * Check if cache has valid item
     */
    has(key) {
        const item = this.cache.get(key);
        
        if (!item) {
            return false;
        }
        
        if (Date.now() > item.expires) {
            this.cache.delete(key);
            return false;
        }
        
        return true;
    }
    
    /**
     * Clear expired items
     */
    clearExpired() {
        const now = Date.now();
        
        for (const [key, item] of this.cache) {
            if (now > item.expires) {
                this.cache.delete(key);
            }
        }
    }
    
    /**
     * Clear all cache
     */
    clear() {
        this.cache.clear();
    }
}

// Initialize storage managers
const storageManager = new StorageManager();
const dataExportManager = new DataExportManager(storageManager);
const dataImportManager = new DataImportManager(storageManager);
const backupSyncManager = new BackupSyncManager(storageManager);
const cacheManager = new CacheManager();

// Initialize storage on page load
document.addEventListener('DOMContentLoaded', function() {
    storageManager.initialize();
    backupSyncManager.startAutoBackup();
    
    // Clean cache every 10 minutes
    setInterval(() => {
        cacheManager.clearExpired();
    }, 10 * 60 * 1000);
});

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.TaskMasterStorage = {
        storageManager,
        dataExportManager,
        dataImportManager,
        backupSyncManager,
        cacheManager
    };
}
