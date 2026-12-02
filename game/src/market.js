// market.js: daily prices, the daily order, and selling. Prices wander
// around each crop's base sell value, so the same harvest is worth more
// on some days than others — selling is a decision, not a reflex.
// Fulfilling the day's order pays a bonus on top of the sale.
import { CROPS, CROP_KEYS, HONEY_SELL, ORDER_BONUS } from './config.js';
import { pick, range } from './random.js';

export function rollPrices(random) {
  const prices = {};
  for (const key of CROP_KEYS) {
    const base = CROPS[key].sell;
    prices[key] = Math.max(1, Math.round(base * range(random, 0.8, 1.25)));
  }
  prices.honey = Math.max(1, Math.round(HONEY_SELL * range(random, 0.85, 1.2)));
  return prices;
}

export function rollOrder(random) {
  const crop = pick(random, CROP_KEYS);
  const qty = 2 + Math.floor(random() * 3); // 2..4
  return { crop, qty, sold: 0, bonus: ORDER_BONUS, done: false };
}

// Sell one unit of `key` ('honey' or a crop key). Returns the coins earned,
// or 0 when there is nothing to sell. The order fills as you sell.
export function sellOne(state, key) {
  if (key === 'honey') {
    if (state.honey <= 0) return 0;
    state.honey -= 1;
  } else {
    if ((state.harvest[key] || 0) <= 0) return 0;
    state.harvest[key] -= 1;
  }
  const price = state.prices[key] || CROPS[key]?.sell || HONEY_SELL;
  let earned = price;
  const order = state.order;
  if (order && !order.done && order.crop === key) {
    order.sold += 1;
    if (order.sold >= order.qty) {
      order.done = true;
      earned += order.bonus;
      state.orderBonusEarned = (state.orderBonusEarned || 0) + order.bonus;
    }
  }
  state.coins += earned;
  state.coinsEarned += earned;
  return earned;
}

export function orderText(order) {
  if (!order) return '—';
  const name = CROPS[order.crop].name;
  return order.done
    ? `Order done: ${order.qty} ${name} ✓ +${order.bonus}c`
    : `Order: sell ${order.qty} ${name} (${order.sold}/${order.qty}) +${order.bonus}c`;
}
