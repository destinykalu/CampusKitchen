CREATE DATABASE IF NOT EXISTS campus_kitchen
      CHARACTER SET utf8mb4
      COLLATE utf8mb4_unicode_ci;

USE campus_kitchen;

CREATE TABLE users (
   user_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
   fname VARCHAR(50) NOT NULL,
   lname VARCHAR(50) NOT NULL,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
 );

 