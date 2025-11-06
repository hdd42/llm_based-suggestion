/**
 * Database connection utility using better-sqlite3
 * Provides singleton connection to the movies database
 */

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

let db: Database.Database | null = null;

/**
 * Get database path with fallback logic
 * Tries local ./db/movies.db first (production), then ../db/movies.db (development)
 */
function getDatabasePath(): string {
  // Try production path first (inside Next.js app)
  const productionPath = path.join(process.cwd(), 'db', 'movies.db');
  if (fs.existsSync(productionPath)) {
    return productionPath;
  }

  // Fallback to development path (parent directory)
  const devPath = path.join(process.cwd(), '..', 'db', 'movies.db');
  if (fs.existsSync(devPath)) {
    return devPath;
  }

  // If neither exists, throw error
  throw new Error(
    `Database not found. Tried:\n` +
    `  - ${productionPath} (production)\n` +
    `  - ${devPath} (development)`
  );
}

/**
 * Get or create database connection
 * Database path is automatically detected (production or development)
 */
export function getDatabase(): Database.Database {
  if (!db) {
    const dbPath = getDatabasePath();

    db = new Database(dbPath, {
      readonly: false, // Allow writes for enrichment
      fileMustExist: true, // Ensure database exists
    });

    // Enable foreign keys
    db.pragma('foreign_keys = ON');

    console.log('✓ Database connection established:', dbPath);
  }

  return db;
}

/**
 * Close database connection
 * Call this during graceful shutdown
 */
export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
    console.log('✓ Database connection closed');
  }
}

/**
 * Test database connection
 */
export function testConnection(): boolean {
  try {
    const database = getDatabase();
    const result = database.prepare('SELECT COUNT(*) as count FROM movies').get() as { count: number };
    console.log(`✓ Database test successful: ${result.count} movies found`);
    return true;
  } catch (error) {
    console.error('✗ Database test failed:', error);
    return false;
  }
}
