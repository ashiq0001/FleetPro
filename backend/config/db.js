const {open} = require('sqlite')
const path = require('path')
const sqlite3 = require('sqlite3')

let db;

const dbPath = path.join(__dirname,'../../database/fleetpro.db')

async function openDb () {
    db = await open({
        filename: dbPath,
        driver:sqlite3.Database
    })
    console.log("Database Connection Successfull ...")
}

const getDb = () => {
    return db;
}

module.exports = {openDb,getDb}

