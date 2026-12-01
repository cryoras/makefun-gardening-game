import { seasons, weatherChance } from './config.js';

export function seasonAt(day) {
  return seasons[Math.min(3, Math.floor((day - 1) / 7))];
}

export function weatherAt(day, random) {
  return random() < weatherChance[seasonAt(day)] ? 'rain' : 'sun';
}
