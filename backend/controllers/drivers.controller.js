const{getDb} = require('../config/db')

exports.getDrivers = async(req,res) => {
    const db = await getDb();
    
    const getDriversQuery = `
    SELECT
      d.id AS driverId,
      d.name AS driverName,
      d.license_number AS licenseNumber,
      d.status,
      d.phone AS contact,
      v.id AS vehicleId
    FROM drivers d
    LEFT JOIN vehicles v ON d.vehicle_id = v.id`

    try{
        const drivers = await db.all(getDriversQuery)
        res.status(200).send(drivers)
    }
    catch(err){
        console.log(err)
        res.status(500).send({err_msg:"Something Went Wrong ! Please Try Again !"})
    }
}

exports.addDriver = async(req,res) => {
    const db = await getDb();
    const {name,licenseNumber,phone,vehicleId} = req.body
    const addDriverQuery = `INSERT INTO drivers (name, license_number, phone, vehicle_id) VALUES (?, ?, ?, ?)`

    try{
        await db.run(addDriverQuery, [name, licenseNumber, phone, vehicleId])
        res.status(201).send({msg:"Driver Added Successfully !"})
    }
    catch(err){
        console.log(err)
        res.status(500).send({err_msg:"Something Went Wrong ! Please Try Again !"})
    }
}

exports.updateDriver = async(req,res) => {
    const db = await getDb();
    const {id} = req.params;
    const {name,licenseNumber,phone,vehicleId,status} = req.body
    
    const updateDriverQuery = `
    UPDATE drivers SET name=?, license_number=?, phone=?, vehicle_id=?, status=? WHERE id=?
    `

    try{
        const result = await db.run(updateDriverQuery,[name,licenseNumber,phone,vehicleId,status,id])
        if(result.changes > 0){
            res.status(200).send({msg:"Driver Updated Successfully !"})
        } else {
            res.status(404).send({err_msg:"Driver not found"})
        }
    }
    catch(err){
        console.log(err)
        res.status(500).send({err_msg:"Something Went Wrong ! Please Try Again !"})
    }
}

exports.deleteDriver = async(req,res) => {
    const db = await getDb();
    const {id} = req.params;
    
    const deleteDriverQuery = `DELETE FROM drivers WHERE id=?`

    try{
        const result = await db.run(deleteDriverQuery,[id])
        if(result.changes > 0){
            res.status(200).send({msg:"Driver Deleted Successfully !"})
        } else {
            res.status(404).send({err_msg:"Driver not found"})
        }
    }
    catch(err){
        console.log(err)
        res.status(500).send({err_msg:"Something Went Wrong ! Please Try Again !"})
    }
}