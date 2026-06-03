const bcrypt = require('bcryptjs');
const {
  getAllUsers,
  getUserById,
  getUserByUsername,
  getUserByEmployeeId,
  createUser,
  updateUser,
  updateUserUsername,
  deleteUser,
} = require('../models/User');
const { getEmployeeById } = require('../models/Employee');

const SALT_ROUNDS = 10;

// GET /api/users
const getAll = async (req, res) => {
  try {
    const users = await getAllUsers();
    return res.status(200).json(users);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// GET /api/users/:id
const getOne = async (req, res) => {
  try {
    const user = await getUserById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    // Never expose the hashed password
    const { Password, ...safe } = user;
    return res.status(200).json(safe);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// POST /api/users
const create = async (req, res) => {
  try {
    const { UserID, Username, Password, EmployeeID } = req.body;

    if (!UserID || !Username || !Password || !EmployeeID) {
      return res.status(400).json({
        message: 'UserID, Username, Password, and EmployeeID are required.',
      });
    }

    // Verify the employee exists
    const employee = await getEmployeeById(EmployeeID);
    if (!employee) {
      return res.status(400).json({ message: 'Employee not found.' });
    }

    // Enforce one user account per employee
    const existingByEmp = await getUserByEmployeeId(EmployeeID);
    if (existingByEmp) {
      return res.status(400).json({ message: 'This employee already has a user account.' });
    }

    // Check username uniqueness
    const existingByUsername = await getUserByUsername(Username);
    if (existingByUsername) {
      return res.status(400).json({ message: 'Username already taken.' });
    }

    // Check UserID uniqueness
    const existingById = await getUserById(UserID);
    if (existingById) {
      return res.status(400).json({ message: `User ID "${UserID}" already exists.` });
    }

    const hashedPassword = await bcrypt.hash(Password, SALT_ROUNDS);
    await createUser(UserID.trim(), Username.trim(), hashedPassword, EmployeeID);

    return res.status(201).json({ message: 'User created successfully.' });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Username or EmployeeID already in use.' });
    }
    return res.status(500).json({ message: 'Server error.' });
  }
};

// PUT /api/users/:id
const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { Username, Password } = req.body;

    if (!Username) {
      return res.status(400).json({ message: 'Username is required.' });
    }

    const existing = await getUserById(id);
    if (!existing) return res.status(404).json({ message: 'User not found.' });

    // Ensure username uniqueness (exclude current user)
    const userWithSameName = await getUserByUsername(Username);
    if (userWithSameName && userWithSameName.UserID !== id) {
      return res.status(400).json({ message: 'Username already taken.' });
    }

    if (Password && Password.trim() !== '') {
      const hashedPassword = await bcrypt.hash(Password, SALT_ROUNDS);
      await updateUser(id, Username.trim(), hashedPassword);
    } else {
      await updateUserUsername(id, Username.trim());
    }

    return res.status(200).json({ message: 'User updated successfully.' });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Username already taken.' });
    }
    return res.status(500).json({ message: 'Server error.' });
  }
};

// DELETE /api/users/:id
const remove = async (req, res) => {
  try {
    const { id } = req.params;

    const existing = await getUserById(id);
    if (!existing) return res.status(404).json({ message: 'User not found.' });

    await deleteUser(id);
    return res.status(200).json({ message: 'User deleted successfully.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getAll, getOne, create, update, remove };
