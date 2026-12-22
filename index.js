require('dotenv').config();

const mongoose = require('mongoose');
const app = require('./app');

const startServer = async () => {
    try {
        if (!process.env.MONGO_URL) {
            throw new Error('Set MONGO_URL in your .env file');
        }
        await mongoose.connect(process.env.MONGO_URL);
        console.log('Connected to MongoDB');
        const port = process.env.PORT || 5000;
        app.listen(port, () => {
            console.log('Server is running on http://localhost:' + port);
        });
    } catch (err) {
        console.error('Unable to start server:', err.message);
        process.exitCode = 1;
    }
};

startServer();
