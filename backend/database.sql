CREATE DATABASE IF NOT EXISTS sports_tournament;
USE sports_tournament;

CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS teams (
    id INT AUTO_INCREMENT PRIMARY KEY,
    team_name VARCHAR(255) NOT NULL UNIQUE,
    captain_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (captain_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS matches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    team1_id INT NOT NULL,
    team2_id INT NOT NULL,
    venue VARCHAR(255),
    match_date DATE,
    match_time TIME,
    score_team1 INT DEFAULT 0,
    score_team2 INT DEFAULT 0,
    status ENUM('Upcoming', 'Live', 'Completed') DEFAULT 'Upcoming',
    FOREIGN KEY (team1_id) REFERENCES teams(id) ON DELETE CASCADE,
    FOREIGN KEY (team2_id) REFERENCES teams(id) ON DELETE CASCADE
);

-- Insert default admin (password is 'admin123')
INSERT INTO users (full_name, email, password, role) 
VALUES ('Admin', 'admin@admin.com', '$2a$10$I32R2gGXpYzeEZPpHN0y7eZBuUJyOYdj/BL7IqWYu3zAnXBar7R0u', 'admin')
ON DUPLICATE KEY UPDATE email=email;
