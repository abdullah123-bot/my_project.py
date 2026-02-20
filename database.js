/**
 * Database Connection Manager
 * Supports multiple database backends: PostgreSQL, MySQL, SQLite, Mock
 */

const logger = require('./logger');

class Database {
  constructor() {
    this.connection = null;
    this.type = process.env.DATABASE_TYPE || 'mock';
    this.isConnected = false;
  }

  /**
   * Initialize database connection
   */
  async initialize() {
    try {
      logger.info(`Initializing ${this.type} database...`);

      switch (this.type.toLowerCase()) {
        case 'postgresql':
          await this.initializePostgreSQL();
          break;
        case 'mysql':
          await this.initializeMySQL();
          break;
        case 'mongodb':
          await this.initializeMongoDB();
          break;
        case 'sqlite':
          await this.initializeSQLite();
          break;
        case 'mock':
        default:
          this.initializeMock();
          break;
      }

      this.isConnected = true;
      logger.info(`✅ ${this.type} database initialized successfully`);
    } catch (error) {
      logger.error({
        message: 'Database initialization failed',
        error: error.message,
        database: this.type
      });
      throw error;
    }
  }

  /**
   * PostgreSQL initialization
   */
  async initializePostgreSQL() {
    const { Pool } = require('pg');

    this.connection = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'fhir_medical_records',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      max: process.env.DB_POOL_SIZE || 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: process.env.DB_TIMEOUT || 5000,
      application_name: 'fhir-medical-records-api'
    });

    // Test connection
    const client = await this.connection.connect();
    await client.query('SELECT NOW()');
    client.release();

    logger.info('PostgreSQL connection pool established');
  }

  /**
   * MySQL initialization
   */
  async initializeMySQL() {
    const mysql = require('mysql2/promise');

    this.connection = await mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      database: process.env.DB_NAME || 'fhir_medical_records',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'password',
      waitForConnections: true,
      connectionLimit: process.env.DB_POOL_SIZE || 10,
      queueLimit: 0,
      enableKeepAlive: true
    });

    // Test connection
    const connection = await this.connection.getConnection();
    await connection.ping();
    connection.release();

    logger.info('MySQL connection pool established');
  }

  /**
   * MongoDB initialization
   */
  async initializeMongoDB() {
    const { MongoClient } = require('mongodb');

    const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://localhost:27017', {
      maxPoolSize: process.env.DB_POOL_SIZE || 20,
      serverSelectionTimeoutMS: process.env.DB_TIMEOUT || 5000
    });

    await client.connect();
    this.connection = client.db(process.env.DB_NAME || 'fhir_medical_records');

    logger.info('MongoDB connection established');
  }

  /**
   * SQLite initialization
   */
  async initializeSQLite() {
    const sqlite3 = require('sqlite3').verbose();

    this.connection = new sqlite3.Database(
      process.env.DB_PATH || './fhir_medical_records.db',
      (err) => {
        if (err) {
          throw new Error(`SQLite connection failed: ${err.message}`);
        }
      }
    );

    logger.info('SQLite connection established');
  }

  /**
   * Mock database initialization (development)
   */
  initializeMock() {
    this.connection = new Map();
    logger.warn('⚠️  Using mock in-memory database - NOT FOR PRODUCTION');
  }

  /**
   * Close database connection
   */
  async close() {
    try {
      if (this.type === 'postgresql' && this.connection) {
        await this.connection.end();
      } else if (this.type === 'mysql' && this.connection) {
        await this.connection.end();
      } else if (this.type === 'mongodb' && this.connection) {
        await this.connection.client.close();
      } else if (this.type === 'sqlite' && this.connection) {
        this.connection.close();
      }

      this.isConnected = false;
      logger.info('Database connection closed');
    } catch (error) {
      logger.error({ message: 'Error closing database connection', error: error.message });
    }
  }

  /**
   * Execute query
   */
  async query(sql, params = []) {
    if (!this.isConnected) {
      throw new Error('Database not connected');
    }

    try {
      switch (this.type.toLowerCase()) {
        case 'postgresql': {
          const result = await this.connection.query(sql, params);
          return { rows: result.rows, rowCount: result.rowCount };
        }
        case 'mysql': {
          const [rows] = await this.connection.execute(sql, params);
          return { rows, rowCount: rows.length };
        }
        case 'mongodb': {
          // Handle MongoDB operations
          return { rows: [], rowCount: 0 };
        }
        case 'sqlite': {
          return new Promise((resolve, reject) => {
            this.connection.all(sql, params, (err, rows) => {
              if (err) reject(err);
              else resolve({ rows, rowCount: rows?.length || 0 });
            });
          });
        }
        case 'mock':
        default:
          // Mock implementation
          return { rows: [], rowCount: 0 };
      }
    } catch (error) {
      logger.error({
        message: 'Query execution failed',
        sql,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Health check
   */
  async healthCheck() {
    try {
      switch (this.type.toLowerCase()) {
        case 'postgresql': {
          const result = await this.connection.query('SELECT 1');
          return { healthy: !!result.rows };
        }
        case 'mysql': {
          const connection = await this.connection.getConnection();
          await connection.ping();
          connection.release();
          return { healthy: true };
        }
        default:
          return { healthy: this.isConnected };
      }
    } catch (error) {
      logger.error({ message: 'Database health check failed', error: error.message });
      return { healthy: false, error: error.message };
    }
  }
}

// Singleton pattern
let dbInstance = null;

async function getDatabase() {
  if (!dbInstance) {
    dbInstance = new Database();
    await dbInstance.initialize();
  }
  return dbInstance;
}

module.exports = {
  Database,
  getDatabase
};
