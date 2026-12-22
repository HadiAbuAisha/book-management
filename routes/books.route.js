const router = require('express').Router();
const bookController = require('../controllers/books.controller');
const validateId = require('../middleware/validateId');
const validateBody = require('../middleware/validateBody');

router.route('/')
    .get(bookController.getAllBooks)
    .post(validateBody, bookController.addBook);

router.route('/:id')
    .get(validateId, bookController.getBook)
    .patch(validateId, validateBody, bookController.updateBook)
    .delete(validateId, bookController.deleteBook);

module.exports = router;
