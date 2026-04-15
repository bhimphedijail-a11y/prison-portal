// ========================================
// PRISON RECORD SYSTEM - DATA MANAGEMENT
// ========================================

// Global database object
let prisonData = {
    inmates: [
        { 
            id: 1, 
            name: "John Doe", 
            inmateNumber: "IN-2024-001", 
            cellBlock: "A", 
            cellNumber: "101", 
            charges: "Armed Robbery", 
            sentence: "10 years", 
            entryDate: "2024-01-15", 
            releaseDate: "2034-01-15", 
            status: "Active",
            mugshot: null,
            behavior: "Good",
            medicalConditions: "None"
        },
        { 
            id: 2, 
            name: "Mike Smith", 
            inmateNumber: "IN-2024-002", 
            cellBlock: "B", 
            cellNumber: "205", 
            charges: "Assault and Battery", 
            sentence: "3 years", 
            entryDate: "2024-02-20", 
            releaseDate: "2027-02-20", 
            status: "Active",
            mugshot: null,
            behavior: "Warning issued",
            medicalConditions: "Asthma"
        },
        { 
            id: 3, 
            name: "Robert Johnson", 
            inmateNumber: "IN-2024-003", 
            cellBlock: "A", 
            cellNumber: "108", 
            charges: "Drug Trafficking", 
            sentence: "15 years", 
            entryDate: "2023-11-10", 
            releaseDate: "2038-11-10", 
            status: "Active",
            mugshot: null,
            behavior: "Needs review",
            medicalConditions: "Diabetes"
        },
        { 
            id: 4, 
            name: "William Brown", 
            inmateNumber: "IN-2024-004", 
            cellBlock: "C", 
            cellNumber: "312", 
            charges: "Fraud", 
            sentence: "5 years", 
            entryDate: "2024-03-01", 
            releaseDate: "2029-03-01", 
            status: "Active",
            mugshot: null,
            behavior: "Good",
            medicalConditions: "None"
        }
    ],
    
    staff: [
        { 
            id: 1, 
            name: "Sarah Warden", 
            position: "Chief Warden", 
            badgeNumber: "W-001", 
            shift: "Admin",
            email: "sarah.warden@prison.gov",
            phone: "555-0101",
            hireDate: "2020-01-15"
        },
        { 
            id: 2, 
            name: "James Officer", 
            position: "Senior Correctional Officer", 
            badgeNumber: "O-101", 
            shift: "Night",
            email: "james.officer@prison.gov",
            phone: "555-0102",
            hireDate: "2021-06-20"
        },
        { 
            id: 3, 
            name: "Lisa Admin", 
            position: "System Administrator", 
            badgeNumber: "A-001", 
            shift: "Day",
            email: "lisa.admin@prison.gov",
            phone: "555-0103",
            hireDate: "2022-03-10"
        },
        { 
            id: 4, 
            name: "Michael Guard", 
            position: "Correctional Officer", 
            badgeNumber: "O-102", 
            shift: "Day",
            email: "michael.guard@prison.gov",
            phone: "555-0104",
            hireDate: "2023-01-05"
        }
    ],
    
    incidents: [
        { 
            id: 1, 
            date: "2024-03-10", 
            type: "Fight", 
            location: "Cell Block A", 
            inmate: "John Doe", 
            description: "Physical altercation between two inmates in common area",
            status: "Resolved",
            reportedBy: "James Officer",
            resolution: "Both inmates placed in isolation for 3 days"
        },
        { 
            id: 2, 
            date: "2024-03-12", 
            type: "Contraband", 
            location: "Visiting Area", 
            inmate: "Mike Smith", 
            description: "Found unauthorized mobile phone during search",
            status: "Under Investigation",
            reportedBy: "Michael Guard",
            resolution: "Pending investigation"
        },
        { 
            id: 3, 
            date: "2024-03-15", 
            type: "Medical Emergency", 
            location: "Cell Block B", 
            inmate: "Robert Johnson", 
            description: "Inmate experienced diabetic emergency",
            status: "Resolved",
            reportedBy: "James Officer",
            resolution: "Medical treatment administered, condition stable"
        }
    ],
    
    visitors: [
        { 
            id: 1, 
            date: "2024-03-01", 
            visitorName: "Mary Doe", 
            inmate: "John Doe", 
            relationship: "Spouse", 
            timeIn: "14:00", 
            timeOut: "15:30",
            approvedBy: "James Officer",
            notes: "Regular visit, no issues"
        },
        { 
            id: 2, 
            date: "2024-03-05", 
            visitorName: "Tom Smith", 
            inmate: "Mike Smith", 
            relationship: "Brother", 
            timeIn: "10:00", 
            timeOut: "11:00",
            approvedBy: "Michael Guard",
            notes: "First time visitor"
        },
        { 
            id: 3, 
            date: "2024-03-08", 
            visitorName: "Alice Johnson", 
            inmate: "Robert Johnson", 
            relationship: "Mother", 
            timeIn: "13:30", 
            timeOut: "15:00",
            approvedBy: "Sarah Warden",
            notes: "Special approval granted"
        }
    ],
    
    auditLogs: [],
    
    // Additional system settings
    systemSettings: {
        facilityName: "State Correctional Facility",
        facilityCode: "SCF-001",
        version: "1.0.0",
        lastBackup: new Date().toISOString()
    }
};

