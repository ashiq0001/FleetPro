const express = require('express')
const router = express.Router()

const tripsController = require('../controllers/trips.controller')


router.post('/new-request',tripsController.newTripRequest)

router.get('/my-requests',tripsController.getMyTrips)

router.get('/all-requests',tripsController.getAllTrips)

router.get(`/trips-by-user/`,tripsController.getTripByUser)

router.put('/propose-price',tripsController.proposePrice)

router.put('/counter-price' ,tripsController.counterPrice)

router.put('/accept' , tripsController.acceptTrip)

router.put('/reject' , tripsController.rejectTrip)

router.put('/assign',tripsController.assignTrip)

router.get('/trip-details/:tripId', tripsController.getTripDetails)

router.put('/mark-complete', tripsController.markComplete)

router.get('/dashboard-stats', tripsController.getDashboardStats)

router.get('/monthly-profit', tripsController.getMonthlyProfit)

router.get('/yearly-profit', tripsController.getYearlyProfit)

module.exports = router