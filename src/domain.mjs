const nonNegative = (value, label) => {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    throw new RangeError(`${label} must be a finite, non-negative number`);
  }
  return number;
};

/** Pure per-unit profitability estimate. All monetary values except CNY costs use the sale currency. */
export function calculateProfit(input) {
  const price = nonNegative(input.price, 'price');
  const fxCnyPerUnit = Number(input.fxCnyPerUnit);
  if (!Number.isFinite(fxCnyPerUnit) || fxCnyPerUnit <= 0) {
    throw new RangeError('fxCnyPerUnit must be a positive number');
  }
  const productCostCny = nonNegative(input.productCostCny, 'productCostCny');
  const inboundCostCny = nonNegative(input.inboundCostCny, 'inboundCostCny');
  const fulfillmentFee = nonNegative(input.fulfillmentFee, 'fulfillmentFee');
  const platformFeeRate = nonNegative(input.platformFeePercent, 'platformFeePercent') / 100;
  const adRate = nonNegative(input.adPercent, 'adPercent') / 100;
  const refundRate = nonNegative(input.refundPercent, 'refundPercent') / 100;

  const productAndInbound = (productCostCny + inboundCostCny) / fxCnyPerUnit;
  const platformFee = price * platformFeeRate;
  const adsAndReturns = price * (adRate + refundRate);
  const netProfit = price - productAndInbound - fulfillmentFee - platformFee - adsAndReturns;
  const marginPercent = price > 0 ? netProfit / price * 100 : 0;

  return {
    revenue: price,
    productAndInbound,
    platformFee,
    fulfillmentFee,
    adsAndReturns,
    netProfit,
    marginPercent,
    targetPriceAtMargin(targetMarginPercent) {
      const targetMargin = nonNegative(targetMarginPercent, 'targetMarginPercent') / 100;
      const denominator = 1 - platformFeeRate - adRate - refundRate - targetMargin;
      if (denominator <= 0) return null;
      return (productAndInbound + fulfillmentFee) / denominator;
    }
  };
}

/** Inventory replenishment suggestion, excluding MOQ, open purchase orders and demand forecasts. */
export function calculateReplenishment(input) {
  const dailySales = nonNegative(input.dailySales, 'dailySales');
  const currentStock = nonNegative(input.currentStock, 'currentStock');
  const leadTimeDays = nonNegative(input.leadTimeDays, 'leadTimeDays');
  const safetyDays = nonNegative(input.safetyDays, 'safetyDays');
  const daysRemaining = dailySales > 0 ? currentStock / dailySales : 0;
  const reorderQuantity = Math.max(0, Math.ceil(dailySales * (leadTimeDays + safetyDays) - currentStock));
  const daysUntilOrder = Math.max(0, daysRemaining - leadTimeDays - safetyDays);

  return { daysRemaining, reorderQuantity, daysUntilOrder };
}
