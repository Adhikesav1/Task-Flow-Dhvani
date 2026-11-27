const express = require('express');
const cors = require('cors');

const app = express();

app.use(
     cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }));
app.use(express.json());


app.get('/api/test1', (req, res) => {
  res.status(200).json({ success: true, message: 'TaskFlow is working properly' });
});


module.exports = app;