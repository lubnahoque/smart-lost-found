-- Migration to add status and remove verified column
-- Execute this on your local database

ALTER TABLE users ADD COLUMN status ENUM('Pending', 'Approved', 'Blocked') DEFAULT 'Pending' AFTER role;
UPDATE users SET status = 'Approved' WHERE verified = TRUE;
UPDATE users SET status = 'Pending' WHERE verified = FALSE;
ALTER TABLE users DROP COLUMN verified;
