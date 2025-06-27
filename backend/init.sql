-- User Info Table
CREATE TABLE IF NOT EXISTS user_info (
    email varchar(100) DEFAULT '', 
    name varchar(100) DEFAULT NULL, 
    type enum('researcher', 'participant') DEFAULT NULL, 
    PRIMARY KEY (email)
);

-- Session Groups Table
CREATE TABLE IF NOT EXISTS session_groups (
    group_id varchar(100) NOT NULL, 
    title varchar(100) NOT NULL, 
    creator_email varchar(255) NOT NULL, 
    PRIMARY KEY (group_id)
);

-- Sessions Table
CREATE TABLE IF NOT EXISTS sessions (
    session_id varchar(255) NOT NULL,
    creator_email varchar(255) NOT NULL,
    title varchar(255) NOT NULL,
    scope varchar(255) NOT NULL,
    type varchar(50) DEFAULT NULL,
    source varchar(400) NOT NULL,
    group_id varchar(80) DEFAULT NULL,
    track varchar(10) DEFAULT NULL,
    PRIMARY KEY (session_id)
);

-- Actions Table
CREATE TABLE IF NOT EXISTS actions (
    session_id varchar(50) NOT NULL,
    action_id varchar(50) NOT NULL,
    name varchar(255) DEFAULT NULL,
    type enum('filled','outlined','round','sharp','two-tone') NOT NULL,
    icon varchar(150) NOT NULL,
    color varchar(50) NOT NULL,
    PRIMARY KEY (action_id)
);

-- Messages Table
CREATE TABLE IF NOT EXISTS messages (
    session_id varchar(50) NOT NULL,
    message_id varchar(50) NOT NULL,
    message varchar(350) DEFAULT NULL,
    time varchar(50) NOT NULL,
    name varchar(100) NOT NULL,
    PRIMARY KEY (message_id)
);

-- Pixels Table
CREATE TABLE IF NOT EXISTS pixels (
    session_id varchar(50) NOT NULL,
    pixel_id varchar(50) NOT NULL,
    color varchar(100) DEFAULT NULL,
    time varchar(50) NOT NULL,
    name varchar(100) NOT NULL,
    x varchar(10) NOT NULL,
    y varchar(10) NOT NULL,
    PRIMARY KEY (pixel_id)
);

-- Prompts Table
CREATE TABLE IF NOT EXISTS prompts (
    session_id VARCHAR(255) NOT NULL,
    prompt_id VARCHAR(36) NOT NULL,
    prompt TEXT NOT NULL,
    time VARCHAR(50) NOT NULL,
    duration INT NOT NULL DEFAULT 0,
    PRIMARY KEY (prompt_id)
);