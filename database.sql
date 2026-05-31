-- TPPD Database Schema for InfinityFree (MySQL)
-- Run this in your InfinityFree phpMyAdmin

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    badge VARCHAR(20) NOT NULL,
    name VARCHAR(100) NOT NULL,
    rank VARCHAR(50) NOT NULL,
    email VARCHAR(100),
    profilePhoto LONGTEXT,
    bio TEXT,
    contact VARCHAR(255),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    isActive TINYINT(1) DEFAULT 1
);

CREATE TABLE IF NOT EXISTS activity_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    action VARCHAR(100) NOT NULL,
    user VARCHAR(50) NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    details TEXT
);

CREATE TABLE IF NOT EXISTS announcements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    author VARCHAR(50) NOT NULL,
    date DATETIME DEFAULT CURRENT_TIMESTAMP,
    important TINYINT(1) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS certifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    username VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    date VARCHAR(20),
    notes TEXT,
    requestedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cert_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    username VARCHAR(50) NOT NULL,
    certName VARCHAR(100) NOT NULL,
    certType VARCHAR(50) NOT NULL,
    notes TEXT,
    status VARCHAR(20) DEFAULT 'pending',
    requestedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insert owner account (password: OwnerPass123)
INSERT INTO users (username, password, badge, name, rank, email, profilePhoto, isActive) VALUES
('OWNER-001', '$2a$10$yvjyYQ7/IK69dqyDRJl7c.t0Iaiaw6Uqtb43MQRSJzrdEuh3i7kM2', '#0001', 'Owner Account', 'Chief', 'owner@tppd.local', NULL, 1);
