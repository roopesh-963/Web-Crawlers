const fs = require("fs");
const { DB_FILE } = require("./config");

const EMPTY_DB = {
  users: [],
  resources: [],
  reviews: [],
};

function ensureDBFile() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(EMPTY_DB, null, 2), "utf-8");
  }
}

function readDB() {
  ensureDBFile();
  const raw = fs.readFileSync(DB_FILE, "utf-8");
  try {
    const parsed = JSON.parse(raw);
    return {
      users: parsed.users || [],
      resources: parsed.resources || [],
      reviews: parsed.reviews || [],
    };
  } catch {
    return { ...EMPTY_DB };
  }
}

function writeDB(nextDB) {
  fs.writeFileSync(DB_FILE, JSON.stringify(nextDB, null, 2), "utf-8");
}

function nextId(list) {
  if (!list.length) return "1";
  return String(Math.max(...list.map((item) => Number(item.id) || 0)) + 1);
}

module.exports = {
  readDB,
  writeDB,
  nextId,
};
