const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./db');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
// Get all transactions
app.get('/api/transactions', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM transactions ORDER BY date DESC, created_at DESC');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Add transaction
app.post('/api/transactions', async (req, res) => {
    const { type, amount, category, description, date } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO transactions (type, amount, category, description, date) VALUES (?, ?, ?, ?, ?)',
            [type, amount, category, description, date]
        );
        const newTransaction = {
            id: result.insertId,
            type, amount, category, description, date
        };
        res.status(201).json(newTransaction);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Delete transaction
app.delete('/api/transactions/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM transactions WHERE id = ?', [id]);
        res.json({ message: 'Transaction deleted' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server Error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
