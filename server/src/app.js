const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const taskRoutes = require('./routes/taskRoutes');
const userRoutes = require('./routes/userRoutes');

//imports for routes and error handling global
const authRoutes = require('./routes/authRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

//middlware to handle CORS and responds to request from client url in the .en v file
app.use(
     cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }));
app.use(express.json());
//cookie parser so that middleware can parse them into req.cookies 
app.use(cookieParser());


app.get('/api/test1', (req, res) => {
  res.status(200).json({ success: true, message: 'TaskFlow is working properly' });
});

app.use('/api/auth',authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/users', userRoutes);

//Must be placed in the end, so the all routes are under this global setting.
app.use(errorHandler);

module.exports = app;