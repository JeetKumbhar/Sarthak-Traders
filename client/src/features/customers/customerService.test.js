import { createCustomer, getCustomerById, getCustomers, resetCustomers, updateCustomer } from './customerService.js';

describe('customerService', () => {
  beforeEach(() => resetCustomers());

  it('starts with the 8 demo customers', () => {
    expect(getCustomers()).toHaveLength(8);
  });
  it('creates a customer with only a name and a unique id', () => {
    const c = createCustomer({ name: '  Test   Customer ' });
    expect(c.name).toBe('Test Customer');
    expect(c.mobile).toBe('');
    expect(new Set(getCustomers().map((x) => x.id)).size).toBe(9);
  });
  it('stores a tidy mobile number and an upper-case GSTIN', () => {
    const c = createCustomer({ name: 'A', mobile: '+91 98765 43210', gstin: '27abcde1234f1z5' });
    expect(c.mobile).toBe('9876543210');
    expect(c.gstin).toBe('27ABCDE1234F1Z5');
  });
  it('updates in place and gives a new array reference', () => {
    const before = getCustomers();
    updateCustomer('c1', { name: 'Rahul P', mobile: '9000000001', city: 'Pune' });
    expect(getCustomerById('c1')).toMatchObject({ name: 'Rahul P', city: 'Pune', id: 'c1' });
    expect(getCustomers()).not.toBe(before);
    expect(getCustomers()).toHaveLength(8);
  });
});
