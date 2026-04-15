// ========================================
// PRISON RECORD SYSTEM - MAIN APPLICATION LOGIC
// ========================================

// ========================================
// AUTHENTICATION & SESSION MANAGEMENT
// ========================================

// Check authentication status on page load
function checkAuth() {
    const loggedIn = sessionStorage.getItem('loggedIn');
    const userRole = sessionStorage.getItem('userRole');
    const username = sessionStorage.getItem('username');
    
    if (window.location.pathname.includes('dashboard.html')) {
        if (!loggedIn || loggedIn !== 'true') {
            window.location.href = 'index.html';
            return false;
        }
        
        // Set current user
        currentUser = {
            username: username,
            role: userRole,
            roleDisplay: sessionStorage.getItem('userRoleDisplay')
        };
        
        // Update UI with user info
        const usernameSpan = document.getElementById('currentUsername');
        const roleSpan = document.getElementById('currentUserRole');
        if (usernameSpan) usernameSpan.innerText = username;
        if (roleSpan) roleSpan.innerText = sessionStorage.getItem('userRoleDisplay') || userRole;
        
        // Show/hide admin features based on role
        if (userRole === 'admin' || userRole === 'warden') {
            const auditLink = document.getElementById('auditLink');
            if (auditLink) auditLink.style.display = 'flex';
        }
        
        addAuditLog('LOGIN', `User ${username} (${userRole}) accessed the dashboard`);
        return true;
    }
    return true;
}

// Login handler
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const role = document.getElementById('role').value;
        const roleDisplay = document.getElementById('role').options[document.getElementById('role').selectedIndex].text;
        
        if (!username) {
            showAlert('Please enter a username', 'error');
            return;
        }
        
        // Demo authentication - any password works
        sessionStorage.setItem('loggedIn', 'true');
        sessionStorage.setItem('username', username);
        sessionStorage.setItem('userRole', role);
        sessionStorage.setItem('userRoleDisplay', roleDisplay);
        
        addAuditLog('LOGIN_ATTEMPT', `Successful login for ${username} (${role})`);
        saveData();
        
        // Redirect to dashboard
        window.location.href = 'dashboard.html';
    });
}

// Logout function
function logout() {
    if (currentUser) {
        addAuditLog('LOGOUT', `User ${currentUser.username} logged out`);
        saveData();
    }
    sessionStorage.clear();
    window.location.href = 'index.html';
}

// Show alert message
function showAlert(message, type = 'error') {
    const alertDiv = document.getElementById('errorAlert');
    if (alertDiv) {
        alertDiv.textContent = message;
        alertDiv.className = `alert ${type}`;
        alertDiv.style.display = 'block';
        setTimeout(() => {
            alertDiv.style.display = 'none';
        }, 3000);
    } else {
        alert(message);
    }
}

// ========================================
// PAGE NAVIGATION & SECTION MANAGEMENT
// ========================================

// Show different sections of the dashboard
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    const targetSection = document.getElementById(`${sectionName}Section`);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Find and highlight the clicked nav item
    const navItems = document.querySelectorAll('.nav-item');
    for (let item of navItems) {
        if (item.getAttribute('onclick') && item.getAttribute('onclick').includes(sectionName)) {
            item.classList.add('active');
            break;
        }
    }
    
    // Load section data dynamically
    switch(sectionName) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'inmates':
            loadInmates();
            break;
        case 'staff':
            loadStaff();
            break;
        case 'incidents':
            loadIncidents();
            break;
        case 'visitors':
            loadVisitors();
            break;
        case 'audit':
            loadAuditLogs();
            break;
    }
    
    addAuditLog('NAVIGATION', `User viewed ${sectionName} section`);
}

// ========================================
// DASHBOARD FUNCTIONS
// ========================================

