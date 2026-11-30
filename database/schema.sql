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

 USE campus_kitchen;

-- Stores active user sessions.
CREATE TABLE IF NOT EXISTS sessions (
    session_id VARCHAR(128)
        COLLATE utf8mb4_bin NOT NULL,

    expires INT UNSIGNED NOT NULL,

    data MEDIUMTEXT
        COLLATE utf8mb4_bin,

    PRIMARY KEY (session_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
USE campus_kitchen;

-- Stores each user's custom recipe categories.
CREATE TABLE IF NOT EXISTS categories (
    category_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL,

    UNIQUE (user_id, name),

    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
);

-- Stores the main information about each recipe.
CREATE TABLE IF NOT EXISTS recipes (
    recipe_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    image MEDIUMTEXT,
    servings INT UNSIGNED NOT NULL,
    prep_time INT UNSIGNED DEFAULT 0,
    cook_time INT UNSIGNED DEFAULT 0,
    instructions TEXT NOT NULL,
    source_url VARCHAR(2048),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
);

-- Stores individual ingredients for each recipe.
CREATE TABLE IF NOT EXISTS ingredients (
    ingredient_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    recipe_id INT UNSIGNED NOT NULL,
    name VARCHAR(255) NOT NULL,
    measurement VARCHAR(100) NOT NULL,

    FOREIGN KEY (recipe_id)
        REFERENCES recipes(recipe_id)
        ON DELETE CASCADE
);