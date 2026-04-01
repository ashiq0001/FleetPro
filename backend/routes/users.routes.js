const express = require('express');
const router = express.Router();

const usersController = require('../controllers/users.controller');

router.get('/all-users', usersController.getAllUsers);

module.exports = router;