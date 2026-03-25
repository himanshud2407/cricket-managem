require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function seed() {
    try {
        const pool = mysql.createPool({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'sports_tournament'
        });

        console.log('Clearing existing data...');
        await pool.query('SET FOREIGN_KEY_CHECKS = 0;');
        await pool.query('TRUNCATE TABLE matches;');
        await pool.query('TRUNCATE TABLE teams;');
        await pool.query('TRUNCATE TABLE users;');
        await pool.query('SET FOREIGN_KEY_CHECKS = 1;');

        const hashedUserPassword = await bcrypt.hash('user123', 10);
        const hashedAdminPassword = await bcrypt.hash('admin123', 10);

        console.log('Seeding Users...');
        const [u1] = await pool.query("INSERT INTO users (full_name, email, password, role) VALUES ('MS Dhoni', 'msd@csk.com', ?, 'user')", [hashedUserPassword]);
        const [u2] = await pool.query("INSERT INTO users (full_name, email, password, role) VALUES ('Rohit Sharma', 'rohit@mi.com', ?, 'user')", [hashedUserPassword]);
        const [u3] = await pool.query("INSERT INTO users (full_name, email, password, role) VALUES ('Virat Kohli', 'virat@rcb.com', ?, 'user')", [hashedUserPassword]);
        const [u4] = await pool.query("INSERT INTO users (full_name, email, password, role) VALUES ('Hardik Pandya', 'hardik@mi.com', ?, 'user')", [hashedUserPassword]);
        const [admin] = await pool.query("INSERT INTO users (full_name, email, password, role) VALUES ('Admin', 'admin@admin.com', ?, 'admin')", [hashedAdminPassword]);

        console.log('Seeding Teams...');
        const [t1] = await pool.query("INSERT INTO teams (team_name, captain_id) VALUES ('Chennai Super Kings', ?)", [u1.insertId]);
        const [t2] = await pool.query("INSERT INTO teams (team_name, captain_id) VALUES ('Mumbai Indians', ?)", [u2.insertId]);
        const [t3] = await pool.query("INSERT INTO teams (team_name, captain_id) VALUES ('Royal Challengers Bengaluru', ?)", [u3.insertId]);
        const [t4] = await pool.query("INSERT INTO teams (team_name, captain_id) VALUES ('Gujarat Titans', ?)", [u4.insertId]);

        console.log('Seeding Matches...');
        // Live Match
        await pool.query("INSERT INTO matches (team1_id, team2_id, venue, match_date, match_time, score_team1, score_team2, status) VALUES (?, ?, 'M. A. Chidambaram Stadium', CURDATE(), '19:30', 145, 120, 'Live')", [t1.insertId, t3.insertId]);
        
        // Upcoming Matches
        await pool.query("INSERT INTO matches (team1_id, team2_id, venue, match_date, match_time, score_team1, score_team2, status) VALUES (?, ?, 'Wankhede Stadium', DATE_ADD(CURDATE(), INTERVAL 1 DAY), '19:30', 0, 0, 'Upcoming')", [t2.insertId, t4.insertId]);
        
        // Completed Matches (to populate stats)
        // RCB wins vs MI
        await pool.query("INSERT INTO matches (team1_id, team2_id, venue, match_date, match_time, score_team1, score_team2, status) VALUES (?, ?, 'M. Chinnaswamy Stadium', DATE_SUB(CURDATE(), INTERVAL 1 DAY), '19:30', 205, 198, 'Completed')", [t3.insertId, t2.insertId]);
        
        // CSK wins vs GT
        await pool.query("INSERT INTO matches (team1_id, team2_id, venue, match_date, match_time, score_team1, score_team2, status) VALUES (?, ?, 'Narendra Modi Stadium', DATE_SUB(CURDATE(), INTERVAL 2 DAY), '19:30', 178, 175, 'Completed')", [t1.insertId, t4.insertId]);
        
        // MI wins vs CSK
        await pool.query("INSERT INTO matches (team1_id, team2_id, venue, match_date, match_time, score_team1, score_team2, status) VALUES (?, ?, 'Wankhede Stadium', DATE_SUB(CURDATE(), INTERVAL 3 DAY), '19:30', 185, 180, 'Completed')", [t2.insertId, t1.insertId]);
        
        // GT wins vs RCB
        await pool.query("INSERT INTO matches (team1_id, team2_id, venue, match_date, match_time, score_team1, score_team2, status) VALUES (?, ?, 'Narendra Modi Stadium', DATE_SUB(CURDATE(), INTERVAL 4 DAY), '19:30', 190, 180, 'Completed')", [t4.insertId, t3.insertId]);

        console.log('Database seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
}

seed();