// Auto-increment ID trackers
let nextIds = {
    inmate: 5,
    incident: 4,
    visitor: 4
};

// Current logged-in user
let currentUser = null;

// ========================================
// AUDIT LOG FUNCTIONS
// ========================================

// Add entry to audit log
function addAuditLog(action, details) {
    const log = {
        id: prisonData.auditLogs.length + 1,
        timestamp: new Date().toLocaleString(),
        user: currentUser ? currentUser.username : "System",
        role: currentUser ? currentUser.role : "System",
        action: action,
        details: details,
        ip: "127.0.0.1", // In production, get actual IP
        userAgent: navigator.userAgent
    };
    
    prisonData.auditLogs.unshift(log);
    
    // Keep only last 100 logs to prevent storage issues
    if (prisonData.auditLogs.length > 100) {
        prisonData.auditLogs = prisonData.auditLogs.slice(0, 100);
    }
    
    // Save to localStorage after each log
    saveData();
    
    console.log(`[AUDIT] ${action} - ${details}`);
}

// ========================================
// LOCAL STORAGE MANAGEMENT
// ========================================

// Save all data to localStorage
function saveData() {
    try {
        const dataToSave = {
            prisonData: prisonData,
            nextIds: nextIds,
            lastSaved: new Date().toISOString()
        };
        localStorage.setItem('prisonSystemData', JSON.stringify(dataToSave));
        return true;
    } catch (error) {
        console.error('Error saving data:', error);
        addAuditLog('ERROR', `Failed to save data: ${error.message}`);
        return false;
    }
}

// Load all data from localStorage
function loadData() {
    try {
        const saved = localStorage.getItem('prisonSystemData');
        if (saved) {
            const parsed = JSON.parse(saved);
            prisonData = parsed.prisonData;
            nextIds = parsed.nextIds;
            
            // Ensure all required arrays exist (for version compatibility)
            if (!prisonData.auditLogs) prisonData.auditLogs = [];
            if (!prisonData.systemSettings) prisonData.systemSettings = {
                facilityName: "State Correctional Facility",
                facilityCode: "SCF-001",
                version: "1.0.0",
                lastBackup: new Date().toISOString()
            };
            
            addAuditLog('SYSTEM', 'Data loaded from storage');
            return true;
        } else {
            // First time running - initialize with sample data
            addAuditLog('SYSTEM', 'Initialized new database with sample data');
            saveData();
            return true;
        }
    } catch (error) {
        console.error('Error loading data:', error);
        addAuditLog('ERROR', `Failed to load data: ${error.message}`);
        return false;
    }
}

