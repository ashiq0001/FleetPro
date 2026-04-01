const {getDb} = require('../config/db')
const bcrypt = require('bcrypt')



exports.register = async(req,res) => {
    const {name,email,password,role,contact} = req.body 
    
    const hashedPassword = await bcrypt.hash(password,10)
    
    const db = getDb()

    const userCheck = await db.get(`SELECT email FROM users WHERE email = ?`, [email]);
    if (userCheck) {
      return res.status(400).send({ err_msg: "User already exists with this email!" });
    }

    const registerUser = `
    INSERT INTO users (name,email,password,role,contact)
    VALUES(?,?,?,?,?)`
    
    try{
    const addUser = await db.run(registerUser,[name,email,hashedPassword,role,contact])
    res.status(201).send({msg:"User Registered Successfully ..."}) 
    }
    catch(err){
        console.log(err)
        res.status(500).send({err_msg: "Something Went Wrong ! Please Try Again !"})
    }
    

    
}