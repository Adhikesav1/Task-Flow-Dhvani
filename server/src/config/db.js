const mongoose = require('mongoose');


//Create an connection to the mongoDB using Mongoose and MONGO.URL from the . env file we are getting.
const connectDB = async () => {
  const conn = await mongoose.connect(process.env.MONGO_URI);
  console.log(`MongoDB Connected: ${conn.connection.host}`);
};

module.exports = connectDB;