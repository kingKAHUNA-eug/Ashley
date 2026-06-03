const {
  getAllPositions,
  getPositionById,
  createPosition,
  updatePosition,
  deletePosition,
  countEmployeesInPosition,
} = require('../models/Position');

// GET /api/positions
const getAll = async (req, res) => {
  try {
    const positions = await getAllPositions();
    return res.status(200).json(positions);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// GET /api/positions/:id
const getOne = async (req, res) => {
  try {
    const pos = await getPositionById(req.params.id);
    if (!pos) return res.status(404).json({ message: 'Position not found.' });
    return res.status(200).json(pos);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// POST /api/positions
const create = async (req, res) => {
  try {
    const { PositionID, PositionName, RequiredQualification } = req.body;

    if (!PositionID || !PositionName || !RequiredQualification) {
      return res.status(400).json({
        message: 'PositionID, PositionName, and RequiredQualification are required.',
      });
    }

    const existing = await getPositionById(PositionID);
    if (existing) {
      return res.status(400).json({ message: `Position ID "${PositionID}" already exists.` });
    }

    await createPosition(PositionID.trim(), PositionName.trim(), RequiredQualification.trim());
    return res.status(201).json({ message: 'Position created successfully.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// PUT /api/positions/:id
const update = async (req, res) => {
  try {
    const { PositionName, RequiredQualification } = req.body;
    const { id } = req.params;

    if (!PositionName || !RequiredQualification) {
      return res.status(400).json({ message: 'PositionName and RequiredQualification are required.' });
    }

    const existing = await getPositionById(id);
    if (!existing) return res.status(404).json({ message: 'Position not found.' });

    await updatePosition(id, PositionName.trim(), RequiredQualification.trim());
    return res.status(200).json({ message: 'Position updated successfully.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// DELETE /api/positions/:id
const remove = async (req, res) => {
  try {
    const { id } = req.params;

    const existing = await getPositionById(id);
    if (!existing) return res.status(404).json({ message: 'Position not found.' });

    const count = await countEmployeesInPosition(id);
    if (count > 0) {
      return res.status(400).json({ message: 'Cannot delete position with assigned employees.' });
    }

    await deletePosition(id);
    return res.status(200).json({ message: 'Position deleted successfully.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getAll, getOne, create, update, remove };
