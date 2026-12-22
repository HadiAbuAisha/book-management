const express = require('express');
const bookRoutes = require('./routes/books.route');
const logger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(logger);
app.use(express.json());
app.use('/api/books', bookRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
