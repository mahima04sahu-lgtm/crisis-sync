const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  type: { 
    type: String, 
    required: true,
    enum: ['FIRE', 'MEDICAL', 'SECURITY', 'INFRASTRUCTURE', 'CROWD', 'OTHER'],
    default: 'OTHER'
  },
  subType: { type: String, default: 'General Incident' },
  severity: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'MEDIUM'
  },
  buildingType: {
    type: String,
    default: 'General'
  },
  source: {
    type: String,
    enum: ['SOS', 'SENSOR', 'SYSTEM'],
    default: 'SOS'
  },
  tags: [String],
  zone: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['ACTIVE', 'RESOLVED'], 
    default: 'ACTIVE' 
  },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Incident', incidentSchema);
