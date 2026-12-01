import {crops} from './config.js';

export function economy() {
  return { coins: 40, score: 0, seeds: [4, 2, 1, 0, 0], harvest: [0, 0, 0, 0, 0], sold: 0 };
}

export function buySeed(account, id) {
  const crop = crops[id];
  if (!crop || account.coins < crop.cost) return false;
  account.coins -= crop.cost;
  account.seeds[id] += 1;
  return true;
}

export function sell(account, season) {
  const sales = [];
  let total = 0;
  for (let id = 0; id < crops.length; id += 1) {
    const count = account.harvest[id];
    if (!count) continue;
    const crop = crops[id];
    const price = Math.round(crop.price * (crop.loved === season ? 1.5 : 1));
    const amount = count * price;
    sales.push({ name: crop.name, count, amount });
    total += amount;
    account.harvest[id] = 0;
  }
  account.coins += total;
  account.score += total;
  account.sold = total;
  return { total, sales };
}
