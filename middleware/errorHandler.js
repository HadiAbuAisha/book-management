const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }
    if (err.name === 'CastError' && err.path === '_id') {
        return res.status(400).json({ message: 'Invalid MongoDB ID' });
    }
    if (err.name === 'ValidationError' || err.name === 'CastError') {
        return res.status(400).json({ message: err.message });
    }
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ message: 'Invalid JSON' });
    }
    console.error(err);
    return res.status(500).json({ message: 'Internal server error' });
};

module.exports = errorHandler;
