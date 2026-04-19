CREATE DATABASE IF NOT EXISTS smart_lost_found;
USE smart_lost_found;

CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    roll_number VARCHAR(100) NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('student', 'teacher', 'staff', 'admin') DEFAULT 'student',
    status ENUM('Pending', 'Approved', 'Blocked') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category_id INT,
    type ENUM('lost', 'found') NOT NULL,
    status ENUM('pending', 'active', 'claimed', 'resolved') DEFAULT 'pending',
    location VARCHAR(255),
    photo_url VARCHAR(255),
    date_lost_found DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

CREATE TABLE claim_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    item_id INT NOT NULL,
    claimer_id INT NOT NULL,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    proof_description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
    FOREIGN KEY (claimer_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert initial categories
INSERT INTO categories (name) VALUES ('Electronics'), ('Books'), ('Accessories'), ('Clothing'), ('Keys'), ('Wallets'), ('ID Cards'), ('Others');

-- Insert default admin user (password: admin1234 hashed with bcrypt length 10)
-- $2b$10$sXKa6XMYeWOZFR0m44UBj.LfbcvRZFKQ.BNJPKkqR7.AeTR44YunO represents 'admin1234'
-- INSERT INTO users (name, email, password, role, status) VALUES ('System Admin', 'admin@metropolitan.edu.bd', '$2b$10$sXKa6XMYeWOZFR0m44UBj.LfbcvRZFKQ.BNJPKkqR7.AeTR44YunO', 'admin', 'Approved');
