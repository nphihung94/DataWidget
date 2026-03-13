/**
 * filter-manager.test.js — Comprehensive tests for VibeFilterManager
 */

const { mockTransactions, loadModule } = require('./test-helpers');

describe('VibeFilterManager', () => {
  let VibeFilterManager;

  beforeAll(() => {
    // Load both modules since FilterManager depends on DataProcessor
    loadModule('../src/core/data-processor.js');
    loadModule('../src/core/filter-manager.js');
    VibeFilterManager = global.VibeFilterManager;
  });

  describe('Constructor & Initialization', () => {
    test('initializes with default state', () => {
      const manager = new VibeFilterManager();
      const filters = manager.getActiveFilters();
      expect(filters.timeRange.preset).toBe('all');
      expect(filters.timeRange.from).toBeNull();
      expect(filters.timeRange.to).toBeNull();
      expect(filters.dimensions).toEqual({});
    });

    test('accepts onChange callback', () => {
      const onChange = jest.fn();
      const manager = new VibeFilterManager(onChange);
      expect(onChange).not.toHaveBeenCalled();
    });

    test('onChange is optional', () => {
      const manager = new VibeFilterManager();
      expect(manager._onChange).toBeDefined();
    });
  });

  describe('setTimeRange', () => {
    test('sets "7d" preset correctly', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('7d');
      const filters = manager.getActiveFilters();
      expect(filters.timeRange.preset).toBe('7d');
      expect(filters.timeRange.from).toBeDefined();
      expect(filters.timeRange.to).toBeDefined();
      // Check that from is roughly 7 days ago
      const fromDate = new Date(filters.timeRange.from);
      const today = new Date();
      const diff = (today - fromDate) / (1000 * 60 * 60 * 24);
      expect(diff).toBeGreaterThan(6.9);
      expect(diff).toBeLessThan(7.5); // Larger tolerance for time variations
    });

    test('sets "30d" preset correctly', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('30d');
      const filters = manager.getActiveFilters();
      expect(filters.timeRange.preset).toBe('30d');
      const fromDate = new Date(filters.timeRange.from);
      const today = new Date();
      const diff = (today - fromDate) / (1000 * 60 * 60 * 24);
      expect(diff).toBeGreaterThan(29.9);
      expect(diff).toBeLessThan(30.5); // Larger tolerance for time variations
    });

    test('sets "90d" preset correctly', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('90d');
      const filters = manager.getActiveFilters();
      expect(filters.timeRange.preset).toBe('90d');
      const fromDate = new Date(filters.timeRange.from);
      const today = new Date();
      const diff = (today - fromDate) / (1000 * 60 * 60 * 24);
      expect(diff).toBeGreaterThan(89.9);
      expect(diff).toBeLessThan(90.5); // Larger tolerance for time variations
    });

    test('sets "all" preset correctly', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('all');
      const filters = manager.getActiveFilters();
      expect(filters.timeRange.preset).toBe('all');
      expect(filters.timeRange.from).toBeNull();
      expect(filters.timeRange.to).toBeNull();
    });

    test('sets "custom" preset with custom dates', () => {
      const manager = new VibeFilterManager();
      const customDates = { from: '2026-01-01', to: '2026-03-01' };
      manager.setTimeRange('custom', customDates);
      const filters = manager.getActiveFilters();
      expect(filters.timeRange.preset).toBe('custom');
      expect(filters.timeRange.from).toBe('2026-01-01');
      expect(filters.timeRange.to).toBe('2026-03-01');
    });

    test('handles partial custom dates', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('custom', { from: '2026-01-01' });
      const filters = manager.getActiveFilters();
      expect(filters.timeRange.from).toBe('2026-01-01');
      expect(filters.timeRange.to).toBeNull();
    });

    test('fires onChange when time range changes', () => {
      const onChange = jest.fn();
      const manager = new VibeFilterManager(onChange);
      manager.setTimeRange('7d');
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({
        timeRange: expect.objectContaining({ preset: '7d' })
      }));
    });

    test('overwrites previous time range setting', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('7d');
      manager.setTimeRange('30d');
      const filters = manager.getActiveFilters();
      expect(filters.timeRange.preset).toBe('30d');
    });
  });

  describe('addDimensionFilter', () => {
    test('adds a dimension filter', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', 'TechMart');
      const filters = manager.getActiveFilters();
      expect(filters.dimensions.merchant).toContain('TechMart');
    });

    test('adds multiple values to same dimension', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', 'TechMart');
      manager.addDimensionFilter('merchant', 'FoodHub');
      const filters = manager.getActiveFilters();
      expect(filters.dimensions.merchant).toEqual(['TechMart', 'FoodHub']);
    });

    test('prevents duplicate values', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', 'TechMart');
      manager.addDimensionFilter('merchant', 'TechMart');
      const filters = manager.getActiveFilters();
      expect(filters.dimensions.merchant.length).toBe(1);
    });

    test('adds multiple dimensions', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', 'TechMart');
      manager.addDimensionFilter('category', 'Electronics');
      const filters = manager.getActiveFilters();
      expect(filters.dimensions.merchant).toContain('TechMart');
      expect(filters.dimensions.category).toContain('Electronics');
    });

    test('fires onChange only on new value', () => {
      const onChange = jest.fn();
      const manager = new VibeFilterManager(onChange);
      manager.addDimensionFilter('merchant', 'TechMart');
      expect(onChange).toHaveBeenCalledTimes(1);
      // Adding duplicate should not fire
      manager.addDimensionFilter('merchant', 'TechMart');
      expect(onChange).toHaveBeenCalledTimes(1);
    });
  });

  describe('removeDimensionFilter', () => {
    test('removes a dimension filter value', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', 'TechMart');
      manager.removeDimensionFilter('merchant', 'TechMart');
      const filters = manager.getActiveFilters();
      expect(filters.dimensions.merchant).toBeUndefined();
    });

    test('removes one value from multiple', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', 'TechMart');
      manager.addDimensionFilter('merchant', 'FoodHub');
      manager.removeDimensionFilter('merchant', 'TechMart');
      const filters = manager.getActiveFilters();
      expect(filters.dimensions.merchant).toEqual(['FoodHub']);
    });

    test('cleans up empty dimension array', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', 'TechMart');
      manager.removeDimensionFilter('merchant', 'TechMart');
      const filters = manager.getActiveFilters();
      expect(filters.dimensions.merchant).toBeUndefined();
    });

    test('ignores removal of non-existent value', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', 'TechMart');
      manager.removeDimensionFilter('merchant', 'NonExistent');
      const filters = manager.getActiveFilters();
      expect(filters.dimensions.merchant).toEqual(['TechMart']);
    });

    test('ignores removal from non-existent dimension', () => {
      const manager = new VibeFilterManager();
      expect(() => {
        manager.removeDimensionFilter('nonexistent', 'value');
      }).not.toThrow();
    });

    test('fires onChange only on successful removal', () => {
      const onChange = jest.fn();
      const manager = new VibeFilterManager(onChange);
      manager.addDimensionFilter('merchant', 'TechMart');
      onChange.mockClear();
      manager.removeDimensionFilter('merchant', 'TechMart');
      expect(onChange).toHaveBeenCalledTimes(1);
      // Removing from non-existent dimension should not fire
      manager.removeDimensionFilter('nonexistent', 'value');
      expect(onChange).toHaveBeenCalledTimes(1);
    });
  });

  describe('clearAll', () => {
    test('resets all filters to defaults', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('7d');
      manager.addDimensionFilter('merchant', 'TechMart');
      manager.addDimensionFilter('category', 'Electronics');
      manager.clearAll();
      const filters = manager.getActiveFilters();
      expect(filters.timeRange.preset).toBe('all');
      expect(filters.timeRange.from).toBeNull();
      expect(filters.timeRange.to).toBeNull();
      expect(filters.dimensions).toEqual({});
    });

    test('fires onChange when clearing', () => {
      const onChange = jest.fn();
      const manager = new VibeFilterManager(onChange);
      manager.addDimensionFilter('merchant', 'TechMart');
      onChange.mockClear();
      manager.clearAll();
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    test('clears all dimensions', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', 'TechMart');
      manager.addDimensionFilter('category', 'Electronics');
      manager.addDimensionFilter('region', 'North');
      manager.clearAll();
      const filters = manager.getActiveFilters();
      expect(Object.keys(filters.dimensions).length).toBe(0);
    });
  });

  describe('getActiveFilters', () => {
    test('returns deep copy of state', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', 'TechMart');
      const filters1 = manager.getActiveFilters();
      const filters2 = manager.getActiveFilters();
      expect(filters1).not.toBe(filters2);
      expect(filters1).toEqual(filters2);
    });

    test('returned copy is independent', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', 'TechMart');
      const filters = manager.getActiveFilters();
      filters.dimensions.merchant.push('FoodHub');
      const updatedFilters = manager.getActiveFilters();
      expect(updatedFilters.dimensions.merchant).toEqual(['TechMart']);
    });

    test('includes all filter properties', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('7d');
      manager.addDimensionFilter('merchant', 'TechMart');
      const filters = manager.getActiveFilters();
      expect(filters).toHaveProperty('timeRange');
      expect(filters).toHaveProperty('dimensions');
      expect(filters.timeRange).toHaveProperty('preset');
      expect(filters.timeRange).toHaveProperty('from');
      expect(filters.timeRange).toHaveProperty('to');
    });
  });

  describe('applyFilters', () => {
    test('applies current filters to dataset', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', 'TechMart');
      const result = manager.applyFilters(mockTransactions);
      expect(result.length).toBe(2);
      expect(result.every(tx => tx.merchant === 'TechMart')).toBe(true);
    });

    test('applies time range filter', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('custom', { from: '2026-02-01', to: '2026-02-28' });
      const result = manager.applyFilters(mockTransactions);
      expect(result.length).toBe(2);
      expect(result.every(tx => {
        const d = new Date(tx.date);
        return d >= new Date('2026-02-01') && d <= new Date('2026-02-28');
      })).toBe(true);
    });

    test('combines time and dimension filters', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('custom', { from: '2026-02-01', to: null });
      manager.addDimensionFilter('merchant', 'TechMart');
      const result = manager.applyFilters(mockTransactions);
      // TechMart: T1 (2026-02-15), T3 (2026-03-01) - both >= 2026-02-01
      expect(result.length).toBe(2);
      expect(result.every(tx => tx.merchant === 'TechMart')).toBe(true);
    });

    test('returns full dataset when no filters active', () => {
      const manager = new VibeFilterManager();
      const result = manager.applyFilters(mockTransactions);
      expect(result.length).toBe(5);
    });

    test('returns empty array for empty dataset', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', 'TechMart');
      const result = manager.applyFilters([]);
      expect(result.length).toBe(0);
    });

    test('handles DataProcessor not being available gracefully', () => {
      const manager = new VibeFilterManager();
      const originalProcessor = global.VibeDataProcessor;
      delete global.VibeDataProcessor;
      const result = manager.applyFilters(mockTransactions);
      expect(result).toEqual(mockTransactions); // Returns unfiltered
      global.VibeDataProcessor = originalProcessor;
    });
  });

  describe('getFilterSummary', () => {
    test('returns "All data" when no filters active', () => {
      const manager = new VibeFilterManager();
      const summary = manager.getFilterSummary();
      expect(summary).toBe('All data');
    });

    test('includes time range preset', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('7d');
      const summary = manager.getFilterSummary();
      expect(summary).toContain('Last 7 days');
    });

    test('includes time range 30d preset', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('30d');
      const summary = manager.getFilterSummary();
      expect(summary).toContain('Last 30 days');
    });

    test('includes time range 90d preset', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('90d');
      const summary = manager.getFilterSummary();
      expect(summary).toContain('Last 90 days');
    });

    test('includes custom date range', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('custom', { from: '2026-01-01', to: '2026-03-01' });
      const summary = manager.getFilterSummary();
      expect(summary).toContain('2026-01-01 to 2026-03-01');
    });

    test('includes dimension filters', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', 'TechMart');
      const summary = manager.getFilterSummary();
      expect(summary).toContain('Merchant');
      expect(summary).toContain('TechMart');
    });

    test('includes multiple dimension values', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', 'TechMart');
      manager.addDimensionFilter('merchant', 'FoodHub');
      const summary = manager.getFilterSummary();
      expect(summary).toContain('TechMart');
      expect(summary).toContain('FoodHub');
    });

    test('separates filters with pipe character', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('7d');
      manager.addDimensionFilter('merchant', 'TechMart');
      manager.addDimensionFilter('category', 'Electronics');
      const summary = manager.getFilterSummary();
      expect(summary).toContain(' | ');
    });

    test('capitalizes dimension property names', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', 'TechMart');
      const summary = manager.getFilterSummary();
      expect(summary).toContain('Merchant: TechMart');
    });

    test('handles custom time range without dates gracefully', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('custom', {});
      const summary = manager.getFilterSummary();
      // Should not break, just not include the range
      expect(summary).toBeDefined();
    });
  });

  describe('hasActiveFilters', () => {
    test('returns false when no filters active', () => {
      const manager = new VibeFilterManager();
      expect(manager.hasActiveFilters()).toBe(false);
    });

    test('returns true when time range is not "all"', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('7d');
      expect(manager.hasActiveFilters()).toBe(true);
    });

    test('returns true when dimension filters active', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', 'TechMart');
      expect(manager.hasActiveFilters()).toBe(true);
    });

    test('returns true when both time and dimension filters active', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('7d');
      manager.addDimensionFilter('merchant', 'TechMart');
      expect(manager.hasActiveFilters()).toBe(true);
    });

    test('returns false after clearing all filters', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('7d');
      manager.addDimensionFilter('merchant', 'TechMart');
      manager.clearAll();
      expect(manager.hasActiveFilters()).toBe(false);
    });

    test('returns false after removing last dimension filter', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', 'TechMart');
      manager.removeDimensionFilter('merchant', 'TechMart');
      expect(manager.hasActiveFilters()).toBe(false);
    });

    test('returns true after resetting time range back to all', () => {
      const manager = new VibeFilterManager();
      manager.setTimeRange('7d');
      manager.setTimeRange('all');
      expect(manager.hasActiveFilters()).toBe(false);
    });
  });

  describe('onChange Callback Integration', () => {
    test('calls onChange when adding filter', () => {
      const onChange = jest.fn();
      const manager = new VibeFilterManager(onChange);
      manager.addDimensionFilter('merchant', 'TechMart');
      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({
        dimensions: { merchant: ['TechMart'] }
      }));
    });

    test('calls onChange with complete state', () => {
      const onChange = jest.fn();
      const manager = new VibeFilterManager(onChange);
      manager.setTimeRange('7d');
      manager.addDimensionFilter('merchant', 'TechMart');
      const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0];
      expect(lastCall.timeRange.preset).toBe('7d');
      expect(lastCall.dimensions.merchant).toContain('TechMart');
    });

    test('onChange receives deep copy, not reference', () => {
      let capturedState;
      const onChange = jest.fn((state) => {
        capturedState = state;
      });
      const manager = new VibeFilterManager(onChange);
      manager.addDimensionFilter('merchant', 'TechMart');
      capturedState.dimensions.merchant.push('FoodHub');
      // Verify the manager state is unchanged
      const filters = manager.getActiveFilters();
      expect(filters.dimensions.merchant.length).toBe(1);
    });

    test('onChange called multiple times for sequential operations', () => {
      const onChange = jest.fn();
      const manager = new VibeFilterManager(onChange);
      manager.addDimensionFilter('merchant', 'TechMart');
      manager.addDimensionFilter('category', 'Electronics');
      manager.setTimeRange('7d');
      expect(onChange).toHaveBeenCalledTimes(3);
    });

    test('onChange not called when adding duplicate filter', () => {
      const onChange = jest.fn();
      const manager = new VibeFilterManager(onChange);
      manager.addDimensionFilter('merchant', 'TechMart');
      onChange.mockClear();
      manager.addDimensionFilter('merchant', 'TechMart');
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('State Isolation', () => {
    test('multiple manager instances have independent state', () => {
      const onChange1 = jest.fn();
      const onChange2 = jest.fn();
      const manager1 = new VibeFilterManager(onChange1);
      const manager2 = new VibeFilterManager(onChange2);

      manager1.addDimensionFilter('merchant', 'TechMart');
      manager2.addDimensionFilter('category', 'Electronics');

      const filters1 = manager1.getActiveFilters();
      const filters2 = manager2.getActiveFilters();

      expect(filters1.dimensions).toEqual({ merchant: ['TechMart'] });
      expect(filters2.dimensions).toEqual({ category: ['Electronics'] });
    });

    test('manager operations do not affect other managers', () => {
      const manager1 = new VibeFilterManager();
      const manager2 = new VibeFilterManager();

      manager1.setTimeRange('7d');
      manager1.addDimensionFilter('merchant', 'TechMart');

      const filters2 = manager2.getActiveFilters();
      expect(filters2.timeRange.preset).toBe('all');
      expect(filters2.dimensions).toEqual({});
    });
  });

  describe('Edge Cases', () => {
    test('handles empty string as filter value', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', '');
      const filters = manager.getActiveFilters();
      expect(filters.dimensions.merchant).toContain('');
    });

    test('handles special characters in filter values', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('merchant', "O'Reilly & Sons");
      const filters = manager.getActiveFilters();
      expect(filters.dimensions.merchant).toContain("O'Reilly & Sons");
    });

    test('handles numeric strings as filter values', () => {
      const manager = new VibeFilterManager();
      manager.addDimensionFilter('code', '12345');
      const filters = manager.getActiveFilters();
      expect(filters.dimensions.code).toContain('12345');
    });

    test('handles very long property names', () => {
      const manager = new VibeFilterManager();
      const longProp = 'a'.repeat(100);
      manager.addDimensionFilter(longProp, 'value');
      const filters = manager.getActiveFilters();
      expect(filters.dimensions[longProp]).toContain('value');
    });

    test('handles many filters gracefully', () => {
      const manager = new VibeFilterManager();
      for (let i = 0; i < 100; i++) {
        manager.addDimensionFilter('property', `value${i}`);
      }
      const filters = manager.getActiveFilters();
      expect(filters.dimensions.property.length).toBe(100);
    });
  });
});
