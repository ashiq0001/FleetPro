const {getDb} = require('../config/db');
const { get } = require('../routes/trips.routes');

exports.newTripRequest = async(req,res) => {
    
    const db = await getDb(); 
    
    const {userId,source,destination,date,time,weightage,description} = req.body
    
    console.log(req.body)

    const insertRequest = `
    INSERT INTO trips (user_id,source,destination,travel_date,travel_time,weight,description)
    VALUES(?,?,?,?,?,?,?)`
    
    try{
        const addRequest = await db.run(insertRequest,[userId,source,destination,date,time,weightage,description])  
        res.status(201).send({msg:"Trip Request Created Successfully ..."})
    }
    catch{
        res.status(500).send({err_msg: "Something Went Wrong ! Please Try Again !"})
    }

}

exports.getMyTrips = async (req,res) => {
    const db = await getDb()
    const {userId} = req.query
    
    const getTrips = `
    SELECT * FROM trips 
    WHERE user_id = ? `
    
    try{
        const data = await db.all(getTrips,[userId])

        const caseConvertedResponse = data.map(each => ({
            id:each.id,
            userId:each.user_id,
            source:each.source,
            destination:each.destination,
            date:each.travel_date,
            time:each.travel_time,
            weight:each.weight,
            description:each.description,
            status:each.status,
            proposedAmount:each.proposed_amount
        }))
        console.log(caseConvertedResponse)
        res.status(201).send(caseConvertedResponse) 
    }
    catch(e){
        res.status(400).send({err_msg:"cannot get Trips"})
    }
}

exports.getAllTrips = async (req,res) => {
    const db = await getDb()
    const getTrips = `
    SELECT * FROM trips
    JOIN users ON trips.user_id = users.id
    `
    try{
        const data = await db.all(getTrips)
        const caseConvertedResponse = data.map(each => ({
            id:each.id,
            userId:each.user_id,
            userName:each.name,
            source:each.source,
            destination:each.destination,
            date:each.travel_date,
            time:each.travel_time,
            weight:each.weight,
            description:each.description,
            status:each.status,
            proposedAmount:each.proposed_amount,
            userCounterAmount:each.user_counter_amount,
            finalAmount:each.final_amount,
            expenses:each.expenses ? JSON.parse(each.expenses) : null,
            profit:each.profit
        }))
        res.status(200).send(caseConvertedResponse)
    }
    catch(e){
        res.status(400).send({err_msg:"cannot get Trips"})
    }
}

exports.getTripByUser = async (req,res) => {
    const db = await getDb()
    const {userName} = req.query
   
    const getTrips = `
      SELECT trips.*, users.name AS userName
        FROM trips
        JOIN users ON trips.user_id = users.id
        WHERE users.name LIKE ?
    `;

    try {
      const data = await db.all(getTrips, [`%${userName}%`]);
      res.status(200).send(data);
    } 
    catch (e) {
            res.status(400).send({ err_msg: "Cannot get trips" });
        }
};

exports.proposePrice = async (req, res) => {
    const db = await getDb();
    const { tripId, proposedAmount } = req.body;

    console.log("TripId:", tripId, "Type:", typeof tripId);

    if (tripId == null || proposedAmount == null) {
        return res.status(400).send({ err_msg: "Trip ID and proposed amount are required" });
    }

    const updateQuery = `
        UPDATE trips 
        SET proposed_amount = ?, status = 'PRICE_PROPOSED'
        WHERE id = ?
    `;

    try {
        const result = await db.run(updateQuery, [
            Number(proposedAmount),
            Number(tripId)
        ]);

        console.log("DB changes:", result.changes);

        if (result.changes > 0) {
            res.status(200).send({ msg: "Price proposed successfully" });
        } else {
            res.status(404).send({ err_msg: "Trip not found" });
        }
    } catch (error) {
        console.error("Error proposing price:", error);
        res.status(500).send({ err_msg: "Something went wrong! Please try again!" });
    }
};

