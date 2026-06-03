const pool = require('../db');

const getAllPositions = async () => {
  const [rows] = await pool.execute('SELECT * FROM Position ORDER BY PositionID');
  return rows;
};

const getPositionById = async (id) => {
  const [rows] = await pool.execute('SELECT * FROM Position WHERE PositionID = ?', [id]);
  return rows[0] || null;
};

const createPosition = async (PositionID, PositionName, RequiredQualification) => {
  const [result] = await pool.execute(
    'INSERT INTO Position (PositionID, PositionName, RequiredQualification) VALUES (?, ?, ?)',
    [PositionID, PositionName, RequiredQualification]
  );
  return result;
};

const updatePosition = async (PositionID, PositionName, RequiredQualification) => {
  const [result] = await pool.execute(
    'UPDATE Position SET PositionName = ?, RequiredQualification = ? WHERE PositionID = ?',
    [PositionName, RequiredQualification, PositionID]
  );
  return result;
};

const deletePosition = async (PositionID) => {
  const [result] = await pool.execute(
    'DELETE FROM Position WHERE PositionID = ?',
    [PositionID]
  );
  return result;
};

const countEmployeesInPosition = async (PositionID) => {
  const [rows] = await pool.execute(
    'SELECT COUNT(*) AS cnt FROM Employee WHERE PositionID = ?',
    [PositionID]
  );
  return rows[0].cnt;
};

module.exports = {
  getAllPositions,
  getPositionById,
  createPosition,
  updatePosition,
  deletePosition,
  countEmployeesInPosition,
};
