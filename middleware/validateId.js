const validateId = (req, res, next) => {
    if (!/^[a-fA-F0-9]{24}$/.test(req.params.id)) {
        return res.status(400).json({ message: 'Invalid MongoDB ID' });
    }
    next();
};

module.exports = validateId;
