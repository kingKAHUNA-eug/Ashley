const pool = require('../db');

const getAllUsers = async () => {
  const [rows] = await pool.execute(`
    SELECT u.UserID, u.Username, u.EmployeeID,
           CONCAT(e.EmpFirstName, ' ', e.EmpLastName) AS FullName
    FROM Users u
    JOIN Employee e ON u.EmployeeID = e.EmployeeID
    ORDER BY u.UserID
  `);
  return rows;
};

const getUserById = async (UserID) => {
  const [rows] = await pool.execute(
    'SELECT * FROM Users WHERE UserID = ?',
    [UserID]
  );
  return rows[0] || null;
};

const getUserByUsername = async (Username) => {
  const [rows] = await pool.execute(
    'SELECT * FROM Users WHERE Username = ?',
    [Username]
  );
  return rows[0] || null;
};

const getUserByEmployeeId = async (EmployeeID) => {
  const [rows] = await pool.execute(
    'SELECT * FROM Users WHERE EmployeeID = ?',
    [EmployeeID]
  );
  return rows[0] || null;
};

const createUser = async (UserID, Username, hashedPassword, EmployeeID) => {
  const [result] = await pool.execute(
    'INSERT INTO Users (UserID, Username, Password, EmployeeID) VALUES (?, ?, ?, ?)',
    [UserID, Username, hashedPassword, EmployeeID]
  );
  return result;
};

const updateUser = async (UserID, Username, hashedPassword) => {
  const [result] = await pool.execute(
    'UPDATE Users SET Username = ?, Password = ? WHERE UserID = ?',
    [Username, hashedPassword, UserID]
  );
  return result;
};

const updateUserUsername = async (UserID, Username) => {
  const [result] = await pool.execute(
    'UPDATE Users SET Username = ? WHERE UserID = ?',
    [Username, UserID]
  );
  return result;
};

const deleteUser = async (UserID) => {
  const [result] = await pool.execute(
    'DELETE FROM Users WHERE UserID = ?',
    [UserID]
  );
  return result;
};

module.exports = {
  getAllUsers,
  getUserById,
  getUserByUsername,
  getUserByEmployeeId,
  createUser,
  updateUser,
  updateUserUsername,
  deleteUser,
};
