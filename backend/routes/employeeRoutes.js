const express = require('express');
const router  = express.Router();
const { getAll, search, getOne, create, update, remove } = require('../controllers/employeeController');

// NOTE: /search must be registered BEFORE /:id to avoid "search" being
// matched as a dynamic segment.
router.get('/',        getAll);
router.get('/search',  search);
router.get('/:id',     getOne);
router.post('/',       create);
router.put('/:id',     update);
router.delete('/:id',  remove);

module.exports = router;