exports.counterPrice = async (req,res) => {
    const db = await getDb()
    const{userCounterAmount,tripId} = req.body 

    const counterQuery = `
    UPDATE trips
    SET
    user_counter_amount = ?, 
    status = 'NEGOTIATION'
    WHERE id = ? `

    try {
        const result = await db.run(counterQuery, [userCounterAmount, tripId]);
        if (result.changes > 0) {
            res.status(200).send({ msg: "Price proposed successfully" });
        } else {
            res.status(404).send({ err_msg: "Trip not found" });
        }
    } catch (error) {
        console.error("Error proposing price:", error);
        res.status(500).send({ err_msg: "Something went wrong! Please try again!" });
    }
}

exports.acceptTrip = async(req,res) => {
    const db = await getDb()
    const {tripId} = req.body 

    // First, get the current proposed and counter amounts
    const getAmountsQuery = `SELECT proposed_amount, user_counter_amount FROM trips WHERE id = ?`
    
    try {
        const tripData = await db.get(getAmountsQuery, [tripId])
        
        if (!tripData) {
            return res.status(404).send({ err_msg: 'Trip not found' })
        }

        // Set final amount: use counter amount if exists, otherwise proposed amount
        const finalAmount = tripData.user_counter_amount || tripData.proposed_amount

        if (!finalAmount) {
            return res.status(400).send({ err_msg: 'No price has been proposed for this trip' })
        }

        const acceptQuery = `
        UPDATE trips
        SET 
        status = 'CONFIRMED',
        final_amount = ?
        WHERE id = ? `

        const result = await db.run(acceptQuery, [finalAmount, tripId])
        if(result.changes > 0 ){
            res.status(200).send({ msg: 'Trip Accepted and final amount set' })
        } else {
            res.status(404).send({ err_msg: 'Trip not found' })
        }
    }
    catch(e){
        console.error('Error accepting trip:', e)
        res.status(500).send({err_msg:'Cannot Accept Trip'})
    }
}

exports.rejectTrip = async(req,res) => {
     const db = await getDb()
    const {tripId} = req.body 

    const rejectQuery = `
    UPDATE trips
    SET 
    status = 'CANCELLED'
    WHERE id = ? `

    try{
        const result = await db.run(rejectQuery,[tripId])
        if(result.changes > 0 ){
            res.status(200).send('Trip Rejected')
        }
    }
    catch(e){
        res.status(400).send({err_msg:'Cannot Reject Trip'})
    }
}

exports.assignTrip = async (req,res) => {
    const db = await getDb()
    const { vehicleId, driverId, tripId } = req.body

    console.log("Incoming:", req.body) // DEBUG

    if (!vehicleId || !driverId || !tripId) {
        return res.status(400).send({ err_msg: 'Vehicle ID, Driver ID, and Trip ID are required' });
    }

    const assignQuery = `
    UPDATE trips
    SET 
        driver_id = ?,
        vehicle_id = ?,
        status = 'ASSIGNED'
    WHERE id = ? AND status != 'ASSIGNED'
    `

    try {
        const result = await db.run(assignQuery, [driverId, vehicleId, tripId])

        console.log("DB Result:", result) // DEBUG

        if (result.changes > 0) {
            res.status(200).send({ msg: 'Vehicle Assigned Successfully' })
        } else {
            res.status(404).send({ err_msg: 'Trip not found or already assigned' })
        }
    } catch (error) {
        console.error('Error assigning trip:', error);
        res.status(500).send({ err_msg: 'Something went wrong! Please try again!' })
    }
}

exports.getTripDetails = async (req, res) => {
    const db = await getDb()
    const { tripId } = req.params

    const query = `
    SELECT 
        v.vehicle_number,
        d.name AS driver_name,
        d.phone,
        d.license_number
    FROM trips t
    LEFT JOIN drivers d ON t.driver_id = d.id
    LEFT JOIN vehicles v ON t.vehicle_id = v.id
    WHERE t.id = ?
    `

    try {
        const data = await db.get(query, [tripId])

        if (data) {
            res.status(200).send(data)
        } else {
            res.status(404).send({ err_msg: "Trip not found" })
        }
    } catch (err) {
        res.status(500).send({ err_msg: "Server error" })
    }
}

