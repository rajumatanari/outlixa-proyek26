const Database = require('better-sqlite3');
const db = new Database('C:/Users/user/.local/share/kilo/kilo.db');
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
console.log(JSON.stringify(tables));