const API_URL = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', () => {
    fetchMatches();
    const token = localStorage.getItem('token');
    if (token) {
        fetchUserStats();
    }
    updateAuthUI();
});

async function updateAuthUI() {
    const authNav = document.getElementById('authNav');
    const heroBtns = document.getElementById('heroBtns');
    const token = localStorage.getItem('token');
    
    if (token) {
        authNav.innerHTML = `
            <span style="margin-right: 1rem; font-size: 0.9rem; color: var(--text-muted);">Logged in</span>
            <button class="btn btn-outline" id="logoutBtn">Logout</button>
        `;
        if (heroBtns) heroBtns.classList.add('hidden');
        
        document.getElementById('logoutBtn').onclick = (e) => {
            e.preventDefault();
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.reload();
        };
    }
}

async function fetchUserStats() {
    try {
        const token = localStorage.getItem('token');
        const user = JSON.parse(localStorage.getItem('user'));
        
        // Only show stats for normal users, not admins or guests
        if (!token || user?.role !== 'user') {
            document.getElementById('userStatsSection').classList.add('hidden');
            return;
        }

        const response = await fetch(`${API_URL}/stats`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();

        if (response.ok && data.hasTeam) {
            document.getElementById('userStatsSection').classList.remove('hidden');
            document.getElementById('userTeamName').innerText = data.teamName;
            document.getElementById('statsMatches').innerText = data.matchesPlayed;
            document.getElementById('statsRuns').innerText = data.totalRuns;
            document.getElementById('statsWins').innerText = data.wins;
            document.getElementById('statsLosses').innerText = data.losses;
        } else {
            document.getElementById('userStatsSection').classList.add('hidden');
        }
    } catch (error) {
        console.error('Error fetching user stats:', error);
        document.getElementById('userStatsSection').classList.add('hidden');
    }
}

async function fetchMatches() {
    try {
        const response = await fetch(`${API_URL}/matches`);
        const matches = await response.json();
        
        const liveMatches = matches.filter(m => m.status === 'Live');
        const upcomingMatches = matches.filter(m => m.status === 'Upcoming');
        const completedMatches = matches.filter(m => m.status === 'Completed');
        
        renderMatches('liveMatches', liveMatches);
        renderMatches('upcomingMatches', upcomingMatches);
        renderMatches('completedMatches', completedMatches);
    } catch (error) {
        console.error('Error fetching matches:', error);
    }
}

function renderMatches(containerId, matches) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (matches.length === 0) {
        container.innerHTML = `<p class="empty-state">No matches found in this category.</p>`;
        return;
    }

    container.innerHTML = matches.map(match => `
        <div class="match-card">
            <div class="match-header">
                <div>${match.venue || 'TBA'}</div>
                <div class="status-badge status-${match.status.toLowerCase()}">${match.status}</div>
            </div>
            <div class="teams-container">
                <div class="team-row">
                    <div class="team-name">
                        <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(match.team1_name)}&background=random&color=fff&bold=true" alt="${match.team1_name}" style="width: 32px; height: 32px; border-radius: 50%;">
                        ${match.team1_name}
                    </div>
                    <div class="team-score">${match.score_team1}</div>
                </div>
                <div class="team-row mt-2">
                    <div class="team-name">
                        <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(match.team2_name)}&background=random&color=fff&bold=true" alt="${match.team2_name}" style="width: 32px; height: 32px; border-radius: 50%;">
                        ${match.team2_name}
                    </div>
                    <div class="team-score">${match.score_team2}</div>
                </div>
            </div>
            <div class="match-footer d-flex justify-between">
                <div>
                    ${match.status === 'Completed' ? getWinnerText(match) : 'Match scheduled'}
                </div>
                <div>
                    ${match.match_date ? new Date(match.match_date).toLocaleDateString() : ''} 
                    ${match.match_time ? match.match_time : ''}
                </div>
            </div>
        </div>
    `).join('');
}

function getWinnerText(match) {
    if (match.score_team1 > match.score_team2) return `${match.team1_name} won`;
    if (match.score_team2 > match.score_team1) return `${match.team2_name} won`;
    return 'Draw';
}
