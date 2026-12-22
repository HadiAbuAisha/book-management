const { test, before, after, mock } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../app');
const Book = require('../models/book.model');

const id = '507f1f77bcf86cd799439011';
let server;
let base;
let record;

before(async () => {
    server = app.listen(0);
    await new Promise(resolve => {
        if (server.listening) resolve();
        else server.once('listening', resolve);
    });
    base = 'http://127.0.0.1:' + server.address().port;
});

after(async () => {
    mock.restoreAll();
    await new Promise(resolve => server.close(resolve));
});

async function request(method, path, body) {
    const response = await fetch(base + path, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body)
    });
    return { status: response.status, body: await response.json() };
}

test('Mongoose schema: validation, defaults, timestamps', () => {
    const valid = new Book({ title: 'JavaScript', author: 'Author', price: 20 });
    assert.equal(valid.validateSync(), undefined);
    assert.equal(valid.isAvailable, true);
    assert.equal(Book.schema.options.timestamps, true);
    for (const attrs of [
        { title: 'ab', author: 'Author', price: 20 },
        { title: 'x'.repeat(101), author: 'Author', price: 20 },
        { title: 'JavaScript', price: 20 },
        { title: 'JavaScript', author: 'Author', price: 0 },
        { title: 'JavaScript', author: 'Author', price: -10 }
    ]) assert.ok(new Book(attrs).validateSync());
});

test('HTTP endpoints and errors (mocked database operations)', async () => {
    mock.method(Book.prototype, 'save', async function () {
        const error = this.validateSync();
        if (error) throw error;
        record = { ...this.toObject(), _id: id };
        return this;
    });
    mock.method(Book, 'find', async () => record ? [record] : []);
    mock.method(Book, 'findById', async () => record || null);
    mock.method(Book, 'findByIdAndUpdate', async (key, update, options) => {
        assert.equal(key, id);
        assert.equal(options.runValidators, true);
        assert.equal(options.new, true);
        if (!record) return null;
        const updated = new Book({ ...record, ...update.$set });
        const error = updated.validateSync();
        if (error) throw error;
        record = updated.toObject();
        return record;
    });
    mock.method(Book, 'findByIdAndDelete', async () => {
        const previous = record;
        record = null;
        return previous;
    });

    const path = '/api/books';
    let result = await request('POST', path, { title: 'Node.js Guide', author: 'Ada', price: 25 });
    assert.equal(result.status, 201);
    assert.equal(result.body.isAvailable, true);
    result = await request('GET', path);
    assert.equal(result.status, 200);
    assert.equal(result.body.length, 1);
    result = await request('GET', path + '/' + id);
    assert.equal(result.status, 200);
    assert.equal(result.body._id, id);
    result = await request('PATCH', path + '/' + id, { price: 35 });
    assert.equal(result.status, 200);
    assert.equal(result.body.price, 35);
    assert.equal((await request('PATCH', path + '/' + id, { price: 0 })).status, 400);
    assert.equal((await request('POST', path, { title: 'ab', author: 'Ada', price: 25 })).status, 400);
    for (const method of ['GET', 'PATCH', 'DELETE']) {
        assert.equal((await request(method, path + '/bad-id', method === 'PATCH' ? { price: 20 } : undefined)).status, 400);
    }
    assert.equal((await request('DELETE', path + '/' + id)).status, 200);
    assert.equal((await request('GET', path + '/' + id)).status, 404);
    assert.equal((await request('DELETE', path + '/' + id)).status, 404);
    assert.equal((await request('PATCH', path + '/' + id, { price: 20 })).status, 404);
    assert.equal((await request('GET', '/missing')).status, 404);
    Book.find.mock.mockImplementation(async () => { throw new Error('Simulated database failure'); });
    result = await request('GET', path);
    assert.equal(result.status, 500);
    assert.equal(result.body.message, 'Internal server error');
});
