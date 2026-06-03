const {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  countEmployeesInDepartment,
} = require('../models/Department');

// GET /api/departments
const getAll = async (req, res) => {
  try {
    const departments = await getAllDepartments();
    return res.status(200).json(departments);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// GET /api/departments/:id
const getOne = async (req, res) => {
  try {
    const dept = await getDepartmentById(req.params.id);
    if (!dept) return res.status(404).json({ message: 'Department not found.' });
    return res.status(200).json(dept);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// POST /api/departments
const create = async (req, res) => {
  try {
    const { DepartmentID, DepartmentName } = req.body;

    if (!DepartmentID || !DepartmentName) {
      return res.status(400).json({ message: 'DepartmentID and DepartmentName are required.' });
    }

    const existing = await getDepartmentById(DepartmentID);
    if (existing) {
      return res.status(400).json({ message: `Department ID "${DepartmentID}" already exists.` });
    }

    await createDepartment(DepartmentID.trim(), DepartmentName.trim());
    return res.status(201).json({ message: 'Department created successfully.' });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Department name already exists.' });
    }
    return res.status(500).json({ message: 'Server error.' });
  }
};

// PUT /api/departments/:id
const update = async (req, res) => {
  try {
    const { DepartmentName } = req.body;
    const { id } = req.params;

    if (!DepartmentName) {
      return res.status(400).json({ message: 'DepartmentName is required.' });
    }

    const existing = await getDepartmentById(id);
    if (!existing) return res.status(404).json({ message: 'Department not found.' });

    await updateDepartment(id, DepartmentName.trim());
    return res.status(200).json({ message: 'Department updated successfully.' });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Department name already exists.' });
    }
    return res.status(500).json({ message: 'Server error.' });
  }
};

// DELETE /api/departments/:id
const remove = async (req, res) => {
  try {
    const { id } = req.params;

    const existing = await getDepartmentById(id);
    if (!existing) return res.status(404).json({ message: 'Department not found.' });

    const count = await countEmployeesInDepartment(id);
    if (count > 0) {
      return res.status(400).json({ message: 'Cannot delete department with assigned employees.' });
    }

    await deleteDepartment(id);
    return res.status(200).json({ message: 'Department deleted successfully.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getAll, getOne, create, update, remove };
