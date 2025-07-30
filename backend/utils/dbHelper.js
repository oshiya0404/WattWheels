const { v4: uuidv4 } = require('uuid');
const { dbUtils } = require('../db/sqlConfig');

const getAllFromTable = async (tableName) => {
  try {
    return await dbUtils.all(`SELECT * FROM ${tableName} ORDER BY createdAt DESC`);
  } catch (error) {
    console.log(`Error getting all from ${tableName}:`, error);
    throw error;
  }
};

const getById = async (tableName, id) => {
  try {
    return await dbUtils.get(`SELECT * FROM ${tableName} WHERE id = ?`, [id]);
  } catch (error) {
    console.log(`Error getting by ID from ${tableName}:`, error);
    throw error;
  }
};

const createRecord = async (tableName, data) => {
  try {
    const id = uuidv4();
    const now = new Date().toISOString();
    
    const recordData = {
      id,
      ...data,
      createdAt: now,
      updatedAt: now
    };
    
    const fields = Object.keys(recordData);
    const placeholders = fields.map(() => '?').join(', ');
    const values = Object.values(recordData);
    
    const query = `INSERT INTO ${tableName} (${fields.join(', ')}) VALUES (${placeholders})`;
    await dbUtils.run(query, values);
    
    return await getById(tableName, id);
  } catch (error) {
    console.log(`Error creating record in ${tableName}:`, error);
    throw error;
  }
};

const updateRecord = async (tableName, id, updates) => {
  try {
    updates.updatedAt = new Date().toISOString();
    
    const fields = Object.keys(updates).map(key => `${key} = ?`);
    const values = Object.values(updates);
    values.push(id);
    
    const query = `UPDATE ${tableName} SET ${fields.join(', ')} WHERE id = ?`;
    const result = await dbUtils.run(query, values);
    
    if (result.changes === 0) {
      return null;
    }
    
    return await getById(tableName, id);
  } catch (error) {
    console.log(`Error updating record in ${tableName}:`, error);
    throw error;
  }
};

const deleteRecord = async (tableName, id) => {
  try {
    const record = await getById(tableName, id);
    if (!record) {
      return null;
    }
    
    await dbUtils.run(`DELETE FROM ${tableName} WHERE id = ?`, [id]);
    return record;
  } catch (error) {
    console.log(`Error deleting from ${tableName}:`, error);
    throw error;
  }
};

module.exports = {
  getAllFromTable,
  getById,
  createRecord,
  updateRecord,
  deleteRecord
}; 