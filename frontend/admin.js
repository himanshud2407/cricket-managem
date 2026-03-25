const API_URL = 'http://localhost:5000/api';
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user'));

// Redirect to login if not authenticated or not admin
if (!token || user?.role !== 'admin') {
    window.location.href = 'login.html';
}

const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
};

let teamsData = [];
let matchesData = [];

document.addEventListener('DOMContentLoaded', () => {
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    });

    // Sidebar navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            document.querySelectorAll('.content-section').forEach(s => s.classList.add('hidden'));
            
            e.target.classList.add('active');
            const targetId = e.target.getAttribute('data-target');
            document.getElementById(targetId).classList.remove('hidden');

            // Load data based on section
            if (targetId === 'teams') fetchTeams();
            if (targetId === 'matches') fetchMatchesData();
        });
    });

    // Form Submissions
    document.getElementById('teamForm').addEventListener('submit', saveTeam);
    document.getElementById('matchForm').addEventListener('submit', saveMatch);

    // Initial load for dashboard counts
    loadDashboard();
});

// Modals
function openModal(modalId) { document.getElementById(modalId).classList.add('active'); }
function closeModal(modalId) { document.getElementById(modalId).classList.remove('active'); }

// Dashboard stats
async function loadDashboard() {
    await fetchTeams();
    await fetchMatchesData();
    document.getElementById('totalTeams').innerText = teamsData.length;
    document.getElementById('totalMatches').innerText = matchesData.length;
}

// ------ TEAMS ------
async function fetchTeams() {
    try {
        const res = await fetch(`${API_URL}/teams`);
        teamsData = await res.json();
        renderTeams();
        populateTeamSelects();
    } catch (err) { console.error('Error fetching teams', err); }
}

function renderTeams() {
    const tbody = document.querySelector('#teamsTable tbody');
    tbody.innerHTML = teamsData.map(team => `
        <tr>
            <td>${team.id}</td>
            <td>${team.team_name}</td>
            <td>${team.captain_name || 'No Captain'}</td>
            <td>${new Date(team.created_at).toLocaleDateString()}</td>
            <td class="action-btns">
                <button class="btn btn-outline" onclick='editTeam(${JSON.stringify(team).replace(/'/g, "&apos;")})'>Edit</button>
                <button class="btn btn-danger" onclick="deleteTeam(${team.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

async function saveTeam(e) {
    e.preventDefault();
    const id = document.getElementById('teamId').value;
    const team_name = document.getElementById('teamName').value;

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/teams/${id}` : `${API_URL}/teams`;

    try {
        await fetch(url, { method, headers, body: JSON.stringify({ team_name }) });
        closeModal('teamModal');
        document.getElementById('teamForm').reset();
        document.getElementById('teamId').value = '';
        fetchTeams();
    } catch (err) { console.error(err); }
}

function editTeam(team) {
    document.getElementById('teamId').value = team.id;
    document.getElementById('teamName').value = team.team_name;
    document.getElementById('teamModalTitle').innerText = 'Edit Team';
    openModal('teamModal');
}

async function deleteTeam(id) {
    if (!confirm('Are you sure?')) return;
    try {
        await fetch(`${API_URL}/teams/${id}`, { method: 'DELETE', headers });
        fetchTeams();
    } catch (err) { console.error(err); }
}

// ------ MATCHES ------
async function fetchMatchesData() {
    try {
        const res = await fetch(`${API_URL}/matches`);
        matchesData = await res.json();
        renderMatchesList();
    } catch (err) { console.error('Error fetching matches', err); }
}

function renderMatchesList() {
    const tbody = document.querySelector('#matchesTable tbody');
    tbody.innerHTML = matchesData.map(m => `
        <tr>
            <td>
                <strong>${m.team1_name}</strong> vs <strong>${m.team2_name}</strong>
            </td>
            <td style="font-family: monospace; font-size: 1.1rem; font-weight: bold;">
                ${m.score_team1} - ${m.score_team2}
            </td>
            <td>${m.venue || '-'}</td>
            <td>
                ${m.match_date ? new Date(m.match_date).toLocaleDateString() : '-'} 
                ${m.match_time ? m.match_time : ''}
            </td>
            <td><span class="status-badge status-${m.status.toLowerCase()}">${m.status}</span></td>
            <td class="action-btns">
                <button class="btn btn-outline" onclick='editMatch(${JSON.stringify(m).replace(/'/g, "&apos;")})'>Update</button>
                <button class="btn btn-danger" onclick="deleteMatch(${m.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

function populateTeamSelects() {
    let options = `<option value="">Select Team</option>` + teamsData.map(t => `<option value="${t.id}">${t.team_name}</option>`).join('');
    document.getElementById('team1Select').innerHTML = options;
    document.getElementById('team2Select').innerHTML = options;
}

async function saveMatch(e) {
    e.preventDefault();
    const id = document.getElementById('matchId').value;
    const team1_id = document.getElementById('team1Select').value;
    const team2_id = document.getElementById('team2Select').value;
    const score_team1 = document.getElementById('team1Score').value;
    const score_team2 = document.getElementById('team2Score').value;
    const match_date = document.getElementById('matchDate').value;
    const match_time = document.getElementById('matchTime').value;
    const venue = document.getElementById('matchVenue').value;
    const status = document.getElementById('matchStatus').value;

    if (team1_id === team2_id) {
        alert("A team cannot play against itself!");
        return;
    }

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/matches/${id}` : `${API_URL}/matches`;
    const payload = { team1_id, team2_id, score_team1, score_team2, match_date, match_time, venue, status };

    try {
        await fetch(url, { method, headers, body: JSON.stringify(payload) });
        closeModal('matchModal');
        document.getElementById('matchForm').reset();
        document.getElementById('matchId').value = '';
        fetchMatchesData();
        loadDashboard();
    } catch (err) { console.error(err); }
}

function editMatch(m) {
    document.getElementById('matchId').value = m.id;
    document.getElementById('team1Select').value = m.team1_id;
    document.getElementById('team2Select').value = m.team2_id;
    document.getElementById('team1Score').value = m.score_team1;
    document.getElementById('team2Score').value = m.score_team2;
    document.getElementById('matchDate').value = m.match_date;
    document.getElementById('matchTime').value = m.match_time;
    document.getElementById('matchVenue').value = m.venue || '';
    document.getElementById('matchStatus').value = m.status;
    document.getElementById('matchModalTitle').innerText = 'Update Match';
    openModal('matchModal');
}

async function deleteMatch(id) {
    if (!confirm('Are you sure?')) return;
    try {
        await fetch(`${API_URL}/matches/${id}`, { method: 'DELETE', headers });
        fetchMatchesData();
        loadDashboard();
    } catch (err) { console.error(err); }
}
