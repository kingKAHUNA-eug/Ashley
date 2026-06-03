const pool = require('../db');

const getAllDepartments = async () => {
  const [rows] = await pool.execute('SELECT * FROM Department ORDER BY DepartmentID');
  return rows;
};

const getDepartmentById = async (id) => {
  const [rows] = await pool.execute('SELECT * FROM Department WHERE DepartmentID = ?', [id]);
  return rows[0] || null;
};

const createDepartment = async (DepartmentID, DepartmentName) => {
  const [result] = await pool.execute(
    'INSERT INTO Department (DepartmentID, DepartmentName) VALUES (?, ?)',
    [DepartmentID, DepartmentName]
  );
  return result;
};

const updateDepartment = async (DepartmentID, DepartmentName) => {
  const [result] = await pool.execute(
    'UPDATE Department SET DepartmentName = ? WHERE DepartmentID = ?',
    [DepartmentName, DepartmentID]
  );
  return result;
};

const deleteDepartment = async (DepartmentID) => {
  const [result] = await pool.execute(
    'DELETE FROM Department WHERE DepartmentID = ?',
    [DepartmentID]
  );
  return result;
};

const countEmployeesInDepartment = async (DepartmentID) => {
  const [rows] = await pool.execute(
    'SELECT COUNT(*) AS cnt FROM Employee WHERE DepartmentID = ?',
    [DepartmentID]
  );
  return rows[0].cnt;
};

module.exports = {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  countEmployeesInDepartment,
};
