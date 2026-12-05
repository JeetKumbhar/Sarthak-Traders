import { getPageItems } from './pagination.js';

describe('getPageItems', () => {
  it('lists every page when there are 5 or fewer', () => {
    expect(getPageItems(1, 1)).toEqual([1]);
    expect(getPageItems(3, 5)).toEqual([1, 2, 3, 4, 5]);
  });
  it('adds gaps for long ranges', () => {
    expect(getPageItems(1, 12)).toEqual([1, 2, 'gap', 12]);
    expect(getPageItems(6, 12)).toEqual([1, 'gap', 5, 6, 7, 'gap', 12]);
    expect(getPageItems(12, 12)).toEqual([1, 'gap', 11, 12]);
  });
});