// Export data as JSON file
function exportData() {
    const exportData = {
        exportDate: new Date().toISOString(),
        facilityName: prisonData.systemSettings.facilityName,
        inmates: prisonData.inmates,
        staff: prisonData.staff,
        incidents: prisonData.incidents,
        visitors: prisonData.visitors,
        auditLogs: prisonData.auditLogs
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `prison_data_export_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    
    addAuditLog('EXPORT', `Data exported by ${currentUser?.username}`);
}

// Import data from JSON file
function importData(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const imported = JSON.parse(e.target.result);
            
            // Validate imported data structure
            if (imported.inmates && imported.staff && imported.incidents) {
                prisonData.inmates = imported.inmates;
                prisonData.staff = imported.staff;
                prisonData.incidents = imported.incidents;
                prisonData.visitors = imported.visitors || [];
                
                // Update nextIds
                nextIds.inmate = Math.max(...prisonData.inmates.map(i => i.id), 0) + 1;
                nextIds.incident = Math.max(...prisonData.incidents.map(i => i.id), 0) + 1;
                nextIds.visitor = Math.max(...prisonData.visitors.map(v => v.id), 0) + 1;
                
                addAuditLog('IMPORT', `Data imported by ${currentUser?.username}`);
                saveData();
                alert('Data imported successfully! Refresh the page to see changes.');
                location.reload();
            } else {
                throw new Error('Invalid data structure');
            }
        } catch (error) {
            console.error('Import error:', error);
            alert('Error importing data. Please check file format.');
        }
    };
    reader.readAsText(file);
}

// Clear all data (factory reset)
function factoryReset() {
    if (confirm('WARNING: This will delete ALL data and reset to factory settings. This action cannot be undone. Are you sure?')) {
        if (confirm('FINAL WARNING: Type "RESET" to confirm')) {
            const confirmation = prompt('Type "RESET" to confirm factory reset:');
            if (confirmation === 'RESET') {
                localStorage.removeItem('prisonSystemData');
                addAuditLog('SYSTEM', 'Factory reset performed');
                alert('Data cleared. Page will now reload.');
                location.reload();
            } else {
                alert('Reset cancelled.');
            }
        }
    }
}

// ========================================
// DATA VALIDATION FUNCTIONS
// ========================================

// Validate inmate data before adding
function validateInmateData(inmate) {
    const errors = [];
    if (!inmate.name || inmate.name.trim().length < 2) {
        errors.push('Name must be at least 2 characters');
    }
    if (!inmate.charges || inmate.charges.trim().length < 3) {
        errors.push('Charges must be specified');
    }
    if (inmate.sentence && (isNaN(inmate.sentence) || inmate.sentence < 0)) {
        errors.push('Sentence must be a valid number');
    }
    return errors;
}

// Search inmates by name or number
function searchInmates(searchTerm) {
    if (!searchTerm || searchTerm.trim() === '') {
        return prisonData.inmates;
    }
    
    const term = searchTerm.toLowerCase();
    return prisonData.inmates.filter(inmate => 
        inmate.name.toLowerCase().includes(term) ||
        inmate.inmateNumber.toLowerCase().includes(term) ||
        inmate.charges.toLowerCase().includes(term)
    );
}

// Get statistics summary
function getStatistics() {
    return {
        totalInmates: prisonData.inmates.length,
        activeInmates: prisonData.inmates.filter(i => i.status === 'Active').length,
        totalStaff: prisonData.staff.length,
        totalIncidents: prisonData.incidents.length,
        pendingIncidents: prisonData.incidents.filter(i => i.status === 'Under Investigation').length,
        totalVisitors: prisonData.visitors.length,
        recentVisitors: prisonData.visitors.filter(v => {
            const visitDate = new Date(v.date);
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            return visitDate >= weekAgo;
        }).length
    };
}

// Get upcoming release dates (next 30 days)
function getUpcomingReleases() {
    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);
    
    return prisonData.inmates.filter(inmate => {
        const releaseDate = new Date(inmate.releaseDate);
        return releaseDate >= today && releaseDate <= thirtyDaysFromNow;
    }).sort((a, b) => new Date(a.releaseDate) - new Date(b.releaseDate));
}

// ========================================
// INITIALIZATION
// ========================================

// Initialize the system
function initializeSystem() {
    const loaded = loadData();
    if (loaded) {
        console.log('Prison Record System initialized successfully');
        console.log(`Loaded ${prisonData.inmates.length} inmates, ${prisonData.staff.length} staff`);
    } else {
        console.error('Failed to initialize system');
    }
}

// Auto-save function (every 5 minutes)
setInterval(() => {
    if (currentUser) {
        saveData();
        console.log('Auto-save performed');
    }
}, 300000); // 5 minutes

// Call initialization when script loads
initializeSystem();

// Export functions for use in other files
window.prisonData = prisonData;
window.addAuditLog = addAuditLog;
window.saveData = saveData;
window.loadData = loadData;
window.exportData = exportData;
window.importData = importData;
window.factoryReset = factoryReset;
window.validateInmateData = validateInmateData;
window.searchInmates = searchInmates;
window.getStatistics = getStatistics;
window.getUpcomingReleases = getUpcomingReleases;