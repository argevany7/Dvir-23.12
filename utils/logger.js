const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Path to the logs database
const DB_PATH = path.join(__dirname, '../logs.db');

// Create/Connect to the database
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        process.stderr.write(`❌ Error connecting to logs database: ${err.message}\n`);
    } else {
        // process.stdout.write('✅ Connected to logs database\n');
    }
});

// Initialize table immediately to ensure it exists before any logs are written
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        level TEXT,
        message TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) {
            process.stderr.write(`❌ Error creating logs table: ${err.message}\n`);
        }
    });
});

/**
 * Saves a log entry to the database
 * @param {string} level - 'INFO', 'ERROR', 'WARN', etc.
 * @param {string} message - The message to log
 */
function saveLog(level, message) {
    // Ensure message is a string
    const messageStr = typeof message === 'string' ? message : JSON.stringify(message);

    // We use a fire-and-forget approach here to not block execution
    // but we wrap in a try-catch just in case
    try {
        db.serialize(() => {
            db.run(`INSERT INTO logs (level, message) VALUES (?, ?)`, [level, messageStr], (err) => {
                if (err) {
                    // If DB write fails, we can't really do much but print to stderr
                    // using process.stderr to avoid infinite recursion if we used console.error
                    process.stderr.write(`❌ Failed to write to logs.db: ${err.message}\n`);
                }
            });
        });
    } catch (e) {
        process.stderr.write(`❌ Exception writing to logs.db: ${e.message}\n`);
    }
}

/**
 * Overrides console.log and console.error to save to database
 */
function setupLogger() {
    const originalLog = console.log;
    const originalError = console.error;
    const originalWarn = console.warn;

    console.log = function (...args) {
        // Call original function so it still shows in terminal
        originalLog.apply(console, args);

        // Format the message same way console.log does (roughly)
        const message = args.map(arg =>
            typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
        ).join(' ');

        saveLog('INFO', message);
    };

    console.error = function (...args) {
        originalError.apply(console, args);

        const message = args.map(arg =>
            typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
        ).join(' ');

        saveLog('ERROR', message);
    };

    console.warn = function (...args) {
        originalWarn.apply(console, args);

        const message = args.map(arg =>
            typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
        ).join(' ');

        saveLog('WARN', message);
    };

    process.stdout.write('✅ Logger initialized - capturing console output to logs.db\n');
}

module.exports = {
    setupLogger,
    db // Exporting db connection in case we need it later
};
