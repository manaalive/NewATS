const mongoose = require('mongoose');
const Job = require('../models/Job');

module.exports = {
  async up(db, client) {
    await db.collection('jobs').updateMany(
      {},
      { $set: { workStatus: null } },
      { upsert: false }
    );
  },

  async down(db, client) {
    await db.collection('jobs').updateMany(
      {},
      { $unset: { workStatus: "" } },
      { upsert: false }
    );
  }
};
