const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Use persistent disk path in production, local path in development
const getDbPath = () => {
  if (process.env.NODE_ENV === 'production') {
    // Render persistent disk mount path
    const persistentPath = '/opt/render/project/src/backend/wattwheels.db';
    return persistentPath;
  }
  return path.join(__dirname, 'wattwheels.db');
};

const dbPath = getDbPath();

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.log('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
  }
});

db.run('PRAGMA foreign_keys = ON');

const dbUtils = {
  run: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, changes: this.changes });
        }
      });
    });
  },

  get: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  },

  all: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  },

  transaction: (statements) => {
    return new Promise((resolve, reject) => {
      db.serialize(() => {
        db.run('BEGIN TRANSACTION');
        
        const results = [];
        let completed = 0;
        let hasError = false;

        statements.forEach((stmt, index) => {
          if (hasError) {
            return;
          }
          
          db.run(stmt.sql, stmt.params || [], function(err) {
            if (err) {
              hasError = true;
              db.run('ROLLBACK');
              reject(err);
            } else {
              results[index] = { id: this.lastID, changes: this.changes };
              completed++;
              
              if (completed === statements.length) {
                db.run('COMMIT', (err) => {
                  if (err) {
                    reject(err);
                  } else {
                    resolve(results);
                  }
                });
              }
            }
          });
        });
      });
    });
  }
};

const initializeDatabase = async () => {
  try {
    await dbUtils.run(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        firstName TEXT NOT NULL,
        lastName TEXT NOT NULL,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'customer',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await dbUtils.run(`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        category TEXT,
        imageUrl TEXT,
        stock INTEGER DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await dbUtils.run(`
      CREATE TABLE IF NOT EXISTS carts (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        total REAL DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await dbUtils.run(`
      CREATE TABLE IF NOT EXISTS cart_items (
        id TEXT PRIMARY KEY,
        cartId TEXT NOT NULL,
        productId TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        price REAL NOT NULL,
        total REAL NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (cartId) REFERENCES carts(id) ON DELETE CASCADE,
        FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
      )
    `);

    await dbUtils.run(`
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        total REAL NOT NULL,
        status TEXT DEFAULT 'pending',
        shippingAddress TEXT,
        paymentMethod TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await dbUtils.run(`
      CREATE TABLE IF NOT EXISTS order_items (
        id TEXT PRIMARY KEY,
        orderId TEXT NOT NULL,
        productId TEXT NOT NULL,
        productName TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        price REAL NOT NULL,
        total REAL NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
      )
    `);

    await dbUtils.run(`
      CREATE TABLE IF NOT EXISTS reviews (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        productId TEXT NOT NULL,
        rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment TEXT,
        userName TEXT NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE,
        UNIQUE(userId, productId)
      )
    `);

    await insertSampleData();
    
    console.log('Database schema initialized successfully');
  } catch (error) {
    console.log('Error initializing database:', error);
    throw error;
  }
};

const insertSampleData = async () => {
  try {
    const adminExists = await dbUtils.get('SELECT id FROM users WHERE email = ?', ['admin@wattwheels.com']);
    
    if (!adminExists) {
      await dbUtils.run(`
        INSERT INTO users (id, firstName, lastName, name, email, password, role)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, ['admin-1', 'Admin', 'User', 'Admin User', 'admin@wattwheels.com', 
          '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin']);
    }

    const productsExist = await dbUtils.get('SELECT id FROM products LIMIT 1');
    
    if (!productsExist) {
      const products = [
        ['1', 'Tesla Model 3', 'Electric sedan with autopilot features and long range capability', 45000, 'Sedans', '/assets/images/tesla-model-3.jpg', 5],
        ['2', 'Nissan Leaf', 'Compact electric vehicle perfect for city driving', 32000, 'Compact', '/assets/images/nissan-leaf.jpg', 8],
        ['3', 'BMW i3', 'Premium electric car with innovative design and sustainable materials', 50000, 'Luxury', '/assets/images/bmw-i3.jpg', 3],
        ['4', 'Tesla Model Y', 'Electric SUV with impressive performance and spacious interior', 65000, 'SUVs', '/assets/images/tesla-model-y.jpg', 4],
        ['5', 'Chevrolet Bolt EV', 'Affordable electric vehicle with excellent range', 28000, 'Compact', '/assets/images/chevrolet-bolt.jpg', 6],
        ['6', 'Audi e-tron', 'Luxury electric SUV with premium features and comfort', 75000, 'Luxury', '/assets/images/audi-etron.jpg', 2],
        ['7', 'Ford Mustang Mach-E', 'Electric crossover SUV inspired by the iconic Mustang', 55000, 'SUVs', '/assets/images/ford-mach-e.jpg', 7],
        ['8', 'Volkswagen ID.4', 'Versatile electric SUV with German engineering', 42000, 'SUVs', '/assets/images/vw-id4.jpg', 5],
        ['9', 'Hyundai Ioniq 5', 'Futuristic electric crossover with ultra-fast charging', 48000, 'Crossovers', '/assets/images/hyundai-ioniq5.jpg', 3],
        ['10', 'Lucid Air Dream', 'Ultra-luxury electric sedan with exceptional range', 140000, 'Luxury', '/assets/images/lucid-air.jpg', 1]
      ];

      for (const product of products) {
        await dbUtils.run(`
          INSERT INTO products (id, name, description, price, category, imageUrl, stock)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `, product);
      }
    }
  } catch (error) {
    console.log('Error inserting sample data:', error);
  }
};

const closeDatabase = () => {
  db.close((err) => {
    if (err) {
      console.log('Error closing database:', err.message);
    } else {
      console.log('Database connection closed');
    }
  });
};

module.exports = {
  db,
  dbUtils,
  initializeDatabase,
  closeDatabase
};
