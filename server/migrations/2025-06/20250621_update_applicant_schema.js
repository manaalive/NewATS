const mongoose = require('mongoose');
const Applicant = require('../models/Applicant');

module.exports = {
  async up(db, client) {
    // Change job field to jobs array
    await db.collection('applicants').updateMany(
      {},
      [{
        $set: {
          jobs: ["$job"],
          job: "$$REMOVE"
        }
      }]
    );

    // Update schema
    const applicantSchema = new mongoose.Schema({
      name: {
        type: String,
        required: [true, 'Please add a name'],
        trim: true,
        maxlength: [100, 'Name cannot be more than 100 characters']
      },
      email: {
        type: String,
        required: [true, 'Please add an email'],
        match: [
          /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
          'Please add a valid email'
        ]
      },
      phone: {
        type: String,
        required: [true, 'Please add a phone number'],
        maxlength: [20, 'Phone number cannot be longer than 20 characters']
      },
      resume: {
        type: String,
        required: function() {
          return this.isNew;
        }
      },
      status: {
        type: String,
        enum: ['new', 'reviewed', 'interview', 'hired', 'rejected'],
        default: 'new'
      },
      jobs: [{
        type: mongoose.Schema.ObjectId,
        ref: 'Job',
        required: true
      }],
      appliedBy: {
        type: mongoose.Schema.ObjectId,
        ref: 'User'
      },
      salaryExpectation: {
        amount: Number,
        currency: {
          type: mongoose.Schema.ObjectId,
          ref: 'Currency'
        }
      },
      notes: [{
        text: String,
        addedBy: {
          type: mongoose.Schema.ObjectId,
          ref: 'User'
        },
        createdAt: {
          type: Date,
          default: Date.now
        }
      }],
      createdAt: {
        type: Date,
        default: Date.now
      }
    }, {
      toJSON: { virtuals: true },
      toObject: { virtuals: true }
    });

    // Recreate model with new schema
    mongoose.model('Applicant', applicantSchema);
  },

  async down(db, client) {
    // Revert changes if needed
    await db.collection('applicants').updateMany(
      {},
      [{
        $set: {
          job: { $arrayElemAt: ["$jobs", 0] },
          jobs: "$$REMOVE"
        }
      }]
    );
  }
};
