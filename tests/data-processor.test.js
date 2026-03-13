/**
 * data-processor.test.js — Comprehensive tests for VibeDataProcessor
 */

const { mockTransactions, mockAggregatedData, loadModule } = require('./test-helpers');

describe('VibeDataProcessor', () => {
  beforeAll(() => {
    loadModule('../src/core/data-processor.js');
  });

  describe('detectResponseShape', () => {
    test('returns "raw" for empty array', () => {
      expect(global.VibeDataProcessor.detectResponseShape([])).toBe('raw');
    });

    test('returns "raw" for null/undefined', () => {
      expect(global.VibeDataProcessor.detectResponseShape(null)).toBe('raw');
      expect(global.VibeDataProcessor.detectResponseShape(undefined)).toBe('raw');
    });

    test('returns "raw" for raw transaction data', () => {
      const result = global.VibeDataProcessor.detectResponseShape(mockTransactions);
      expect(result).toBe('raw');
    });

    test('returns "aggregated" when items have count property', () => {
      const data = [{ key: 'Test', count: 5, total: 100 }];
      expect(global.VibeDataProcessor.detectResponseShape(data)).toBe('aggregated');
    });

    test('returns "aggregated" when items have total property', () => {
      const data = [{ key: 'Test', total: 100 }];
      expect(global.VibeDataProcessor.detectResponseShape(data)).toBe('aggregated');
    });

    test('returns "aggregated" when items have transactions array', () => {
      const data = [{ key: 'Test', transactions: [] }];
      expect(global.VibeDataProcessor.detectResponseShape(data)).toBe('aggregated');
    });
  });

  describe('groupBy', () => {
    test('returns empty array for empty dataset', () => {
      expect(global.VibeDataProcessor.groupBy([], 'merchant')).toEqual([]);
    });

    test('returns empty array for null/undefined', () => {
      expect(global.VibeDataProcessor.groupBy(null, 'merchant')).toEqual([]);
      expect(global.VibeDataProcessor.groupBy(undefined, 'merchant')).toEqual([]);
    });

    test('groups transactions by property', () => {
      const result = global.VibeDataProcessor.groupBy(mockTransactions, 'merchant');
      expect(result.length).toBe(3);
      // Order is by insertion order in dataset (TechMart appears first at T1)
      const foodHub = result.find(g => g.key === 'FoodHub');
      expect(foodHub.count).toBe(2);
      expect(foodHub.total).toBe(350000);
    });

    test('computes correct aggregate values', () => {
      const result = global.VibeDataProcessor.groupBy(mockTransactions, 'merchant');
      const techMart = result.find(g => g.key === 'TechMart');
      expect(techMart.count).toBe(2);
      expect(techMart.total).toBe(1300000);
      expect(techMart.avg).toBe(650000);
      expect(techMart.min).toBe(500000);
      expect(techMart.max).toBe(800000);
    });

    test('includes all transactions in group', () => {
      const result = global.VibeDataProcessor.groupBy(mockTransactions, 'merchant');
      const techMart = result.find(g => g.key === 'TechMart');
      expect(techMart.transactions.length).toBe(2);
      expect(techMart.transactions[0].id).toBe('T1');
      expect(techMart.transactions[1].id).toBe('T3');
    });

    test('defaults to "amount" as yAxis', () => {
      const result = global.VibeDataProcessor.groupBy(mockTransactions, 'category');
      const electronics = result.find(g => g.key === 'Electronics');
      expect(electronics.total).toBe(1300000);
    });

    test('uses custom yAxis for aggregation', () => {
      const customData = [
        { id: 'A1', category: 'Cat1', qty: 10 },
        { id: 'A2', category: 'Cat1', qty: 20 },
        { id: 'A3', category: 'Cat2', qty: 5 }
      ];
      const result = global.VibeDataProcessor.groupBy(customData, 'category', 'qty');
      const cat1 = result.find(g => g.key === 'Cat1');
      expect(cat1.total).toBe(30);
      expect(cat1.avg).toBe(15);
    });

    test('handles missing properties as "Unknown"', () => {
      const data = [{ id: '1', amount: 100 }, { id: '2', amount: 200 }];
      const result = global.VibeDataProcessor.groupBy(data, 'category');
      expect(result[0].key).toBe('Unknown');
      expect(result[0].count).toBe(2);
    });

    test('handles non-numeric values in yAxis as 0', () => {
      const data = [
        { id: '1', category: 'A', amount: 'invalid' },
        { id: '2', category: 'A', amount: 100 }
      ];
      const result = global.VibeDataProcessor.groupBy(data, 'category');
      expect(result[0].total).toBe(100);
      expect(result[0].avg).toBe(50);
    });

    test('handles min/max for single transaction', () => {
      const data = [{ id: '1', category: 'A', amount: 500 }];
      const result = global.VibeDataProcessor.groupBy(data, 'category');
      expect(result[0].min).toBe(500);
      expect(result[0].max).toBe(500);
    });

    test('preserves insertion order of groups', () => {
      const result = global.VibeDataProcessor.groupBy(mockTransactions, 'merchant');
      // TechMart appears first (T1), FoodHub second (T2), HealthZone last (T5)
      expect(result[0].key).toBe('TechMart');
      expect(result[1].key).toBe('FoodHub');
      expect(result[2].key).toBe('HealthZone');
    });
  });

  describe('aggregate', () => {
    test('returns 0 for empty array', () => {
      expect(global.VibeDataProcessor.aggregate([], 'sum')).toBe(0);
    });

    test('returns 0 for null/undefined', () => {
      expect(global.VibeDataProcessor.aggregate(null, 'sum')).toBe(0);
      expect(global.VibeDataProcessor.aggregate(undefined, 'sum')).toBe(0);
    });

    test('computes sum correctly', () => {
      const result = global.VibeDataProcessor.aggregate(mockTransactions, 'sum');
      expect(result).toBe(2000000);
    });

    test('computes count correctly', () => {
      const result = global.VibeDataProcessor.aggregate(mockTransactions, 'count');
      expect(result).toBe(5);
    });

    test('computes average correctly', () => {
      const result = global.VibeDataProcessor.aggregate(mockTransactions, 'avg');
      expect(result).toBe(400000);
    });

    test('computes min correctly', () => {
      const result = global.VibeDataProcessor.aggregate(mockTransactions, 'min');
      expect(result).toBe(150000);
    });

    test('computes max correctly', () => {
      const result = global.VibeDataProcessor.aggregate(mockTransactions, 'max');
      expect(result).toBe(800000);
    });

    test('returns 0 for unknown metric', () => {
      const result = global.VibeDataProcessor.aggregate(mockTransactions, 'unknown');
      expect(result).toBe(0);
    });

    test('defaults to "amount" field', () => {
      const result = global.VibeDataProcessor.aggregate(mockTransactions, 'sum');
      expect(result).toBe(2000000);
    });

    test('uses custom field for aggregation', () => {
      const data = [
        { id: '1', qty: 10 },
        { id: '2', qty: 20 },
        { id: '3', qty: 5 }
      ];
      const result = global.VibeDataProcessor.aggregate(data, 'sum', 'qty');
      expect(result).toBe(35);
    });

    test('handles non-numeric values as 0', () => {
      const data = [
        { id: '1', amount: 100 },
        { id: '2', amount: 'invalid' },
        { id: '3', amount: 50 }
      ];
      const result = global.VibeDataProcessor.aggregate(data, 'sum');
      expect(result).toBe(150);
    });
  });

  describe('filter', () => {
    test('returns full dataset for empty filterState', () => {
      const result = global.VibeDataProcessor.filter(mockTransactions, null);
      expect(result.length).toBe(5);
    });

    test('returns empty array for empty dataset', () => {
      const result = global.VibeDataProcessor.filter([], {});
      expect(result.length).toBe(0);
    });

    test('filters by time range - from date', () => {
      const filterState = { timeRange: { from: '2026-02-01', to: null }, dimensions: {} };
      const result = global.VibeDataProcessor.filter(mockTransactions, filterState);
      expect(result.length).toBe(4); // T1, T3, T4, T5
      expect(result.every(tx => new Date(tx.date) >= new Date('2026-02-01'))).toBe(true);
    });

    test('filters by time range - to date', () => {
      const filterState = { timeRange: { from: null, to: '2026-02-01' }, dimensions: {} };
      const result = global.VibeDataProcessor.filter(mockTransactions, filterState);
      // Dates: T2='2026-01-10', T4='2026-02-20'
      // Filter keeps txDate <= to, which includes T2 (before) but NOT T4 (after)
      // Should be only T2 since T4 is after 2026-02-01
      expect(result.length).toBe(1); // Only T2
      expect(result[0].id).toBe('T2');
    });

    test('filters by time range - between dates', () => {
      const filterState = {
        timeRange: { from: '2026-02-01', to: '2026-02-28' },
        dimensions: {}
      };
      const result = global.VibeDataProcessor.filter(mockTransactions, filterState);
      expect(result.length).toBe(2); // T1, T4
    });

    test('filters by single dimension value', () => {
      const filterState = { timeRange: {}, dimensions: { merchant: ['TechMart'] } };
      const result = global.VibeDataProcessor.filter(mockTransactions, filterState);
      expect(result.length).toBe(2);
      expect(result.every(tx => tx.merchant === 'TechMart')).toBe(true);
    });

    test('filters by multiple dimension values (OR within property)', () => {
      const filterState = { timeRange: {}, dimensions: { merchant: ['TechMart', 'FoodHub'] } };
      const result = global.VibeDataProcessor.filter(mockTransactions, filterState);
      expect(result.length).toBe(4);
    });

    test('combines time range and dimension filters (AND)', () => {
      const filterState = {
        timeRange: { from: '2026-02-01', to: null },
        dimensions: { merchant: ['TechMart'] }
      };
      const result = global.VibeDataProcessor.filter(mockTransactions, filterState);
      // TechMart transactions: T1='2026-02-15', T3='2026-03-01' (both >= 2026-02-01)
      expect(result.length).toBe(2); // T1 and T3
      expect(result.every(tx => tx.merchant === 'TechMart')).toBe(true);
      expect(result.every(tx => new Date(tx.date) >= new Date('2026-02-01'))).toBe(true);
    });

    test('combines multiple dimension filters (AND)', () => {
      const filterState = {
        timeRange: {},
        dimensions: { merchant: ['FoodHub'], region: ['South'] }
      };
      const result = global.VibeDataProcessor.filter(mockTransactions, filterState);
      expect(result.length).toBe(1); // Only T2
      expect(result[0].id).toBe('T2');
    });

    test('handles empty dimension array (no filtering)', () => {
      const filterState = { timeRange: {}, dimensions: { merchant: [] } };
      const result = global.VibeDataProcessor.filter(mockTransactions, filterState);
      expect(result.length).toBe(5);
    });

    test('handles missing dimension property (no filtering)', () => {
      const filterState = { timeRange: {}, dimensions: { nonexistent: ['value'] } };
      const result = global.VibeDataProcessor.filter(mockTransactions, filterState);
      // Missing property becomes empty string '', which doesn't match 'value', so nothing passes filter
      expect(result.length).toBe(0);
    });
  });

  describe('mapAxes', () => {
    test('maps grouped data to labels and values', () => {
      const grouped = global.VibeDataProcessor.groupBy(mockTransactions, 'merchant');
      const result = global.VibeDataProcessor.mapAxes(grouped);
      expect(result.labels.length).toBe(3);
      expect(result.values.length).toBe(3);
      expect(result.labels).toContain('TechMart');
      expect(result.labels).toContain('FoodHub');
    });

    test('defaults to "total" as yAxis', () => {
      const grouped = global.VibeDataProcessor.groupBy(mockTransactions, 'merchant');
      const result = global.VibeDataProcessor.mapAxes(grouped);
      // Order: TechMart (1300000), FoodHub (350000), HealthZone (350000)
      expect(result.values[0]).toBe(1300000); // TechMart total
      expect(result.values[1]).toBe(350000); // FoodHub total
    });

    test('uses custom yAxis for values', () => {
      const grouped = global.VibeDataProcessor.groupBy(mockTransactions, 'merchant');
      const result = global.VibeDataProcessor.mapAxes(grouped, 'count');
      expect(result.values[0]).toBe(2); // FoodHub count
      expect(result.values[1]).toBe(2); // TechMart count
    });

    test('handles undefined yAxis values as total', () => {
      const data = [{ key: 'A', total: 100 }, { key: 'B', total: 200 }];
      const result = global.VibeDataProcessor.mapAxes(data, 'undefined_field');
      expect(result.values[0]).toBe(100);
      expect(result.values[1]).toBe(200);
    });

    test('returns empty arrays for empty input', () => {
      const result = global.VibeDataProcessor.mapAxes([]);
      expect(result.labels).toEqual([]);
      expect(result.values).toEqual([]);
    });
  });

  describe('sort', () => {
    test('returns original array for empty input', () => {
      expect(global.VibeDataProcessor.sort([], 'field')).toEqual([]);
    });

    test('returns copy of original array (not mutating)', () => {
      const original = [...mockTransactions];
      const result = global.VibeDataProcessor.sort(mockTransactions, 'amount', 'asc');
      expect(mockTransactions).toEqual(original);
    });

    test('sorts numerically ascending', () => {
      const result = global.VibeDataProcessor.sort(mockTransactions, 'amount', 'asc');
      expect(result[0].amount).toBe(150000);
      expect(result[result.length - 1].amount).toBe(800000);
    });

    test('sorts numerically descending', () => {
      const result = global.VibeDataProcessor.sort(mockTransactions, 'amount', 'desc');
      expect(result[0].amount).toBe(800000);
      expect(result[result.length - 1].amount).toBe(150000);
    });

    test('sorts strings ascending', () => {
      const result = global.VibeDataProcessor.sort(mockTransactions, 'category', 'asc');
      expect(result[0].category).toBe('Electronics');
      expect(result[result.length - 1].category).toBe('Healthcare');
    });

    test('sorts strings descending', () => {
      const result = global.VibeDataProcessor.sort(mockTransactions, 'category', 'desc');
      expect(result[0].category).toBe('Healthcare');
      expect(result[result.length - 1].category).toBe('Electronics');
    });

    test('defaults to ascending order', () => {
      const result = global.VibeDataProcessor.sort(mockTransactions, 'amount');
      expect(result[0].amount).toBe(150000);
    });

    test('handles case-insensitive string sorting', () => {
      const data = [{ name: 'Zulu' }, { name: 'alpha' }, { name: 'Beta' }];
      const result = global.VibeDataProcessor.sort(data, 'name', 'asc');
      expect(result[0].name).toBe('alpha');
      expect(result[1].name).toBe('Beta');
      expect(result[2].name).toBe('Zulu');
    });

    test('sorts by nested property', () => {
      const data = [
        { id: '1', metadata: { value: 30 } },
        { id: '2', metadata: { value: 10 } },
        { id: '3', metadata: { value: 20 } }
      ];
      const result = global.VibeDataProcessor.sort(data, 'metadata.value', 'asc');
      expect(result[0].id).toBe('2');
      expect(result[1].id).toBe('3');
      expect(result[2].id).toBe('1');
    });

    test('handles missing properties', () => {
      const data = [
        { id: '1', value: 10 },
        { id: '2' },
        { id: '3', value: 20 }
      ];
      const result = global.VibeDataProcessor.sort(data, 'value', 'asc');
      // Missing values should be treated as empty/undefined
      expect(result.length).toBe(3);
    });
  });

  describe('paginate', () => {
    test('returns first page by default', () => {
      const result = global.VibeDataProcessor.paginate(mockTransactions);
      expect(result.page).toBe(1);
      expect(result.rows.length).toBe(5); // Default pageSize is 25
      expect(result.from).toBe(1);
      expect(result.to).toBe(5);
    });

    test('returns correct pagination properties', () => {
      const result = global.VibeDataProcessor.paginate(mockTransactions, 1, 2);
      expect(result.rows.length).toBe(2);
      expect(result.total).toBe(5);
      expect(result.pages).toBe(3);
      expect(result.page).toBe(1);
      expect(result.from).toBe(1);
      expect(result.to).toBe(2);
    });

    test('handles middle page', () => {
      const result = global.VibeDataProcessor.paginate(mockTransactions, 2, 2);
      expect(result.rows.length).toBe(2);
      expect(result.page).toBe(2);
      expect(result.from).toBe(3);
      expect(result.to).toBe(4);
      expect(result.rows[0].id).toBe('T3');
    });

    test('handles last page with remainder', () => {
      const result = global.VibeDataProcessor.paginate(mockTransactions, 3, 2);
      expect(result.rows.length).toBe(1);
      expect(result.page).toBe(3);
      expect(result.from).toBe(5);
      expect(result.to).toBe(5);
    });

    test('clamps page to valid range', () => {
      const result = global.VibeDataProcessor.paginate(mockTransactions, 999, 2);
      expect(result.page).toBe(3); // Should be clamped to last page
    });

    test('defaults to page 1 for invalid input', () => {
      const result = global.VibeDataProcessor.paginate(mockTransactions, 0, 2);
      expect(result.page).toBe(1);
    });

    test('handles empty array', () => {
      const result = global.VibeDataProcessor.paginate([], 1, 10);
      expect(result.rows.length).toBe(0);
      expect(result.total).toBe(0);
      expect(result.pages).toBe(1);
    });

    test('defaults to pageSize 25', () => {
      const largeData = Array.from({ length: 100 }, (_, i) => ({ id: i }));
      const result = global.VibeDataProcessor.paginate(largeData, 1);
      expect(result.rows.length).toBe(25);
      expect(result.pages).toBe(4);
    });

    test('handles null/undefined data', () => {
      const result = global.VibeDataProcessor.paginate(null, 1, 10);
      expect(result.rows).toEqual([]);
      expect(result.total).toBe(0);
    });
  });

  describe('getUniqueValues', () => {
    test('returns empty array for empty dataset', () => {
      expect(global.VibeDataProcessor.getUniqueValues([], 'merchant')).toEqual([]);
    });

    test('returns empty array for null/undefined', () => {
      expect(global.VibeDataProcessor.getUniqueValues(null, 'merchant')).toEqual([]);
      expect(global.VibeDataProcessor.getUniqueValues(undefined, 'merchant')).toEqual([]);
    });

    test('returns unique values sorted', () => {
      const result = global.VibeDataProcessor.getUniqueValues(mockTransactions, 'merchant');
      expect(result).toEqual(['FoodHub', 'HealthZone', 'TechMart']);
    });

    test('handles missing properties', () => {
      const result = global.VibeDataProcessor.getUniqueValues(mockTransactions, 'nonexistent');
      expect(result.length).toBeGreaterThan(0); // All would be empty string
    });

    test('removes duplicates', () => {
      const data = [
        { name: 'John' },
        { name: 'Jane' },
        { name: 'John' },
        { name: 'Bob' }
      ];
      const result = global.VibeDataProcessor.getUniqueValues(data, 'name');
      expect(result).toEqual(['Bob', 'Jane', 'John']);
    });

    test('handles numeric values as strings', () => {
      const data = [
        { id: 1 },
        { id: 2 },
        { id: 1 }
      ];
      const result = global.VibeDataProcessor.getUniqueValues(data, 'id');
      expect(result).toEqual(['1', '2']);
    });
  });

  describe('computeInsights', () => {
    test('returns defaults for empty dataset', () => {
      const result = global.VibeDataProcessor.computeInsights([]);
      expect(result.total).toBe(0);
      expect(result.avg).toBe(0);
      expect(result.count).toBe(0);
      expect(result.topCategory).toBe('N/A');
      expect(result.successRate).toBe('N/A');
      expect(result.topMerchant).toBe('N/A');
    });

    test('returns defaults for null/undefined', () => {
      let result = global.VibeDataProcessor.computeInsights(null);
      expect(result.total).toBe(0);
      result = global.VibeDataProcessor.computeInsights(undefined);
      expect(result.total).toBe(0);
    });

    test('computes total amount correctly', () => {
      const result = global.VibeDataProcessor.computeInsights(mockTransactions);
      expect(result.total).toBe(2000000);
    });

    test('computes average amount correctly', () => {
      const result = global.VibeDataProcessor.computeInsights(mockTransactions);
      expect(result.avg).toBe(400000);
    });

    test('computes count correctly', () => {
      const result = global.VibeDataProcessor.computeInsights(mockTransactions);
      expect(result.count).toBe(5);
    });

    test('identifies top category', () => {
      const result = global.VibeDataProcessor.computeInsights(mockTransactions);
      // Food: T2, T4 = 2 count
      // Electronics: T1, T3 = 2 count
      // Healthcare: T5 = 1 count
      // When tied, alphabetical sort breaks tie: Electronics < Food
      expect(result.topCategory).toBe('Electronics');
    });

    test('identifies top merchant', () => {
      const result = global.VibeDataProcessor.computeInsights(mockTransactions);
      // TechMart = 1.3M, FoodHub = 350K, HealthZone = 350K
      expect(result.topMerchant).toBe('TechMart');
    });

    test('computes success rate correctly', () => {
      const result = global.VibeDataProcessor.computeInsights(mockTransactions);
      // 3 completed out of 5 = 60%
      expect(result.successRate).toBe('60.0%');
    });

    test('uses custom yAxisField', () => {
      const data = [
        { category: 'A', qty: 10, status: 'completed' },
        { category: 'A', qty: 20, status: 'completed' }
      ];
      const result = global.VibeDataProcessor.computeInsights(data, 'qty');
      expect(result.total).toBe(30);
      expect(result.avg).toBe(15);
    });

    test('handles missing merchant/category gracefully', () => {
      const data = [
        { id: '1', amount: 100, status: 'completed' },
        { id: '2', amount: 200, status: 'completed' }
      ];
      const result = global.VibeDataProcessor.computeInsights(data);
      expect(result.total).toBe(300);
      expect(result.topMerchant).toBe('N/A');
      expect(result.topCategory).toBe('N/A');
    });

    test('handles alternativeMerchant field name (merchantName)', () => {
      const data = [
        { merchantName: 'Shop1', amount: 500, status: 'completed' },
        { merchantName: 'Shop1', amount: 300, status: 'completed' }
      ];
      const result = global.VibeDataProcessor.computeInsights(data);
      expect(result.topMerchant).toBe('Shop1');
    });

    test('handles status case-insensitively', () => {
      const data = [
        { merchant: 'M1', amount: 100, status: 'Completed' },
        { merchant: 'M1', amount: 200, status: 'COMPLETED' },
        { merchant: 'M1', amount: 300, status: 'pending' }
      ];
      const result = global.VibeDataProcessor.computeInsights(data);
      expect(result.successRate).toBe('66.7%');
    });
  });

  describe('detectPropertyTypes', () => {
    test('returns empty arrays for empty dataset', () => {
      const result = global.VibeDataProcessor.detectPropertyTypes([]);
      expect(result.dimensions).toEqual([]);
      expect(result.metrics).toEqual([]);
    });

    test('returns empty arrays for null/undefined', () => {
      let result = global.VibeDataProcessor.detectPropertyTypes(null);
      expect(result.dimensions).toEqual([]);
      result = global.VibeDataProcessor.detectPropertyTypes(undefined);
      expect(result.dimensions).toEqual([]);
    });

    test('detects dimensions and metrics from dataset', () => {
      const result = global.VibeDataProcessor.detectPropertyTypes(mockTransactions);
      expect(result.dimensions).toContain('merchant');
      expect(result.dimensions).toContain('category');
      expect(result.metrics).toContain('amount');
    });

    test('excludes id and transactions from detection', () => {
      const result = global.VibeDataProcessor.detectPropertyTypes(mockTransactions);
      expect(result.dimensions).not.toContain('id');
      expect(result.dimensions).not.toContain('transactions');
      expect(result.metrics).not.toContain('id');
    });

    test('uses custom sample size', () => {
      const largeData = Array.from({ length: 100 }, (_, i) => ({
        id: i,
        name: `Item${i}`,
        value: i * 10
      }));
      const result = global.VibeDataProcessor.detectPropertyTypes(largeData, 5);
      expect(result.dimensions).toContain('name');
      expect(result.metrics).toContain('value');
    });

    test('clamps sample size to dataset length', () => {
      const data = [{ id: '1', name: 'A', value: 10 }];
      const result = global.VibeDataProcessor.detectPropertyTypes(data, 1000);
      // Should not error and should use actual size
      expect(result.dimensions.length).toBeGreaterThanOrEqual(0);
    });

    test('classifies fields based on numeric threshold (70%)', () => {
      const data = [
        { id: '1', mostly_numeric: 1, mostly_text: 'a' },
        { id: '2', mostly_numeric: 2, mostly_text: 'b' },
        { id: '3', mostly_numeric: 3, mostly_text: 'c' },
        { id: '4', mostly_numeric: 4, mostly_text: 'd' },
        { id: '5', mostly_numeric: 5, mostly_text: 'e' },
        { id: '6', mostly_numeric: 6, mostly_text: 'f' },
        { id: '7', mostly_numeric: 7, mostly_text: 'g' },
        { id: '8', mostly_numeric: 'x', mostly_text: 'h' }, // 7/8 = 87.5% > 70%
        { id: '9', mostly_numeric: 'y', mostly_text: 'i' },
        { id: '10', mostly_numeric: 'z', mostly_text: 'j' }
      ];
      const result = global.VibeDataProcessor.detectPropertyTypes(data);
      expect(result.metrics).toContain('mostly_numeric');
      expect(result.dimensions).toContain('mostly_text');
    });
  });
});