function loadDashboard() {
    const stats = getStatistics();
    
    const statsHtml = `
        <div class="stat-card" onclick="showSection('inmates')">
            <div class="icon">👥</div>
            <h3>Total Inmates</h3>
            <div class="number">${stats.totalInmates}</div>
            <small>${stats.activeInmates} active</small>
        </div>
        <div class="stat-card" onclick="showSection('staff')">
            <div class="icon">👮</div>
            <h3>Staff Members</h3>
            <div class="number">${stats.totalStaff}</div>
            <small>On duty today</small>
        </div>
        <div class="stat-card" onclick="showSection('incidents')">
            <div class="icon">⚠️</div>
            <h3>Incidents (30 days)</h3>
            <div class="number">${stats.totalIncidents}</div>
            <small>${stats.pendingIncidents} pending</small>
        </div>
        <div class="stat-card" onclick="showSection('visitors')">
            <div class="icon">🚪</div>
            <h3>Recent Visitors</h3>
            <div class="number">${stats.recentVisitors}</div>
            <small>Last 7 days</small>
        </div>
    `;
    
    const statsGrid = document.getElementById('statsGrid');
    if (statsGrid) statsGrid.innerHTML = statsHtml;
    
    // Load upcoming releases
    const upcomingReleases = getUpcomingReleases();
    let recentHtml = '<h3>📅 Upcoming Releases (Next 30 Days)</h3>';
    
    if (upcomingReleases.length > 0) {
        recentHtml += '<ul>';
        upcomingReleases.forEach(inmate => {
            recentHtml += `<li>
                <strong>${inmate.name}</strong> (${inmate.inmateNumber}) - 
                Release Date: ${inmate.releaseDate} - 
                Cell: ${inmate.cellBlock}-${inmate.cellNumber}
            </li>`;
        });
        recentHtml += '</ul>';
    } else {
        recentHtml += '<p>No upcoming releases in the next 30 days.</p>';
    }
    
    // Add recent activity
    recentHtml += '<h3 style="margin-top: 20px;">📋 Recent Activity</h3><ul>';
    const recentLogs = prisonData.auditLogs.slice(0, 10);
    if (recentLogs.length > 0) {
        recentLogs.forEach(log => {
            recentHtml += `<li>[${log.timestamp}] <strong>${log.user}</strong> (${log.role}): ${log.action} - ${log.details}</li>`;
        });
    } else {
        recentHtml += '<li>No recent activity</li>';
    }
    recentHtml += '</ul>';
    
    const recentActivity = document.getElementById('recentActivity');
    if (recentActivity) recentActivity.innerHTML = recentHtml;
}

// ========================================
// INMATE MANAGEMENT FUNCTIONS
// ========================================

function loadInmates() {
    let tableHtml = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Inmate #</th>
                    <th>Cell</th>
                    <th>Charges</th>
                    <th>Entry Date</th>
                    <th>Release Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    prisonData.inmates.forEach(inmate => {
        tableHtml += `
            <tr>
                <td>${inmate.id}</td>
                <td><strong>${inmate.name}</strong></td>
                <td>${inmate.inmateNumber}</td>
                <td>${inmate.cellBlock}-${inmate.cellNumber}</td>
                <td>${inmate.charges}</td>
                <td>${inmate.entryDate}</td>
                <td>${inmate.releaseDate}</td>
                <td><span class="status-${inmate.status.toLowerCase()}">${inmate.status}</span></td>
                <td>
                    <button onclick="viewInmate(${inmate.id})" class="btn-edit">👁️ View</button>
                    <button onclick="editInmate(${inmate.id})" class="btn-edit">✏️ Edit</button>
                    <button onclick="deleteInmate(${inmate.id})" class="btn-danger">🗑️ Delete</button>
                </td>
            </tr>
        `;
    });
    
    tableHtml += `
            </tbody>
        </table>
    `;
    
    const inmateList = document.getElementById('inmateList');
    if (inmateList) inmateList.innerHTML = tableHtml;
}

