const pool = require('../db');

const BASE_SELECT = `
  SELECT e.*,
         d.DepartmentName,
         p.PositionName
  FROM Employee e
  JOIN Department d ON e.DepartmentID = d.DepartmentID
  JOIN Position   p ON e.PositionID   = p.PositionID
`;

const getAllEmployees = async () => {
  const [rows] = await pool.execute(`${BASE_SELECT} ORDER BY e.EmployeeID`);
  return rows;
};

const getEmployeeById = async (id) => {
  const [rows] = await pool.execute(`${BASE_SELECT} WHERE e.EmployeeID = ?`, [id]);
  return rows[0] || null;
};

const searchEmployees = async (term) => {
  const like = `%${term}%`;
  const [rows] = await pool.execute(
    `${BASE_SELECT}
     WHERE e.EmpFirstName LIKE ?
        OR e.EmpLastName  LIKE ?
        OR e.EmpEmail     LIKE ?
        OR e.Status       LIKE ?
     ORDER BY e.EmployeeID`,
    [like, like, like, like]
  );
  return rows;
};

const createEmployee = async (data) => {
  const {
    EmployeeID, EmpFirstName, EmpLastName, EmpGender,
    EmpDateOfBirth, EmpEmail, EmpTelephone, EmpAddress,
    EmploymentDate, DepartmentID, PositionID, Status, LeaveStartDate,
  } = data;
  const [result] = await pool.execute(
    `INSERT INTO Employee
       (EmployeeID, EmpFirstName, EmpLastName, EmpGender,
        EmpDateOfBirth, EmpEmail, EmpTelephone, EmpAddress,
        EmploymentDate, DepartmentID, PositionID, Status, LeaveStartDate)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      EmployeeID, EmpFirstName, EmpLastName, EmpGender,
      EmpDateOfBirth, EmpEmail, EmpTelephone, EmpAddress,
      EmploymentDate, DepartmentID, PositionID, Status,
      LeaveStartDate || null,
    ]
  );
  return result;
};

const updateEmployee = async (EmployeeID, data) => {
  const {
    EmpFirstName, EmpLastName, EmpGender,
    EmpDateOfBirth, EmpEmail, EmpTelephone, EmpAddress,
    EmploymentDate, DepartmentID, PositionID, Status, LeaveStartDate,
  } = data;
  const [result] = await pool.execute(
    `UPDATE Employee SET
       EmpFirstName   = ?,
       EmpLastName    = ?,
       EmpGender      = ?,
       EmpDateOfBirth = ?,
       EmpEmail       = ?,
       EmpTelephone   = ?,
       EmpAddress     = ?,
       EmploymentDate = ?,
       DepartmentID   = ?,
       PositionID     = ?,
       Status         = ?,
       LeaveStartDate = ?
     WHERE EmployeeID = ?`,
    [
      EmpFirstName, EmpLastName, EmpGender,
      EmpDateOfBirth, EmpEmail, EmpTelephone, EmpAddress,
      EmploymentDate, DepartmentID, PositionID, Status,
      LeaveStartDate || null,
      EmployeeID,
    ]
  );
  return result;
};

// Delete employee inside a transaction (caller must pass a connection)
const deleteEmployeeWithConn = async (conn, EmployeeID) => {
  // Delete linked user first
  await conn.execute('DELETE FROM Users WHERE EmployeeID = ?', [EmployeeID]);
  // Then delete the employee
  await conn.execute('DELETE FROM Employee WHERE EmployeeID = ?', [EmployeeID]);
};

module.exports = {
  getAllEmployees,
  getEmployeeById,
  searchEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployeeWithConn,
};
