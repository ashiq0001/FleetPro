const { getDb } = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
  const db = getDb();
  const { email, password} = req.body;

  try {
  
    const user = await db.get(`SELECT * FROM users WHERE email = ?`, [email]);

    if (!user) return res.status(400).send({err_msg:"Invalid Email!"});
   
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).send({err_msg:"Incorrect Password!"});
    


    const payload = {
      id: user.id,
      email: user.email,
      role: user.role
    };

    const token = jwt.sign(payload, "SECRET_KEY", { expiresIn: "1d" });

    res.status(200).send({
      msg: "Login Successful",
      jwtToken: token,
      user:{
        id:user.id,
        name:user.name,
        email:user.email,
        role:user.role
      }
    });

    } 
  
   catch (err) {
    console.log(err);
    res.status(500).send({ err_msg: "Login Failed" });
   }
};
