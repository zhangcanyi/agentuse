import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateProfit, calculateReplenishment } from '../src/domain.mjs';

const sampleProfit = () => calculateProfit({
  price: 29.99,
  fxCnyPerUnit: 7.12,
  productCostCny: 42,
  inboundCostCny: 12,
  fulfillmentFee: 4.25,
  platformFeePercent: 15,
  adPercent: 12,
  refundPercent: 3
});

test('profit estimate separates costs and produces expected net margin', () => {
  const result = sampleProfit();
  assert.ok(Math.abs(result.netProfit - 9.158730337078651) < 1e-10);
  assert.ok(Math.abs(result.marginPercent - 30.539280883890136) < 1e-9);
  assert.equal(result.revenue, 29.99);
  assert.equal(result.platformFee, 4.4985);
});

test('target-price calculation can solve for a requested margin', () => {
  const result = sampleProfit();
  const target = result.targetPriceAtMargin(25);
  const recomputed = calculateProfit({
    price: target,
    fxCnyPerUnit: 7.12,
    productCostCny: 42,
    inboundCostCny: 12,
    fulfillmentFee: 4.25,
    platformFeePercent: 15,
    adPercent: 12,
    refundPercent: 3
  });
  assert.ok(Math.abs(recomputed.marginPercent - 25) < 1e-10);
});

test('unachievable target margin returns null', () => {
  const result = calculateProfit({
    price: 10, fxCnyPerUnit: 7, productCostCny: 0, inboundCostCny: 0,
    fulfillmentFee: 0, platformFeePercent: 50, adPercent: 35, refundPercent: 10
  });
  assert.equal(result.targetPriceAtMargin(10), null);
});

test('invalid currency rates and negative costs are rejected', () => {
  assert.throws(() => calculateProfit({ price: 1, fxCnyPerUnit: 0 }), RangeError);
  assert.throws(() => calculateReplenishment({ dailySales: -1 }), RangeError);
});

test('replenishment covers lead time plus safety stock', () => {
  const result = calculateReplenishment({ dailySales: 12, currentStock: 86, leadTimeDays: 28, safetyDays: 14 });
  assert.equal(result.daysRemaining, 86 / 12);
  assert.equal(result.reorderQuantity, 418);
  assert.equal(result.daysUntilOrder, 0);
});

test('replenishment suggests waiting while stock exceeds the reorder point', () => {
  const result = calculateReplenishment({ dailySales: 10, currentStock: 600, leadTimeDays: 20, safetyDays: 10 });
  assert.equal(result.reorderQuantity, 0);
  assert.equal(result.daysUntilOrder, 30);
});
