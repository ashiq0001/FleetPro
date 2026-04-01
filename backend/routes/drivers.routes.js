const express = require("express")

const router = express.Router()

const driversController = require('../controllers/drivers.controller')

router.get('/drivers', driversController.getDrivers)
router.post('/drivers', driversController.addDriver)
router.put('/drivers/:id', driversController.updateDriver)
router.delete('/drivers/:id', driversController.deleteDriver)

module.exports = router