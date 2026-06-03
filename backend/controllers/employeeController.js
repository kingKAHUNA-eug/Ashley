const pool = require('../db');
const {
  getAllEmployees,
  getEmployeeById,
  searchEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployeeWithConn,
} = require('../models/Employee');

const VALID_STATUSES = ['active', 'on leave', 'blacklisted', 'dismissed', 'resigned'];

/**
 * Validate the employee request body.
 * Returns an error string, or null if valid.
 */
const validateEmployeeBody = (body) => {
  const {
    EmployeeID, EmpFirstName, EmpLastName, EmpGender,
    EmpDateOfBirth, EmpEmail, EmpTelephone, EmpAddress,
    EmploymentDate, DepartmentID, PositionID, Status, LeaveStartDate,
  } = body;

  if (
    !EmployeeID || !EmpFirstName || !EmpLastName || !EmpGender ||
    !EmpDateOfBirth || !EmpEmail || !EmpTelephone || !EmpAddress ||
    !EmploymentDate || !DepartmentID || !PositionID || !Status
  ) {
    return 'All required fields must be provided.';
  }

  if (!VALID_STATUSES.includes(Status)) {
    return `Status must be one of: ${VALID_STATUSES.join(', ')}.`;
  }

  if (Status === 'on leave' && (!LeaveStartDate || LeaveStartDate.trim() === '')) {
    return 'LeaveStartDate is required when status is on leave.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(EmpEmail)) {
    return 'Invalid email format.';
  }

  const phoneRegex = /^\d{10,15}$/;
  if (!phoneRegex.test(EmpTelephone.trim())) {
    return 'Telephone must be 10–15 digits.';
  }

  return null;
};

// GET /api/employees
const getAll = async (req, res) => {
  try {
    const employees = await getAllEmployees();
    return res.status(200).json(employees);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// GET /api/employees/search?q=
const search = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim() === '') {
      const employees = await getAllEmployees();
      return res.status(200).json(employees);
    }
    const employees = await searchEmployees(q.trim());
    return res.status(200).json(employees);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// GET /api/employees/:id
const getOne = async (req, res) => {
  try {
    const employee = await getEmployeeById(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found.' });
    return res.status(200).json(employee);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// POST /api/employees
const create = async (req, res) => {
  try {
    const validationError = validateEmployeeBody(req.body);
    if (validationError) return res.status(400).json({ message: validationError });

    const data = {
      ...req.body,
      LeaveStartDate: req.body.Status === 'on leave' ? req.body.LeaveStartDate : null,
    };

    await createEmployee(data);
    return res.status(201).json({ message: 'Employee created successfully.' });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Employee ID or email already exists.' });
    }
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ message: 'Invalid DepartmentID or PositionID.' });
    }
    return res.status(500).json({ message: 'Server error.' });
  }
};

// PUT /api/employees/:id
const update = async (req, res) => {
  try {
    const { id } = req.params;

    // Inject EmployeeID into body for validation reuse
    const bodyForValidation = { ...req.body, EmployeeID: id };
    const validationError = validateEmployeeBody(bodyForValidation);
    if (validationError) return res.status(400).json({ message: validationError });

    const existing = await getEmployeeById(id);
    if (!existing) return res.status(404).json({ message: 'Employee not found.' });

    const data = {
      ...req.body,
      LeaveStartDate: req.body.Status === 'on leave' ? req.body.LeaveStartDate : null,
    };

    await updateEmployee(id, data);
    return res.status(200).json({ message: 'Employee updated successfully.' });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Email already in use by another employee.' });
    }
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ message: 'Invalid DepartmentID or PositionID.' });
    }
    return res.status(500).json({ message: 'Server error.' });
  }
};

// DELETE /api/employees/:id  — transaction: delete linked user first, then employee
const remove = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { id } = req.params;

    const existing = await getEmployeeById(id);
    if (!existing) {
      conn.release();
      return res.status(404).json({ message: 'Employee not found.' });
    }

    await conn.beginTransaction();
    await deleteEmployeeWithConn(conn, id);
    await conn.commit();

    return res.status(200).json({ message: 'Employee deleted successfully.' });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  } finally {
    conn.release();
  }
};

module.exports = { getAll, search, getOne, create, update, remove };
