const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3050;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected!'))
    .catch(err => console.error('MongoDB connection error:', err));

const userSchema = new mongoose.Schema({
    userId:    { type: String, required: true, unique: true },
    firstName: { type: String, required: true },
    lastName:  { type: String, required: true },
    email:     { type: String, required: true, unique: true },
    age:       { type: Number, required: true },
    password:  { type: String },
    role:      { type: String }
});

const User = mongoose.model('User', userSchema);

const defaultUsers = [
    { userId: 'user_001', firstName: 'Alice',   lastName: 'Anderson', email: 'alice@example.com',   age: 28 },
    { userId: 'user_002', firstName: 'Bob',     lastName: 'Brown',    email: 'bob@example.com',     age: 34 },
    { userId: 'user_003', firstName: 'Carol',   lastName: 'Clark',    email: 'carol@example.com',   age: 22 },
    { userId: 'user_004', firstName: 'David',   lastName: 'Davis',    email: 'david@example.com',   age: 45 },
    { userId: 'user_005', firstName: 'Eva',     lastName: 'Evans',    email: 'eva@example.com',     age: 31 },
    { userId: 'user_006', firstName: 'Frank',   lastName: 'Foster',   email: 'frank@example.com',   age: 27 },
    { userId: 'user_007', firstName: 'Grace',   lastName: 'Green',    email: 'grace@example.com',   age: 38 },
    { userId: 'user_008', firstName: 'Henry',   lastName: 'Harris',   email: 'henry@example.com',   age: 52 },
    { userId: 'user_009', firstName: 'Iris',    lastName: 'Ingram',   email: 'iris@example.com',    age: 24 },
    { userId: 'user_010', firstName: 'Jack',    lastName: 'Johnson',  email: 'jack@example.com',    age: 41 }
];

async function seedUsers() {
    const count = await User.countDocuments();
    if (count === 0) {
        await User.insertMany(defaultUsers);
        console.log('Seeded 10 default users');
    }
}

mongoose.connection.once('open', seedUsers);

// GET all users with optional sort
// Query params: sortBy (userId|firstName|lastName|email|age), order (asc|desc)
app.get('/users', async (req, res) => {
    const { sortBy, order } = req.query;
    const validFields = ['userId', 'firstName', 'lastName', 'email', 'age'];
    const sortField = validFields.includes(sortBy) ? sortBy : 'firstName';
    const sortOrder = order === 'desc' ? -1 : 1;
    try {
        const users = await User.find().sort({ [sortField]: sortOrder });
        res.status(200).json(users);
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve users' });
    }
});

// GET search users by first name and/or last name
// Query params: firstName, lastName
app.get('/users/search', async (req, res) => {
    const { firstName, lastName } = req.query;
    if (!firstName && !lastName) return res.status(400).json({ error: 'Provide firstName or lastName to search' });
    const query = {};
    if (firstName) query.firstName = { $regex: firstName, $options: 'i' };
    if (lastName)  query.lastName  = { $regex: lastName,  $options: 'i' };
    try {
        const users = await User.find(query);
        res.status(200).json(users);
    } catch (err) {
        res.status(500).json({ error: 'Failed to search users' });
    }
});

// POST add a new user
app.post('/users', async (req, res) => {
    const { userId, firstName, lastName, email, age, password, role } = req.body;
    try {
        const user = await User.create({ userId, firstName, lastName, email, age, password, role });
        res.status(201).json(user);
    } catch (err) {
        if (err.code === 11000) {
            const field = Object.keys(err.keyValue)[0];
            return res.status(400).json({ error: `Duplicate value: ${field} already exists.` });
        }
        res.status(500).json({ error: 'Failed to add user' });
    }
});

// PUT update an existing user (by MongoDB _id)
app.put('/users/:id', async (req, res) => {
    const { userId, firstName, lastName, email, age, password, role } = req.body;
    try {
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { userId, firstName, lastName, email, age, password, role },
            { new: true, runValidators: true }
        );
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.status(200).json(user);
    } catch (err) {
        if (err.code === 11000) {
            const field = Object.keys(err.keyValue)[0];
            return res.status(400).json({ error: `Duplicate value: ${field} already exists.` });
        }
        res.status(500).json({ error: 'Failed to update user' });
    }
});

// DELETE a user (by MongoDB _id)
app.delete('/users/:id', async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.status(200).json({ message: 'User deleted' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete user' });
    }
});

app.listen(port, () => console.log(`Server listening on http://localhost:${port}`));
