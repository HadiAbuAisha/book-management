const Book = require('../models/book.model');

const getAllBooks = async (req, res, next) => {
    try {
        const books = await Book.find();
        return res.status(200).json(books);
    } catch (err) {
        next(err);
    }
};

const getBook = async (req, res, next) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }
        return res.status(200).json(book);
    } catch (err) {
        next(err);
    }
};

const addBook = async (req, res, next) => {
    try {
        const book = new Book(req.body);
        await book.save();
        return res.status(201).json(book);
    } catch (err) {
        next(err);
    }
};

const updateBook = async (req, res, next) => {
    try {
        // Accept only the fields defined in the task.
        const updates = {};
        for (const field of ['title', 'author', 'price', 'isAvailable']) {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                updates[field] = req.body[field];
            }
        }
        if (!Object.keys(updates).length) {
            return res.status(400).json({ message: 'Provide at least one book field' });
        }
        const book = await Book.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            { new: true, runValidators: true }
        );
        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }
        return res.status(200).json(book);
    } catch (err) {
        next(err);
    }
};

const deleteBook = async (req, res, next) => {
    try {
        const book = await Book.findByIdAndDelete(req.params.id);
        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }
        return res.status(200).json({ message: 'Book deleted successfully' });
    } catch (err) {
        next(err);
    }
};

module.exports = { getAllBooks, getBook, addBook, updateBook, deleteBook };