exports.markComplete = async (req, res) => {
    const db = await getDb();
    const { tripId, expenses, profit } = req.body;

    if (!tripId || !expenses || profit === undefined) {
        return res.status(400).send({ err_msg: "Trip ID, expenses, and profit are required" });
    }

    const totalExpenses = Object.values(expenses).reduce((sum, val) => sum + Number(val || 0), 0);

    const updateQuery = `
        UPDATE trips
        SET expenses = ?, profit = ?, status = 'COMPLETED'
        WHERE id = ?
    `;

    try {
        const result = await db.run(updateQuery, [JSON.stringify(expenses), profit, tripId]);
        if (result.changes > 0) {
            res.status(200).send({ msg: "Trip marked as complete successfully" });
        } else {
            res.status(404).send({ err_msg: "Trip not found" });
        }
    } catch (error) {
        console.error("Error marking complete:", error);
        res.status(500).send({ err_msg: "Something went wrong! Please try again!" });
    }
}

exports.getDashboardStats = async (req, res) => {
    const db = await getDb();

    try {
        // Monthly trips count (current month)
        const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM format
        const monthlyTripsQuery = `
            SELECT COUNT(*) as count
            FROM trips
            WHERE strftime('%Y-%m', travel_date) = ?
        `;
        const monthlyTrips = await db.get(monthlyTripsQuery, [currentMonth]);

        const revenueQuery = `
            SELECT SUM(final_amount) as total
            FROM trips
            WHERE status = 'COMPLETED' AND final_amount IS NOT NULL
        `;
        const revenue = await db.get(revenueQuery);

        // Pending trips count
        const pendingTripsQuery = `
            SELECT COUNT(*) as count
            FROM trips
            WHERE status IN ('PENDING', 'PRICE_PROPOSED', 'NEGOTIATION', 'CONFIRMED', 'ASSIGNED')
        `;
        const pendingTrips = await db.get(pendingTripsQuery);

        res.status(200).send({
            monthlyTrips: monthlyTrips.count || 0,
            revenue: revenue.total || 0,
            pendingTrips: pendingTrips.count || 0
        });
    } catch (error) {
        console.error("Error fetching dashboard stats:", error);
        res.status(500).send({ err_msg: "Something went wrong! Please try again!" });
    }
}

exports.getMonthlyProfit = async (req, res) => {
    const db = await getDb();

    try {
        const monthlyProfitQuery = `
            SELECT
                strftime('%Y-%m', travel_date) as month,
                SUM(profit) as profit
            FROM trips
            WHERE status = 'COMPLETED' AND profit IS NOT NULL
            GROUP BY strftime('%Y-%m', travel_date)
            ORDER BY month DESC
            LIMIT 12
        `;
        const monthlyData = await db.all(monthlyProfitQuery);

        res.status(200).send(monthlyData);
    } catch (error) {
        console.error("Error fetching monthly profit:", error);
        res.status(500).send({ err_msg: "Something went wrong! Please try again!" });
    }
}

exports.getYearlyProfit = async (req, res) => {
    const db = await getDb();

    try {
        const yearlyProfitQuery = `
            SELECT
                strftime('%Y', travel_date) as year,
                SUM(profit) as profit
            FROM trips
            WHERE status = 'COMPLETED' AND profit IS NOT NULL
            GROUP BY strftime('%Y', travel_date)
            ORDER BY year DESC
            LIMIT 5
        `;
        const yearlyData = await db.all(yearlyProfitQuery);

        res.status(200).send(yearlyData);
    } catch (error) {
        console.error("Error fetching yearly profit:", error);
        res.status(500).send({ err_msg: "Something went wrong! Please try again!" });
    }
}