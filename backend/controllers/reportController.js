const pool = require('../db');

// GET /api/reports/on-leave
const getOnLeaveReport = async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT
        e.EmployeeID,
        e.EmpFirstName,
        e.EmpLastName,
        e.LeaveStartDate,
        d.DepartmentID,
        d.DepartmentName,
        p.PositionName
      FROM Employee e
      JOIN Department d ON e.DepartmentID = d.DepartmentID
      JOIN Position   p ON e.PositionID   = p.PositionID
      WHERE e.Status = 'on leave'
      ORDER BY d.DepartmentName, e.EmpLastName
    `);

    const totalOnLeave = rows.length;
    const reportDate   = new Date().toISOString().split('T')[0];

    // Group results by department
    const deptMap = {};
    for (const row of rows) {
      const { DepartmentID, DepartmentName } = row;
      if (!deptMap[DepartmentID]) {
        deptMap[DepartmentID] = {
          DepartmentID,
          DepartmentName,
          employees: [],
        };
      }
      deptMap[DepartmentID].employees.push({
        EmployeeID:     row.EmployeeID,
        EmpFirstName:   row.EmpFirstName,
        EmpLastName:    row.EmpLastName,
        PositionName:   row.PositionName,
        LeaveStartDate: row.LeaveStartDate
          ? new Date(row.LeaveStartDate).toISOString().split('T')[0]
          : null,
      });
    }

    return res.status(200).json({
      totalOnLeave,
      reportDate,
      departments: Object.values(deptMap),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getOnLeaveReport };
