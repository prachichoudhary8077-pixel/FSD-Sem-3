const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');

dotenv.config();
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/students', studentRoutes);


app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Student Record Manager API is running' });
});


app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
