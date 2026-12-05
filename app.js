import { calculateProfit as computeProfit, calculateReplenishment } from './src/domain.mjs';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const toast = (message) => {
  const node = $('#toast');
  node.textContent = message;
  node.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => node.classList.remove('show'), 2600);
};

const viewNames = { overview: '经营总览', profit: '利润计算器', products: '选品机会', logistics: '物流比价', inventory: '库存规划' };
function openView(name) {
  if (!viewNames[name]) return;
  $$('.view').forEach(view => view.classList.toggle('active', view.id === `view-${name}`));
  $$('.nav-item').forEach(button => button.classList.toggle('active', button.dataset.view === name));
  $('#crumbTitle').textContent = viewNames[name];
  $('#sidebar').classList.remove('mobile-open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
$$('.nav-item').forEach(button => button.addEventListener('click', () => openView(button.dataset.view)));
$$('[data-open]').forEach(button => button.addEventListener('click', () => openView(button.dataset.open)));
$('#mobileMenu').addEventListener('click', () => $('#sidebar').classList.toggle('mobile-open'));
document.addEventListener('click', event => {
  if (window.innerWidth <= 620 && !event.target.closest('#sidebar') && !event.target.closest('#mobileMenu')) $('#sidebar').classList.remove('mobile-open');
});

const currencies = {
  US: { code: 'USD', symbol: '$', rate: 7.12, fulfillment: 4.25 },
  UK: { code: 'GBP', symbol: '£', rate: 9.05, fulfillment: 3.75 },
  DE: { code: 'EUR', symbol: '€', rate: 7.76, fulfillment: 4.10 },
  JP: { code: 'JPY', symbol: '¥', rate: 0.047, fulfillment: 420 }
};
const marketSelect = $('#market');
function updateCurrencyDefaults() {
  const currency = currencies[marketSelect.value];
  $('#currencyLabel').textContent = currency.code;
  $('#currencySymbol').textContent = currency.symbol;
  $('#fulfillmentSymbol').textContent = currency.symbol;
  $('#fulfillmentUnit').textContent = `${currency.code} / 件`;
  $('#exchangeRate').value = currency.rate;
  $('#fulfillment').value = currency.fulfillment;
  calculateProfit();
}
function value(id) { return Math.max(0, Number($(id).value) || 0); }
function formatMoney(amount, digits = 2) {
  const currency = currencies[marketSelect.value];
  return `${currency.symbol}${Number(amount).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}
function calculateProfit() {
  const price = value('#salePrice');
  const fx = Math.max(0.000001, value('#exchangeRate'));
  const result = computeProfit({
    price,
    fxCnyPerUnit: fx,
    productCostCny: value('#productCost'),
    inboundCostCny: value('#inboundCost'),
    fulfillmentFee: value('#fulfillment'),
    platformFeePercent: value('#platformFee'),
    adPercent: value('#adRate'),
    refundPercent: value('#refundRate')
  });
  $('#netProfit').textContent = formatMoney(result.netProfit);
  $('#rRevenue').textContent = formatMoney(result.revenue);
  $('#rProductCost').textContent = `− ${formatMoney(result.productAndInbound)}`;
  $('#rFee').textContent = `− ${formatMoney(result.platformFee)}`;
  $('#rFulfillment').textContent = `− ${formatMoney(result.fulfillmentFee)}`;
  $('#rAds').textContent = `− ${formatMoney(result.adsAndReturns)}`;
  $('#rNet').textContent = formatMoney(result.netProfit);
  $('#resultMargin').textContent = `净利率 ${result.marginPercent.toFixed(1)}%`;
  const status = result.marginPercent >= 20 ? '健康' : result.marginPercent >= 10 ? '可优化' : result.marginPercent >= 0 ? '偏低' : '亏损';
  $('#resultStatus').textContent = status;
  const potential = price ? (result.netProfit + price * 0.02) / price * 100 : 0;
  $('#pricingTip').textContent = result.marginPercent >= 25
    ? '当前净利率表现不错。建议持续关注广告和退货成本，保持商品利润空间。'
    : result.marginPercent >= 0
      ? `如果广告成本占比再降低 2%，净利率有机会提升至 ${potential.toFixed(1)}%。也可比较不同履约方式。`
      : '当前成本高于销售收入，建议优先检查定价、采购成本和物流履约费用。';
  const targetPrice = result.targetPriceAtMargin(25);
  const targetBox = $('#targetPrice');
  targetBox.textContent = targetPrice === null
    ? '当前佣金与营销占比过高，无法仅靠提价达到 25% 净利率目标。'
    : `达到 25% 净利率的售价约为 ${formatMoney(targetPrice)}。测算未考虑税费等其他成本。`;
  return { price, fx, fixedCost: result.productAndInbound + result.fulfillmentFee, net: result.netProfit, margin: result.marginPercent };
}
marketSelect.addEventListener('change', updateCurrencyDefaults);
$$('#view-profit input').forEach(input => input.addEventListener('input', calculateProfit));
$('#calculateButton').addEventListener('click', () => { calculateProfit(); toast('测算已更新'); });
$('#resetProfit').addEventListener('click', () => {
  $('#itemName').value = '硅胶折叠水壶'; marketSelect.value = 'US'; $('#salePrice').value = 29.99; $('#productCost').value = 42; $('#inboundCost').value = 12; $('#platformFee').value = 15; $('#adRate').value = 12; $('#refundRate').value = 3; updateCurrencyDefaults(); toast('已恢复示例参数');
});
$('#targetPriceButton').addEventListener('click', () => { $('#targetPrice').hidden = !$('#targetPrice').hidden; });
$('#copySummary').addEventListener('click', async () => {
  const result = calculateProfit();
  const summary = `${$('#itemName').value || '商品'}｜售价 ${formatMoney(result.price)}｜预估净利润 ${formatMoney(result.net)}｜净利率 ${result.margin.toFixed(1)}%`;
  try { await navigator.clipboard.writeText(summary); toast('测算摘要已复制'); }
  catch { toast(summary); }
});

const categories = [
  { name: '便携宠物饮水器', group: '宠物用品', market: '美国', icon: '♧', trend: '+32%', competition: 1, margin: 38, score: 92, note: '户外出行需求增长' },
  { name: '模块化抽屉收纳盒', group: '家居户外', market: '美国', icon: '▦', trend: '+24%', competition: 2, margin: 34, score: 87, note: '小户型收纳场景' },
  { name: '轻量旅行分装套装', group: '旅行用品', market: '英国', icon: '✈', trend: '+21%', competition: 2, margin: 31, score: 83, note: '旅行需求持续恢复' },
  { name: '可调节笔记本支架', group: '电子配件', market: '德国', icon: '⌘', trend: '+18%', competition: 3, margin: 29, score: 78, note: '居家办公常青品类' },
  { name: '可重复使用硅胶保鲜袋', group: '家居户外', market: '德国', icon: '◇', trend: '+16%', competition: 2, margin: 36, score: 77, note: '环保材质关注升温' },
  { name: '宠物车载安全带', group: '宠物用品', market: '英国', icon: '♡', trend: '+14%', competition: 1, margin: 33, score: 74, note: '宠物友好出行需求' },
  { name: '磁吸桌面理线套装', group: '电子配件', market: '美国', icon: '⌁', trend: '+12%', competition: 3, margin: 27, score: 69, note: '桌面整理细分场景' },
  { name: '压缩收纳旅行袋', group: '旅行用品', market: '德国', icon: '▱', trend: '+10%', competition: 3, margin: 30, score: 66, note: '行李空间优化需求' }
];
function renderOpportunities() {
  const category = $('#categoryFilter').value;
  const market = $('#marketFilter').value;
  const rows = categories.filter(item => (category === 'all' || item.group.startsWith(category)) && (market === 'all' || item.market === market));
  $('#opportunityRows').innerHTML = rows.map((item, i) => `<tr><td><div class="category-cell"><span class="category-icon ${['thumb-orange','thumb-blue','thumb-lilac'][i % 3]}">${item.icon}</span><span><strong>${item.name}</strong><small>${item.note}</small></span></div></td><td>${item.market}</td><td><span class="trend-up">↗ ${item.trend}</span></td><td><span class="competition ${item.competition === 1 ? 'low' : ''}">${['低','中','高'][item.competition - 1]} ${[1,2,3].map(n => `<i class="${n <= item.competition ? 'on' : ''}"></i>`).join('')}</span></td><td><span class="margin-cell">${item.margin}%</span></td><td><span class="opportunity-score"><span class="score-track"><i style="width:${item.score}%"></i></span><b class="score-text">${item.score}</b></span></td><td><button class="tiny-action" data-category="${item.name}">做利润测算</button></td></tr>`).join('') || '<tr><td colspan="7" style="padding:28px;text-align:center;color:#99a39b">没有符合筛选条件的品类</td></tr>';
  $('#opportunityCount').textContent = rows.length;
  $$('[data-category]').forEach(button => button.addEventListener('click', () => { $('#itemName').value = button.dataset.category; openView('profit'); calculateProfit(); }));
}
$('#categoryFilter').addEventListener('change', renderOpportunities);
$('#marketFilter').addEventListener('change', renderOpportunities);
renderOpportunities();
$('#exportProducts').addEventListener('click', () => {
  const csv = ['品类,类目,市场,需求趋势,竞争度,预估毛利,机会指数', ...categories.map(x => [x.name,x.group,x.market,x.trend,['','低','中','高'][x.competition],`${x.margin}%`,x.score].join(','))].join('\n');
  downloadFile('出海罗盘-选品机会.csv', '\ufeff' + csv, 'text/csv;charset=utf-8'); toast('机会清单已导出');
});

const shippingData = {
  美国: [
    { name: '国际快递', sub: '适合高价值 / 紧急补货', icon: '✈', base: 12.8, perKg: 5.2, days: '3–6 天', customs: '含清关服务', feature: '时效快 · 全程追踪 · 价格较高' },
    { name: '空运专线', sub: '适合中小批量常规补货', icon: '◈', base: 6.4, perKg: 2.5, days: '8–12 天', customs: '双清到门', feature: '时效与成本平衡 · 推荐新手尝试' },
    { name: '海运拼箱', sub: '适合大批量备货', icon: '▱', base: 2.1, perKg: 1.2, days: '25–35 天', customs: '双清到门', feature: '单位成本较低 · 需提前规划' }
  ],
  英国: [
    { name: '国际快递', sub: '适合高价值 / 紧急补货', icon: '✈', base: 13.5, perKg: 5.8, days: '3–6 天', customs: '含清关服务', feature: '时效快 · 全程追踪 · 价格较高' },
    { name: '空运专线', sub: '适合中小批量常规补货', icon: '◈', base: 6.9, perKg: 2.8, days: '7–11 天', customs: '双清到门', feature: '时效与成本平衡 · 适合稳定补货' },
    { name: '海运拼箱', sub: '适合大批量备货', icon: '▱', base: 2.4, perKg: 1.1, days: '28–38 天', customs: '双清到门', feature: '单位成本较低 · 需提前规划' }
  ],
  德国: [
    { name: '国际快递', sub: '适合高价值 / 紧急补货', icon: '✈', base: 14.2, perKg: 6.0, days: '3–7 天', customs: '含清关服务', feature: '时效快 · 全程追踪 · 价格较高' },
    { name: '空运专线', sub: '适合中小批量常规补货', icon: '◈', base: 7.4, perKg: 2.9, days: '8–13 天', customs: '双清到门', feature: '时效与成本平衡 · 注意当地合规' },
    { name: '海运拼箱', sub: '适合大批量备货', icon: '▱', base: 2.8, perKg: 1.3, days: '30–40 天', customs: '双清到门', feature: '单位成本较低 · 需提前规划' }
  ]
};
let selectedShipping = -1;
function renderShipping() {
  const market = $('#destination').value;
  const weight = Math.max(0.01, Number($('#weight').value) || 0.5);
  $('#shippingSubheading').innerHTML = `${$('#origin').value} <span>→</span> ${market}`;
  $('#shippingCards').innerHTML = shippingData[market].map((item, index) => {
    const price = item.base + item.perKg * weight;
    return `<article class="shipping-card ${index === 1 ? 'recommended' : ''} ${selectedShipping === index ? 'selected' : ''}"><div class="ship-name"><span class="ship-icon">${item.icon}</span><span><strong>${item.name}</strong><small>${item.sub}</small></span></div><div class="ship-price">$${price.toFixed(2)} <small>/ 件参考</small></div><div class="ship-meta"><span>时效 <strong>${item.days}</strong></span><span>${item.customs}</span></div><div class="ship-rule"></div><div class="ship-feature">${item.feature}</div><button class="ship-select" data-ship="${index}">${selectedShipping === index ? '✓ 已选择此方案' : '选择此方案'}</button></article>`;
  }).join('');
  $$('[data-ship]').forEach(button => button.addEventListener('click', () => { selectedShipping = Number(button.dataset.ship); renderShipping(); toast(`已选择${shippingData[market][selectedShipping].name}方案`); }));
}
$('#destination').addEventListener('change', () => { selectedShipping = -1; renderShipping(); });
$('#compareShipping').addEventListener('click', () => { renderShipping(); toast('已按重量和目的市场更新参考方案'); });
$('#weight').addEventListener('input', renderShipping);
$('#clearLogistics').addEventListener('click', () => { selectedShipping = -1; renderShipping(); toast('已清除方案选择'); });
renderShipping();
$('#chartMarket').addEventListener('click', () => toast('示例图表当前展示所有市场'));
$$('.range').forEach(button => button.addEventListener('click', () => {
  $$('.range').forEach(item => item.classList.toggle('active', item === button));
  const days = Number(button.dataset.range);
  $('#chartTotal').innerHTML = `${days === 7 ? '$12,840' : days === 30 ? '$48,290' : '$136,480'} <small>${days === 7 ? '本周' : days === 30 ? '本月' : '近 90 天'}销售额</small>`;
  toast(`已切换至近 ${days} 天示例数据`);
}));

const stockItems = [
  { name: '硅胶折叠水壶', sku: 'SKU-2048', icon: '⌂', stock: 86, daily: 12, days: 7, state: '紧急', color: 'danger' },
  { name: '磁吸理线器套装', sku: 'SKU-1832', icon: '✳', stock: 152, daily: 9, days: 17, state: '偏低', color: 'low' },
  { name: '旅行收纳压缩袋', sku: 'SKU-1706', icon: '✿', stock: 420, daily: 8, days: 52, state: '充足', color: 'safe' },
  { name: '可折叠硅胶漏斗', sku: 'SKU-1564', icon: '◒', stock: 38, daily: 7, days: 5, state: '紧急', color: 'danger' },
  { name: '可重复使用保鲜袋', sku: 'SKU-1431', icon: '◇', stock: 270, daily: 6, days: 45, state: '充足', color: 'safe' }
];
function renderStock() {
  $('#inventoryRows').innerHTML = stockItems.map(item => `<tr><td><div class="stock-product"><span class="category-icon ${item.color === 'danger' ? 'thumb-orange' : item.color === 'low' ? 'thumb-lilac' : 'thumb-blue'}">${item.icon}</span><span><strong>${item.name}</strong><small>${item.sku}</small></span></div></td><td><span class="stock-bar"><i class="${item.color}" style="width:${Math.min(100, Math.max(10, item.stock / 4))}%"></i></span>${item.stock} 件</td><td>${item.daily} 件 / 天</td><td>${item.days} 天</td><td><span class="stock-state ${item.color}">${item.state}</span></td><td><button class="tiny-action" data-replenish="${item.name}">规划补货</button></td></tr>`).join('');
  $$('[data-replenish]').forEach(button => button.addEventListener('click', () => { $('#dailySales').value = stockItems.find(x => x.name === button.dataset.replenish).daily; $('#currentStock').value = stockItems.find(x => x.name === button.dataset.replenish).stock; calculateInventory(); window.scrollTo({ top: 0, behavior: 'smooth' }); toast(`已载入 ${button.dataset.replenish} 库存数据`); }));
}
function calculateInventory() {
  const result = calculateReplenishment({
    dailySales: Math.max(0, Number($('#dailySales').value) || 0),
    currentStock: Math.max(0, Number($('#currentStock').value) || 0),
    leadTimeDays: Math.max(0, Number($('#leadTime').value) || 0),
    safetyDays: Math.max(0, Number($('#safetyDays').value) || 0)
  });
  $('#reorderQty').innerHTML = `${result.reorderQuantity.toLocaleString()} <small>件</small>`;
  $('#daysRemaining').innerHTML = `${result.daysRemaining.toFixed(1)} <small>天</small>`;
  const lead = Math.max(0, Number($('#leadTime').value) || 0);
  const safety = Math.max(0, Number($('#safetyDays').value) || 0);
  $('#stockSignal').textContent = result.daysRemaining <= lead
    ? '库存不足以覆盖补货周期'
    : result.daysRemaining <= lead + safety
      ? '接近安全库存，建议尽快下单'
      : '库存水平相对充足';
  $('#stockSignal').classList.toggle('warning-text', result.daysRemaining <= lead + safety);
  $('#orderDate').textContent = result.daysUntilOrder < 1 ? '今天' : `${Math.ceil(result.daysUntilOrder)} 天后`;
}
$$('#view-inventory input').forEach(input => input.addEventListener('input', calculateInventory));
$('#recalculateInventory').addEventListener('click', () => { calculateInventory(); toast('库存规划已更新'); });
$('#addSkuButton').addEventListener('click', () => {
  const name = prompt('输入商品名称');
  if (!name || !name.trim()) return;
  const daily = Math.max(1, Number(prompt('日均销量（件）', '5')) || 5);
  const stock = Math.max(0, Number(prompt('当前可售库存（件）', '100')) || 100);
  stockItems.unshift({ name: name.trim(), sku: `SKU-${Math.floor(1000 + Math.random() * 8999)}`, icon: '◇', stock, daily, days: Math.floor(stock / daily), state: stock / daily < 10 ? '紧急' : stock / daily < 30 ? '偏低' : '充足', color: stock / daily < 10 ? 'danger' : stock / daily < 30 ? 'low' : 'safe' });
  renderStock(); toast('商品已添加到库存概览');
});
renderStock();
calculateInventory();
calculateProfit();

$('#themeButton').addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  try { localStorage.setItem('sail-theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light'); } catch { /* Theme still works for this page session. */ }
});
try {
  if (localStorage.getItem('sail-theme') === 'dark') document.body.classList.add('dark-mode');
} catch { /* Storage may be unavailable in a restricted browser context. */ }
function downloadFile(name, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a'); link.href = url; link.download = name; link.click();
  URL.revokeObjectURL(url);
}

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
