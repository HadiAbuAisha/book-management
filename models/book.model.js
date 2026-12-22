const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
    title: {
        type: String,
        trim: true,
        required: [true, 'Title is required'],
        minlength: [3, 'Title must be at least 3 characters'],
        maxlength: [100, 'Title must not exceed 100 characters']
    },
    author: {
        type: String,
        trim: true,
        required: [true, 'Author is required']
    },
    price: {
        type: Number,
        required: [true, 'Price is required'],
        validate: {
            validator: value => Number.isFinite(value) && value > 0,
            message: 'Price must be greater than 0'
        }
    },
    isAvailable: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Book', bookSchema);
