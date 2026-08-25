'use strict';

const { getPagination, buildPaginationMeta } = require('../pagination');

describe('pagination utils', () => {
  describe('getPagination', () => {
    it('defaults to page 1 and the given default limit when nothing is provided', () => {
      expect(getPagination({})).toEqual({ page: 1, limit: 10, offset: 0 });
    });

    it('computes the correct offset for a given page/limit', () => {
      expect(getPagination({ page: '3', limit: '5' })).toEqual({
        page: 3,
        limit: 5,
        offset: 10,
      });
    });

    it('falls back to defaults for invalid/non-numeric input', () => {
      expect(getPagination({ page: 'abc', limit: '-5' })).toEqual({
        page: 1,
        limit: 10,
        offset: 0,
      });
    });

    it('caps the limit at maxLimit', () => {
      expect(getPagination({ limit: '500' }, { maxLimit: 50 })).toEqual({
        page: 1,
        limit: 50,
        offset: 0,
      });
    });
  });

  describe('buildPaginationMeta', () => {
    it('computes totalPages correctly', () => {
      expect(buildPaginationMeta({ page: 2, limit: 10, total: 25 })).toEqual({
        page: 2,
        limit: 10,
        total: 25,
        totalPages: 3,
      });
    });

    it('never returns fewer than 1 total page', () => {
      expect(buildPaginationMeta({ page: 1, limit: 10, total: 0 })).toEqual({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 1,
      });
    });
  });
});
