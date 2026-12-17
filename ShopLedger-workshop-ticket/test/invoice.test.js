'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function line(name, price, qty, hsn, gstRate) {
  return { name, price, qty, hsn, gstRate };
}

const cases = [
  {
    name: 'CURRENT BEHAVIOUR: #1001 mixed 5% and 12% slabs without a coupon',
    order: { id: 1001, coupon: '', items: [line('Rice', 640, 1, '1006', 5), line('Ghee', 450, 1, '0405', 12)] },
    expected: { subtotal: 1090, discount: 0, tax: 86, cgst: 43, sgst: 43, total: 1176, rates: [5, 12] }
  },
  {
    name: 'FIXED BEHAVIOUR: #1002 SAVE10 applies discount before tax',
    order: { id: 1002, coupon: 'SAVE10', items: [line('Rice', 640, 1, '1006', 5), line('Ghee', 450, 1, '0405', 12)] },
    expected: { subtotal: 1090, discount: 109, tax: 77.4, cgst: 38.7, sgst: 38.7, total: 1058.4, rates: [5, 12] }
  },
  {
    name: 'FIXED BEHAVIOUR: #1004 SAVE10 applies the ₹150 cap before tax',
    order: { id: 1004, coupon: 'SAVE10', items: [line('Groundnut Oil', 1120, 2, '1508', 5)] },
    expected: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5, rates: [5] }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1008 all 18% slabs without a coupon',
    order: { id: 1008, coupon: '', items: [line('Tea', 500, 2, '0902', 18)] },
    expected: { subtotal: 1000, discount: 0, tax: 180, cgst: 90, sgst: 90, total: 1180, rates: [18] }
  }
];

for (const example of cases) {
  test(example.name, () => {
    const invoiceFigures = invoice.computeInvoiceFigures(example.order);
    const checkoutFigures = pricing.computeTotals(example.order.items, example.order.coupon);

    assert.deepEqual(
      {
        subtotal: invoiceFigures.subtotal,
        discount: invoiceFigures.discount,
        tax: invoiceFigures.tax,
        cgst: invoiceFigures.cgst,
        sgst: invoiceFigures.sgst,
        total: invoiceFigures.total,
        rates: invoiceFigures.rows.map(row => row.gstPercent)
      },
      example.expected
    );

    assert.equal(checkoutFigures.subtotal, pricing.subtotal(example.order.items));
    assert.equal(checkoutFigures.total, checkoutFigures.subtotal - checkoutFigures.discount + checkoutFigures.tax);
  });
}

test('INVOICE FIX: invoice totals and GST match checkout for representative orders', () => {
  for (const example of cases) {
    const invoiceFigures = invoice.computeInvoiceFigures(example.order);
    const checkoutFigures = pricing.computeTotals(example.order.items, example.order.coupon);

    assert.deepEqual(
      {
        subtotal: invoiceFigures.subtotal,
        discount: invoiceFigures.discount,
        tax: invoiceFigures.tax,
        cgst: invoiceFigures.cgst,
        sgst: invoiceFigures.sgst,
        total: invoiceFigures.total
      },
      {
        subtotal: checkoutFigures.subtotal,
        discount: checkoutFigures.discount,
        tax: checkoutFigures.tax,
        cgst: checkoutFigures.cgst,
        sgst: checkoutFigures.sgst,
        total: checkoutFigures.total
      },
      'Invoice figures should match checkout for order #' + example.order.id
    );
  }
});

test('INVOICE FIX: stored HSN lines use their slabs when gstRate is absent', () => {
  const items = [
    line('Tea', 140, 2, '0902', undefined),
    line('Dal', 165, 2, '0713', undefined)
  ];
  const invoiceFigures = invoice.computeInvoiceFigures({ items, coupon: '' });
  const checkoutFigures = pricing.computeTotals(items, '');

  assert.deepEqual(invoiceFigures.rows.map(row => row.gstPercent), [18, 5]);
  assert.equal(invoiceFigures.subtotal, checkoutFigures.subtotal);
  assert.equal(invoiceFigures.tax, checkoutFigures.tax);
  assert.equal(invoiceFigures.total, checkoutFigures.total);
});
