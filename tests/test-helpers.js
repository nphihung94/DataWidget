/**
 * test-helpers.js — Shared mock data and test utilities
 */

// Mock transaction dataset
const mockTransactions = [
  {
    id: 'T1',
    date: '2026-02-15',
    merchant: 'TechMart',
    category: 'Electronics',
    region: 'North',
    amount: 500000,
    status: 'completed'
  },
  {
    id: 'T2',
    date: '2026-01-10',
    merchant: 'FoodHub',
    category: 'Food',
    region: 'South',
    amount: 150000,
    status: 'pending'
  },
  {
    id: 'T3',
    date: '2026-03-01',
    merchant: 'TechMart',
    category: 'Electronics',
    region: 'North',
    amount: 800000,
    status: 'completed'
  },
  {
    id: 'T4',
    date: '2026-02-20',
    merchant: 'FoodHub',
    category: 'Food',
    region: 'East',
    amount: 200000,
    status: 'failed'
  },
  {
    id: 'T5',
    date: '2026-03-05',
    merchant: 'HealthZone',
    category: 'Healthcare',
    region: 'Central',
    amount: 350000,
    status: 'completed'
  }
];

// Mock aggregated dataset
const mockAggregatedData = [
  {
    key: 'TechMart',
    count: 2,
    total: 1300000,
    avg: 650000,
    min: 500000,
    max: 800000,
    transactions: [mockTransactions[0], mockTransactions[2]]
  },
  {
    key: 'FoodHub',
    count: 2,
    total: 350000,
    avg: 175000,
    min: 150000,
    max: 200000,
    transactions: [mockTransactions[1], mockTransactions[3]]
  }
];

// Helper to load IIFE globals into global scope
function loadModule(modulePath) {
  const fs = require('fs');
  const path = require('path');

  // Set up window as a reference to global before loading
  global.window = global;

  // Load the file and execute it in the current scope
  const code = fs.readFileSync(path.join(__dirname, modulePath), 'utf8');

  // Use eval to run the code with access to global.window
  eval(code);
}

module.exports = {
  mockTransactions,
  mockAggregatedData,
  loadModule
};
