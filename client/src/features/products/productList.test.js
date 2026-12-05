import { filterAndSortProducts } from './productList.js';

const P = [
  { id: 'a', name: 'Sand', category: 'Sand', ratePaise: 250000, active: true },
  { id: 'b', name: 'UltraTech Cement PPC', category: 'Cement', ratePaise: 38000, active: true },
  { id: 'c', name: 'UltraTech Cement OPC', category: 'Cement', ratePaise: 42000, active: false },
  { id: 'd', name: 'Binding Wire', category: 'Steel', ratePaise: 8500, active: true },
];
const ids = (list) => list.map((p) => p.id);

describe('filterAndSortProducts', () => {
  it('searches by name, ignoring case', () => {
    expect(ids(filterAndSortProducts(P, { query: 'cement' }))).toEqual(['c', 'b']);
  });
  it('filters by category and status', () => {
    expect(ids(filterAndSortProducts(P, { category: 'Steel' }))).toEqual(['d']);
    expect(ids(filterAndSortProducts(P, { status: 'inactive' }))).toEqual(['c']);
    expect(ids(filterAndSortProducts(P, { status: 'active' }))).toHaveLength(3);
  });
  it('sorts by name and by rate', () => {
    expect(ids(filterAndSortProducts(P, { sort: 'name-asc' }))).toEqual(['d', 'a', 'c', 'b']);
    expect(ids(filterAndSortProducts(P, { sort: 'rate-desc' }))).toEqual(['a', 'c', 'b', 'd']);
    expect(ids(filterAndSortProducts(P, { sort: 'rate-asc' }))).toEqual(['d', 'b', 'c', 'a']);
  });
  it('does not change the original array', () => {
    const copy = [...P];
    filterAndSortProducts(P, { sort: 'rate-desc' });
    expect(P).toEqual(copy);
  });
});
