/** filters: { query, category: 'all' | name, status: 'all' | 'active' | 'inactive', sort } */
export function filterAndSortProducts(products, { query = '', category = 'all', status = 'all', sort = 'name-asc' } = {}) {
  const q = query.trim().toLowerCase();
  const list = products.filter((p) => {
    if (q && !p.name.toLowerCase().includes(q)) return false;
    if (category !== 'all' && p.category !== category) return false;
    if (status === 'active' && !p.active) return false;
    if (status === 'inactive' && p.active) return false;
    return true;
  });
  const byName = (a, b) => a.name.localeCompare(b.name);
  const sorters = {
    'name-asc': byName,
    'name-desc': (a, b) => byName(b, a),
    'rate-asc': (a, b) => a.ratePaise - b.ratePaise || byName(a, b),
    'rate-desc': (a, b) => b.ratePaise - a.ratePaise || byName(a, b),
  };
  return list.sort(sorters[sort] ?? byName);
}
