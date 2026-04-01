const{getDb} = require('../config/db')

exports.getVehicles = async(req,res) => {
    const db = await getDb();
    const getVehiclesQuery = `
            SELECT 
                v.id AS vehicleId, 
                v.vehicle_number AS vehicleNumber, 
                v.capacity,
                v.status, 
                d.id AS driverId, 
                d.name AS driverName 
            FROM vehicles v
            LEFT JOIN drivers d ON v.driver_id = d.id`

    try{
        const vehicles = await db.all(getVehiclesQuery)
        res.status(200).send(vehicles)
    }
    catch(err){
        console.log(err)
        res.status(500).send({err_msg:"Something Went Wrong ! Please Try Again !"})
    }
}

exports.addVehicle = async(req,res) => {
    const db = await getDb();
    const {vehicleNumber,capacity,driverId} = req.body
    
    const addVehicleQuery = `
    INSERT INTO vehicles (vehicle_number,capacity,driver_id) VALUES (?,?,?)
    `

    try{
        await db.run(addVehicleQuery,[vehicleNumber,capacity,driverId])
        res.status(201).send({msg:"Vehicle Added Successfully !"})
    }
    catch(err){
        console.log(err)
        res.status(500).send({err_msg:"Something Went Wrong ! Please Try Again !"})
    }
}

exports.updateVehicle = async(req,res) => {
    const db = await getDb();
    const {id} = req.params;
    const {vehicleNumber,capacity,driverId,status} = req.body
    
    const updateVehicleQuery = `
    UPDATE vehicles SET vehicle_number=?, capacity=?, driver_id=?, status=? WHERE id=?
    `

    try{
        const result = await db.run(updateVehicleQuery,[vehicleNumber,capacity,driverId,status,id])
        if(result.changes > 0){
            res.status(200).send({msg:"Vehicle Updated Successfully !"})
        } else {
            res.status(404).send({err_msg:"Vehicle not found"})
        }
    }
    catch(err){
        console.log(err)
        res.status(500).send({err_msg:"Something Went Wrong ! Please Try Again !"})
    }
}

exports.deleteVehicle = async(req,res) => {
    const db = await getDb();
    const {id} = req.params;
    
    const deleteVehicleQuery = `DELETE FROM vehicles WHERE id=?`

    try{
        const result = await db.run(deleteVehicleQuery,[id])
        if(result.changes > 0){
            res.status(200).send({msg:"Vehicle Deleted Successfully !"})
        } else {
            res.status(404).send({err_msg:"Vehicle not found"})
        }
    }
    catch(err){
        console.log(err)
        res.status(500).send({err_msg:"Something Went Wrong ! Please Try Again !"})
    }
}