function showAddInmateForm() {
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <h2>➕ Add New Inmate</h2>
        <form id="addInmateForm">
            <div class="form-group">
                <label>Full Name *</label>
                <input type="text" id="inmateName" required placeholder="Enter full name">
            </div>
            <div class="form-group">
                <label>Charges *</label>
                <input type="text" id="charges" required placeholder="Enter criminal charges">
            </div>
            <div class="form-group">
                <label>Sentence (years) *</label>
                <input type="number" id="sentence" required placeholder="Number of years">
            </div>
            <div class="form-group">
                <label>Cell Block</label>
                <select id="cellBlock">
                    <option value="A">Block A</option>
                    <option value="B">Block B</option>
                    <option value="C">Block C</option>
                    <option value="D">Block D</option>
                </select>
            </div>
            <div class="form-group">
                <label>Cell Number</label>
                <input type="text" id="cellNumber" placeholder="e.g., 101">
            </div>
            <div class="form-group">
                <label>Medical Conditions</label>
                <textarea id="medicalConditions" placeholder="Any medical conditions to note"></textarea>
            </div>
            <button type="submit">Add Inmate</button>
        </form>
    `;
    
    document.getElementById('modal').style.display = 'block';
    
    document.getElementById('addInmateForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const sentenceYears = parseInt(document.getElementById('sentence').value);
        const entryDate = new Date();
        const releaseDate = new Date();
        releaseDate.setFullYear(releaseDate.getFullYear() + sentenceYears);
        
        const newInmate = {
            id: nextIds.inmate++,
            name: document.getElementById('inmateName').value,
            inmateNumber: `IN-${new Date().getFullYear()}-${String(nextIds.inmate).padStart(3, '0')}`,
            cellBlock: document.getElementById('cellBlock').value,
            cellNumber: document.getElementById('cellNumber').value,
            charges: document.getElementById('charges').value,
            sentence: sentenceYears + " years",
            entryDate: entryDate.toISOString().split('T')[0],
            releaseDate: releaseDate.toISOString().split('T')[0],
            status: "Active",
            medicalConditions: document.getElementById('medicalConditions').value || "None",
            behavior: "Good"
        };
        
        const errors = validateInmateData(newInmate);
        if (errors.length > 0) {
            alert(errors.join('\n'));
            return;
        }
        
        prisonData.inmates.push(newInmate);
        addAuditLog('ADD_INMATE', `Added inmate ${newInmate.name} (${newInmate.inmateNumber})`);
        saveData();
        loadInmates();
        closeModal();
        showAlert('Inmate added successfully!', 'success');
    });
}

function viewInmate(inmateId) {
    const inmate = prisonData.inmates.find(i => i.id === inmateId);
    if (!inmate) return;
    
    const incidents = prisonData.incidents.filter(i => i.inmate === inmate.name);
    const visits = prisonData.visitors.filter(v => v.inmate === inmate.name);
    
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <h2>👤 Inmate Details: ${inmate.name}</h2>
        <div class="inmate-details">
            <p><strong>Inmate Number:</strong> ${inmate.inmateNumber}</p>
            <p><strong>Cell Location:</strong> Block ${inmate.cellBlock}, Cell ${inmate.cellNumber}</p>
            <p><strong>Charges:</strong> ${inmate.charges}</p>
            <p><strong>Sentence:</strong> ${inmate.sentence}</p>
            <p><strong>Entry Date:</strong> ${inmate.entryDate}</p>
            <p><strong>Release Date:</strong> ${inmate.releaseDate}</p>
            <p><strong>Status:</strong> ${inmate.status}</p>
            <p><strong>Behavior:</strong> ${inmate.behavior}</p>
            <p><strong>Medical Conditions:</strong> ${inmate.medicalConditions}</p>
            
            <h3 style="margin-top: 20px;">Incident History</h3>
            ${incidents.length > 0 ? 
                `<ul>${incidents.map(i => `<li>${i.date}: ${i.type} - ${i.status}</li>`).join('')}</ul>` : 
                '<p>No incidents recorded</p>'}
            
            <h3 style="margin-top: 20px;">Visit History</h3>
            ${visits.length > 0 ? 
                `<ul>${visits.map(v => `<li>${v.date}: ${v.visitorName} (${v.relationship})</li>`).join('')}</ul>` : 
                '<p>No visits recorded</p>'}
        </div>
    `;
    
    document.getElementById('modal').style.display = 'block';
    addAuditLog('VIEW_INMATE', `Viewed details for inmate ${inmate.name}`);
}

