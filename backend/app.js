const express = require('express')
const cors = require('cors')
const app = express()
const authRoutes = require('./routes/auth.routes');
const tripsRoutes = require('./routes/trips.routes')
const vehiclesRoutes = require('./routes/vehicles.routes')
const driversRoutes = require('./routes/drivers.routes')
const usersRoutes = require('./routes/users.routes')


app.use(express.json())
app.use(cors())
app.use('/api', authRoutes);
app.use('/api',tripsRoutes);
app.use('/api',vehiclesRoutes);
app.use('/api',driversRoutes)
app.use('/api',usersRoutes)

module.exports = app