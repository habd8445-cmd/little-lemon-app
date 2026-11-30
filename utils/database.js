import * as SQLite from "expo-sqlite";

let db;

async function getDb() {
  if (!db) {
    db = await SQLite.openDatabaseAsync("little_lemon");
  }
  return db;
}

export async function createTable() {
  const database = await getDb();
  // يتم مسح الجدول القديم إن وُجد لإصلاح اختلاف الأعمدة، وبعد أول تشغيل ناجح يُفضل حذف سطر DROP TABLE
  await database.execAsync(`
    DROP TABLE IF EXISTS menuitems;
    CREATE TABLE IF NOT EXISTS menuitems (
      id INTEGER PRIMARY KEY NOT NULL,
      name TEXT,
      price REAL,
      description TEXT,
      image TEXT,
      category TEXT
    );
  `);
}

export async function getMenuItems() {
  const database = await getDb();
  const allRows = await database.getAllAsync("SELECT * FROM menuitems");
  return allRows;
}

export async function saveMenuItems(menuItems) {
  const database = await getDb();
  for (const item of menuItems) {
    await database.runAsync(
      "INSERT OR REPLACE INTO menuitems (id, name, price, description, image, category) VALUES (?, ?, ?, ?, ?, ?)",
      [
        item.id,
        item.name,
        item.price,
        item.description,
        item.image,
        item.category,
      ],
    );
  }
}

export async function filterByQueryAndCategories(query, activeCategories) {
  const database = await getDb();
  const lowerCategories = activeCategories.map((c) => c.toLowerCase());
  const placeholders = lowerCategories.map(() => "?").join(", ");
  const sql = `SELECT * FROM menuitems WHERE name LIKE ? AND LOWER(category) IN (${placeholders})`;
  const params = [`%${query}%`, ...lowerCategories];
  const rows = await database.getAllAsync(sql, params);
  return rows;
}
