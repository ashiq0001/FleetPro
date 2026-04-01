const {openDb} = require('./config/db')
const app = require('./app')

const startServer = async () => {
  app.listen(5000,() => {
    console.log("Server is Running on port 5000 ...")

  })
  await openDb ();
}

startServer()