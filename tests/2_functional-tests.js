const chai = require('chai');
const chaiHttp = require('chai-http');
const assert = chai.assert;
const server = require('../server');
chai.use(chaiHttp);

suite('Functional Tests', () => {
  const valid = '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.';
  const validSolved = '135762984946381257728459613694517832812936745357824196473298561581673429269145378';

  test('Solve a puzzle with valid puzzle string: POST /api/solve', (done) => {
    chai
      .request(server)
      .post('/api/solve')
      .send({ puzzle: valid })
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.property(res.body, 'solution');
        assert.equal(res.body.solution, validSolved);
        done();
      });
  });

  test('Solve a puzzle with missing puzzle string: POST /api/solve', (done) => {
    chai
      .request(server)
      .post('/api/solve')
      .send({})
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.propertyVal(res.body, 'error', 'Required field missing');
        done();
      });
  });

  test('Solve a puzzle with invalid characters: POST /api/solve', (done) => {
    chai
      .request(server)
      .post('/api/solve')
      .send({ puzzle: valid.replace('1', 'X') })
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.propertyVal(res.body, 'error', 'Invalid characters in puzzle');
        done();
      });
  });

  test('Solve a puzzle with incorrect length: POST /api/solve', (done) => {
    chai
      .request(server)
      .post('/api/solve')
      .send({ puzzle: valid.slice(0, -2) })
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.propertyVal(res.body, 'error', 'Expected puzzle to be 81 characters long');
        done();
      });
  });

  test('Solve a puzzle that cannot be solved: POST /api/solve', (done) => {
    const bad = '999999999999999999999999999999999999999999999999999999999999999999999999999999999';
    chai
      .request(server)
      .post('/api/solve')
      .send({ puzzle: bad })
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.propertyVal(res.body, 'error', 'Puzzle cannot be solved');
        done();
      });
  });

  test('Check a puzzle placement with all fields: POST /api/check', (done) => {
    chai
      .request(server)
      .post('/api/check')
      .send({ puzzle: valid, coordinate: 'A2', value: '3' })
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.propertyVal(res.body, 'valid', true);
        done();
      });
  });

  test('Check a puzzle placement with single placement conflict: POST /api/check', (done) => {
    chai
      .request(server)
      .post('/api/check')
      .send({ puzzle: valid, coordinate: 'A2', value: '1' }) // row conflict
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.propertyVal(res.body, 'valid', false);
        assert.isArray(res.body.conflict);
        assert.include(res.body.conflict, 'row');
        done();
      });
  });

  test('Check a puzzle placement with multiple placement conflicts: POST /api/check', (done) => {
    chai
      .request(server)
      .post('/api/check')
      .send({ puzzle: valid, coordinate: 'A2', value: '6' }) // column & region
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.propertyVal(res.body, 'valid', false);
        assert.includeMembers(res.body.conflict, ['column', 'region']);
        done();
      });
  });

  test('Check a puzzle placement with all placement conflicts: POST /api/check', (done) => {
    chai
      .request(server)
      .post('/api/check')
      .send({ puzzle: valid, coordinate: 'A2', value: '2' }) // row, column, region
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.propertyVal(res.body, 'valid', false);
        assert.includeMembers(res.body.conflict, ['row', 'column', 'region']);
        done();
      });
  });

  test('Check a puzzle placement with missing required fields: POST /api/check', (done) => {
    chai
      .request(server)
      .post('/api/check')
      .send({ puzzle: valid, value: '3' })
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.propertyVal(res.body, 'error', 'Required field(s) missing');
        done();
      });
  });

  test('Check a puzzle placement with invalid characters: POST /api/check', (done) => {
    chai
      .request(server)
      .post('/api/check')
      .send({ puzzle: valid.replace('1', 'X'), coordinate: 'A2', value: '3' })
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.propertyVal(res.body, 'error', 'Invalid characters in puzzle');
        done();
      });
  });

  test('Check a puzzle placement with incorrect length: POST /api/check', (done) => {
    chai
      .request(server)
      .post('/api/check')
      .send({ puzzle: valid.slice(0, -1), coordinate: 'A2', value: '3' })
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.propertyVal(res.body, 'error', 'Expected puzzle to be 81 characters long');
        done();
      });
  });

  test('Check a puzzle placement with invalid placement coordinate: POST /api/check', (done) => {
    chai
      .request(server)
      .post('/api/check')
      .send({ puzzle: valid, coordinate: 'Z9', value: '3' })
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.propertyVal(res.body, 'error', 'Invalid coordinate');
        done();
      });
  });

  test('Check a puzzle placement with invalid placement value: POST /api/check', (done) => {
    chai
      .request(server)
      .post('/api/check')
      .send({ puzzle: valid, coordinate: 'A2', value: '0' })
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.propertyVal(res.body, 'error', 'Invalid value');
        done();
      });
  });
});