// reads all the .env file variables and makes them available in process.env
require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const seedAdmin = require('./config/seedAdmin');


// This is the main entry point of app, it connects to the database and starts the server

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {

await connectDB();
// to create admin user in DB 
await seedAdmin();

app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    }); } 
  catch (err) {
    console.error('Database connection failed:', err.message);
    // kills the running server and exists with error code 1(PROCESS EXITED WITH AN ERROR)
    process.exit(1);
  }};

startServer();