function editInmate(inmateId) {
    const inmate = prisonData.inmates.find(i => i.id === inmateId);
    if (!inmate) return;
    
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <h2>✏️ Edit Inmate: ${inmate.name}</h2>
        <form id="editInmateForm">
            <div class="form-group">
                <label>Name</label>
                <input type="text" id="inmateName" value="${inmate.name}" required>
            </div>
            <div class="form-group">
                <label>Cell Block</label>
                <select id="cellBlock">
                    <option value="A" ${inmate.cellBlock === 'A' ? 'selected' : ''}>Block A</option>
                    <option value="B" ${inmate.cellBlock === 'B' ? 'selected' : ''}>Block B</option>
                    <option value="C" ${inmate.cellBlock === 'C' ? 'selected' : ''}>Block C</option>
                    <option value="D" ${inmate.cellBlock === 'D' ? 'selected' : ''}>Block D</option>
                </select>
            </div>
            <div class="form-group">
                <label>Cell Number</label>
                <input type="text" id="cellNumber" value="${inmate.cellNumber}">
            </div>
            <div class="form-group">
                <label>Status</label>
                <select id="status">
                    <option value="Active" ${inmate.status === 'Active' ? 'selected' : ''}>Active</option>
                    <option value="Inactive" ${inmate.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
                    <option value="Transferred" ${inmate.status === 'Transferred' ? 'selected' : ''}>Transferred</option>
                    <option value="Released" ${inmate.status === 'Released' ? 'selected' : ''}>Released</option>
                </select>
            </div>
            <div class="form-group">
                <label>Behavior Notes</label>
                <textarea id="behavior">${inmate.behavior || ''}</textarea>
            </div>
            <button type="submit">Save Changes</button>
        </form>
    `;
    
    document.getElementById('modal').style.display = 'block';
    
    document.getElementById('editInmateForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        inmate.name = document.getElementById('inmateName').value;
        inmate.cellBlock = document.getElementById('cellBlock').value;
        inmate.cellNumber = document.getElementById('cellNumber').value;
        inmate.status = document.getElementById('status').value;
        inmate.behavior = document.getElementById('behavior').value;
        
        addAuditLog('EDIT_INMATE', `Edited inmate ${inmate.name} (${inmate.inmateNumber})`);
        saveData();
        loadInmates();
        closeModal();
        showAlert('Inmate updated successfully!', 'success');
    });
}

function deleteInmate(inmateId) {
    const inmate = prisonData.inmates.find(i => i.id === inmateId);
    if (!inmate) return;
    
    if (confirm(`Are you sure you want to delete inmate ${inmate.name}? This action will be logged.`)) {
        addAuditLog('DELETE_INMATE', `Deleted inmate ${inmate.name} (${inmate.inmateNumber})`);
        prisonData.inmates = prisonData.inmates.filter(i => i.id !== inmateId);
        saveData();
        loadInmates();
        loadDashboard();
        showAlert('Inmate deleted successfully!', 'success');
    }
}

// ========================================
// STAFF MANAGEMENT FUNCTIONS
// ========================================

function loadStaff() {
    let tableHtml = `
        <table>
            <thead>
                <tr><th>Name</th><th>Position</th><th>Badge Number</th><th>Shift</th><th>Email</th><th>Phone</th></tr>
            </thead>
            <tbody>
    `;
    
    prisonData.staff.forEach(staff => {
        tableHtml += `
            <tr>
                <td><strong>${staff.name}</strong></td>
                <td>${staff.position}</td>
                <td>${staff.badgeNumber}</td>
                <td>${staff.shift}</td>
                <td>${staff.email}</td>
                <td>${staff.phone}</td>
            </tr>
        `;
    });
    
    tableHtml += '</tbody></table>';
    const staffList = document.getElementById('staffList');
    if (staffList) staffList.innerHTML = tableHtml;
}

// ========================================
// INCIDENT MANAGEMENT FUNCTIONS
// ========================================

function loadIncidents() {
    let tableHtml = `
        <table>
            <thead>
                <tr><th>Date</th><th>Type</th><th>Location</th><th>Inmate</th><th>Reported By</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
    `;
    
    prisonData.incidents.forEach(incident => {
        tableHtml += `
            <tr>
                <td>${incident.date}</td>
                <td>${incident.type}</td>
                <td>${incident.location}</td>
                <td>${incident.inmate}</td>
                <td>${incident.reportedBy}</td>
                <td><span class="status-${incident.status.toLowerCase().replace(' ', '')}">${incident.status}</span></td>
                <td><button onclick="viewIncident(${incident.id})" class="btn-edit">View</button></td>
            </tr>
        `;
    });
    
    tableHtml += '</tbody></table>';
    const incidentList = document.getElementById('incidentList');
    if (incidentList) incidentList.innerHTML = tableHtml;
}

function showAddIncidentForm() {
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <h2>🚨 Report Incident</h2>
        <form id="addIncidentForm">
            <div class="form-group">
                <label>Incident Type *</label>
                <select id="type" required>
                    <option value="Fight">Fight / Altercation</option>
                    <option value="Contraband">Contraband Found</option>
                    <option value="Medical">Medical Emergency</option>
                    <option value="Escape">Escape Attempt</option>
                    <option value="Property">Property Damage</option>
                </select>
            </div>
            <div class="form-group">
                <label>Location *</label>
                <input type="text" id="location" required placeholder="Specific location">
            </div>
            <div class="form-group">
                <label>Inmate Involved</label>
                <select id="inmate">
                    <option value="">Select inmate</option>
                    ${prisonData.inmates.map(i => `<option value="${i.name}">${i.name} (${i.inmateNumber})</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Description *</label>
                <textarea id="description" required placeholder="Detailed description of incident"></textarea>
            </div>
            <button type="submit">Report Incident</button>
        </form>
    `;
    
    document.getElementById('modal').style.display = 'block';
    
    document.getElementById('addIncidentForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const newIncident = {
            id: nextIds.incident++,
            date: new Date().toISOString().split('T')[0],
            type: document.getElementById('type').value,
            location: document.getElementById('location').value,
            inmate: document.getElementById('inmate').value || "Unknown",
            description: document.getElementById('description').value,
            status: "Under Investigation",
            reportedBy: currentUser ? currentUser.username : "System"
        };
        
        prisonData.incidents.push(newIncident);
        addAuditLog('REPORT_INCIDENT', `Reported ${newIncident.type} incident involving ${newIncident.inmate}`);
        saveData();
        loadIncidents();
        closeModal();
        showAlert('Incident reported successfully!', 'success');
    });
}

function viewIncident(incidentId) {
    const incident = prisonData.incidents.find(i => i.id === incidentId);
    if (!incident) return;
    
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <h2>⚠️ Incident Report #${incident.id}</h2>
        <div class="incident-details">
            <p><strong>Date:</strong> ${incident.date}</p>
            <p><strong>Type:</strong> ${incident.type}</p>
            <p><strong>Location:</strong> ${incident.location}</p>
            <p><strong>Inmate Involved:</strong> ${incident.inmate}</p>
            <p><strong>Reported By:</strong> ${incident.reportedBy}</p>
            <p><strong>Status:</strong> ${incident.status}</p>
            <p><strong>Description:</strong> ${incident.description}</p>
            ${incident.resolution ? `<p><strong>Resolution:</strong> ${incident.resolution}</p>` : ''}
        </div>
    `;
    
    document.getElementById('modal').style.display = 'block';
}

// ========================================
// VISITOR MANAGEMENT FUNCTIONS
// ========================================

function loadVisitors() {
    let tableHtml = `
        <table>
            <thead>
                <tr><th>Date</th><th>Visitor Name</th><th>Inmate</th><th>Relationship</th><th>Time In</th><th>Time Out</th><th>Approved By</th></tr>
            </thead>
            <tbody>
    `;
    
    prisonData.visitors.forEach(visitor => {
        tableHtml += `
            <tr>
                <td>${visitor.date}</td>
                <td><strong>${visitor.visitorName}</strong></td>
                <td>${visitor.inmate}</td>
                <td>${visitor.relationship}</td>
                <td>${visitor.timeIn}</td>
                <td>${visitor.timeOut}</td>
                <td>${visitor.approvedBy || 'N/A'}</td>
            </tr>
        `;
    });
    
    tableHtml += '</tbody></table>';
    const visitorList = document.getElementById('visitorList');
    if (visitorList) visitorList.innerHTML = tableHtml;
}

function showAddVisitorForm() {
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <h2>📝 Log Visitor</h2>
        <form id="addVisitorForm">
            <div class="form-group">
                <label>Visitor Name *</label>
                <input type="text" id="visitorName" required placeholder="Full name">
            </div>
            <div class="form-group">
                <label>Inmate to Visit *</label>
                <select id="inmate" required>
                    <option value="">Select inmate</option>
                    ${prisonData.inmates.map(i => `<option value="${i.name}">${i.name} (${i.inmateNumber})</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Relationship *</label>
                <input type="text" id="relationship" required placeholder="e.g., Spouse, Parent, Sibling">
            </div>
            <div class="form-group">
                <label>Time In *</label>
                <input type="time" id="timeIn" required>
            </div>
            <div class="form-group">
                <label>Time Out *</label>
                <input type="time" id="timeOut" required>
            </div>
            <div class="form-group">
                <label>Notes</label>
                <textarea id="notes" placeholder="Any additional notes"></textarea>
            </div>
            <button type="submit">Log Visitor</button>
        </form>
    `;
    
    document.getElementById('modal').style.display = 'block';
    
    document.getElementById('addVisitorForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const newVisitor = {
            id: nextIds.visitor++,
            date: new Date().toISOString().split('T')[0],
            visitorName: document.getElementById('visitorName').value,
            inmate: document.getElementById('inmate').value,
            relationship: document.getElementById('relationship').value,
            timeIn: document.getElementById('timeIn').value,
            timeOut: document.getElementById('timeOut').value,
            notes: document.getElementById('notes').value,
            approvedBy: currentUser ? currentUser.username : "System"
        };
        
        prisonData.visitors.push(newVisitor);
        addAuditLog('LOG_VISITOR', `Logged visit for ${newVisitor.visitorName} visiting ${newVisitor.inmate}`);
        saveData();
        loadVisitors();
        closeModal();
        showAlert('Visitor logged successfully!', 'success');
    });
}

// ========================================
// AUDIT LOG FUNCTIONS
// ========================================

function loadAuditLogs() {
    let tableHtml = `
        <table>
            <thead>
                <tr><th>Timestamp</th><th>User</th><th>Role</th><th>Action</th><th>Details</th></tr>
            </thead>
            <tbody>
    `;
    
    prisonData.auditLogs.forEach(log => {
        tableHtml += `
            <tr>
                <td>${log.timestamp}</td>
                <td><strong>${log.user}</strong></td>
                <td>${log.role}</td>
                <td>${log.action}</td>
                <td>${log.details}</td>
            </tr>
        `;
    });
    
    tableHtml += '</tbody></table>';
    
    if (prisonData.auditLogs.length === 0) {
        tableHtml = '<p class="empty-state">No audit logs available yet.</p>';
    }
    
    const auditLogsDiv = document.getElementById('auditLogs');
    if (auditLogsDiv) auditLogsDiv.innerHTML = tableHtml;
}

// ========================================
// MODAL FUNCTIONS
// ========================================

function closeModal() {
    const modal = document.getElementById('modal');
    if (modal) modal.style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('modal');
    if (event.target === modal) {
        closeModal();
    }
}

// ========================================
// INITIALIZATION
// ========================================

// Initialize the application
function init() {
    checkAuth();
    
    // Load initial data if on dashboard
    if (window.location.pathname.includes('dashboard.html')) {
        loadDashboard();
        loadInmates();
        loadStaff();
        loadIncidents();
        loadVisitors();
    }
}

// Run initialization when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}