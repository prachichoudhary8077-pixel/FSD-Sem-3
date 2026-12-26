
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());


// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/student_db')
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.log(err.message));


    // Student Schema
const studentSchema = new mongoose.Schema({
    name: String,
    age: Number,
    course: String
});

// Student Model
const Student = mongoose.model('Student', studentSchema, 'students');

// 1. POST - Add a new student
app.post('/students', async (req, res) => {
    try {
        const student = await Student.create(req.body);
        res.status(201).json(student);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 2. GET - Retrieve all students
app.get('/students', async (req, res) => {
    try {
        const students = await Student.find();
        res.json(students);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 3. PUT - Update student by ID
app.put('/students/:id', async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.json(student);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 4. DELETE - Delete student by ID
app.delete('/students/:id', async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.json({
            message: 'Student deleted successfully',
            student
        });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Start server after database connection
async function startServer() {
    try {
        await mongoose.connection.asPromise();

        app.listen(5000, () => {
            console.log('Server running on http://localhost:5000');
        });
    } catch (err) {
        console.log('Database connection failed:', err.message);
    }
}

startServer();
