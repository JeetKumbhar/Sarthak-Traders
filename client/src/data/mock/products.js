import { toPaise } from '../../lib/money.js';

// Fictional demo catalogue. No separate brand field: the brand is part of the product name.
export const PRODUCTS = [
  { id: 'p1', name: 'UltraTech Cement PPC', category: 'Cement', unit: 'Bag', ratePaise: toPaise(380) },
  { id: 'p2', name: 'UltraTech Cement OPC', category: 'Cement', unit: 'Bag', ratePaise: toPaise(420) },
  { id: 'p3', name: 'Roofing Sheets', category: 'Roofing', unit: 'Sheet', ratePaise: toPaise(850) },
  { id: 'p4', name: 'TMT Steel 12mm', category: 'Steel', unit: 'Kg', ratePaise: toPaise(65) },
  { id: 'p5', name: 'Sand', category: 'Sand', unit: 'Truck', ratePaise: toPaise(2500) },
  { id: 'p6', name: 'Red Bricks', category: 'Bricks', unit: 'Piece', ratePaise: toPaise(4.5) },
  { id: 'p7', name: 'TMT Steel 8mm', category: 'Steel', unit: 'Kg', ratePaise: toPaise(68) },
  { id: 'p8', name: 'Tile Adhesive 20kg', category: 'Other', unit: 'Bag', ratePaise: toPaise(620) },
  { id: 'p9', name: 'Roofing Ridge Cap', category: 'Roofing', unit: 'Piece', ratePaise: toPaise(180) },
  { id: 'p10', name: 'Binding Wire', category: 'Steel', unit: 'Kg', ratePaise: toPaise(85) },
];
