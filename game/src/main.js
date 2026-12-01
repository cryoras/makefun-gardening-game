import { crops, festivalThresholds } from './config.js';
import { mulberry32 } from './random.js';
import { garden } from './garden.js';
import { advance } from './crops.js';
import { buySeed, economy, sell } from './economy.js';
import { seasonAt, weatherAt } from './seasons.js';
import { audio } from './audio.js';
import { countParticles, harvestBurst, rainDrop, sparkle, splash, updateParticles } from './particles.js';
import { render } from './render.js';
import { pointer } from './input.js';
import { shotName } from './shots.js';

const canvas = document.querySelector('canvas');
const context = canvas.getContext('2d');
const seed = Number(new URLSearchParams(location.search).get('seed') || 7331) >>> 0;
const sound = audio();
const stepSize = 1 / 60;
let random = mulberry32(seed);
let state;
let accumulator = 0;
let lastFrame = null;

function ratingFor(score) {
  return festivalThresholds.find(([minimum]) => score >= minimum)?.[1] ?? 'Sproutling';
}

function makeCrop(id, stage) {
  return { id, stage, dry: 0, withered: false, loved: crops[id].loved };
}

function resetRun() {
  random = mulberry32(seed);
  state = {
    mode: 'TITLE', day: 1, season: 'Spring', energy: 30, tool: 3, seed: 0,
    cursor: 0, plots: garden(), e: economy(), reason: 'Welcome to your hillside garden',
    weather: 'sun', weatherByDay: Array(28).fill(null), harvested: 0, best: '',
    harvestByCrop: Array(crops.length).fill(0), particles: [], tick: 0,
    rainTimer: 0, sparkleTimer: 0.3, banner: '', bannerTime: 0, showInfo: false,
    shotScene: false,
  };
  state.weather = weatherAt(1, random);
  state.weatherByDay[0] = state.weather;
  if (state.weather === 'rain') {
    for (const plot of state.plots) plot.wet = plot.tilled;
  }
  draw();
}

function setShotWeather(day, complete = false) {
  random = mulberry32(seed);
  state.weatherByDay.fill(null);
  const lastDay = complete ? 28 : day;
  for (let current = 1; current <= lastDay; current += 1) {
    state.weatherByDay[current - 1] = weatherAt(current, random);
  }
  state.weather = state.weatherByDay[day - 1];
  if (state.weather === 'rain') {
    for (const plot of state.plots) if (plot.tilled) plot.wet = true;
  }
}

function beginShot() {
  const name = shotName();
  if (!name) return;
  resetRun();
  state.shotScene = true;
  if (name === 'start') {
    for (let index = 0; index < 5; index += 1) {
      state.plots[index].tilled = true;
      state.plots[index].crop = makeCrop(0, index);
    }
    state.reason = 'Welcome to your hillside garden';
    return;
  }

  state.mode = 'PLAYING';
  state.tool = 3;
  state.day = name === 'watering' ? 5 : name === 'harvest' ? 12 : 28;
  state.season = seasonAt(state.day);
  setShotWeather(state.day, name === 'festival');

  if (name === 'watering') {
    for (let index = 0; index < 9; index += 1) {
      const plot = state.plots[index];
      plot.tilled = true;
      plot.wet = true;
      plot.crop = makeCrop(index % 3, index % 4);
    }
    state.cursor = 4;
    state.reason = 'Watered: droplets catch the morning light';
    splash(state.particles, 32 + 4 * 104 + 48, 72 + 55, random);
    if (state.weather === 'rain') {
      for (let index = 0; index < 24; index += 1) rainDrop(state.particles, random);
    }
    return;
  }

  for (let index = 0; index < 8; index += 1) {
    const plot = state.plots[index];
    plot.tilled = true;
    plot.crop = makeCrop(index % 3, index < 6 ? 4 : index - 4);
    if (plot.crop.stage === 4) sparkle(state.particles, 80 + index % 6 * 104, 115, random);
  }
  state.e.coins = 95;
  state.e.score = 150;
  state.e.harvest = [2, 2, 1, 0, 0];
  state.harvested = 7;
  state.harvestByCrop = [3, 2, 2, 0, 0];
  state.best = 'Sunpetal';
  state.reason = 'Harvest ready for the festival';
  if (name === 'festival') {
    state.mode = 'FESTIVAL';
    state.rating = ratingFor(state.e.score);
    state.cursor = 4;
  }
}

function useTool(index) {
  if (state.mode !== 'PLAYING') return;
  if (state.energy <= 0) {
    state.reason = 'Out of energy, end the day';
    sound.play('error', random);
    return;
  }
  const plot = state.plots[index];
  const x = 32 + index % 6 * 104 + 48;
  const y = 72 + Math.floor(index / 6) * 100 + 55;

  if (state.tool === 1) {
    if (plot.tilled) {
      state.reason = 'Soil is already tilled';
      sound.play('error', random);
      return;
    }
    plot.tilled = true;
    state.energy -= 1;
    state.reason = 'Soil tilled';
  } else if (state.tool === 2) {
    if (!plot.tilled) state.reason = 'Needs tilled soil first';
    else if (plot.weed || plot.crop) state.reason = 'Plot is occupied';
    else if (state.e.seeds[state.seed] < 1) state.reason = 'No seed in inventory';
    else if (state.e.coins < crops[state.seed].cost) state.reason = 'Not enough coins';
    else {
      plot.crop = makeCrop(state.seed, 0);
      state.e.seeds[state.seed] -= 1;
      state.e.coins -= crops[state.seed].cost;
      state.energy -= 1;
      state.reason = `Planted ${crops[state.seed].name}`;
      sound.play('plant', random);
      return;
    }
    sound.play('error', random);
  } else if (state.tool === 3) {
    if (!plot.tilled) {
      state.reason = 'Needs tilled soil first';
      sound.play('error', random);
      return;
    }
    plot.wet = true;
    state.energy -= 1;
    state.reason = 'Watered';
    splash(state.particles, x, y, random);
    sound.play('water', random);
  } else if (state.tool === 4) {
    if (plot.crop?.stage !== 4 || plot.crop.withered) {
      state.reason = 'Not ripe yet';
      sound.play('error', random);
      return;
    }
    const crop = plot.crop;
    state.e.harvest[crop.id] += 1;
    state.harvestByCrop[crop.id] += 1;
    state.harvested += 1;
    if (state.harvestByCrop[crop.id] > Math.max(0, ...state.harvestByCrop.filter((_, id) => id !== crop.id))) {
      state.best = crops[crop.id].name;
    }
    plot.crop = null;
    state.energy -= 1;
    state.reason = `Harvested ${crops[crop.id].name} +${crops[crop.id].price}`;
    harvestBurst(state.particles, x, y, random);
    sound.play('harvest', random);
  } else if (state.tool === 5) {
    if (!plot.weed && !plot.crop?.withered) {
      state.reason = 'Nothing to clear';
      return;
    }
    const foundWeed = plot.weed;
    plot.weed = false;
    if (plot.crop?.withered) plot.crop = null;
    state.energy -= 1;
    state.reason = foundWeed ? 'Weed cleared' : 'Withered crop cleared';
    if (foundWeed && random() < 0.25) {
      const bonus = Math.floor(random() * crops.length);
      state.e.seeds[bonus] += 1;
      state.reason = `Weed cleared, found ${crops[bonus].name} seed`;
    }
    sound.play('weed', random);
  }
}

function buySelectedSeed() {
  if (!buySeed(state.e, state.seed)) {
    state.reason = 'Not enough coins';
    sound.play('error', random);
    return;
  }
  state.reason = `Bought ${crops[state.seed].name} seed`;
  sound.play('coin', random);
}

function festival() {
  state.mode = 'FESTIVAL';
  state.rating = ratingFor(state.e.score);
  state.reason = 'The Harvest Festival has begun';
  sound.play('festival', random);
}

function endDay() {
  if (state.mode !== 'PLAYING') return;
  if (state.day === 28) {
    festival();
    return;
  }

  sound.play('day', random);
  let grown = 0;
  for (const plot of state.plots) {
    if (plot.crop && !plot.crop.withered) {
      if (plot.wet) grown += advance(plot.crop, state.season, true);
      else {
        plot.crop.dry += 1;
        if (plot.crop.dry >= 2) plot.crop.withered = true;
      }
    }
    plot.wet = false;
  }

  const weedable = state.plots.filter((plot) => plot.tilled && !plot.crop && !plot.weed);
  const weeds = Math.min(weedable.length, Math.floor(random() * 3));
  for (let count = 0; count < weeds; count += 1) {
    const index = Math.floor(random() * weedable.length);
    weedable.splice(index, 1)[0].weed = true;
  }

  const oldSeason = state.season;
  state.day += 1;
  state.season = seasonAt(state.day);
  const sale = sell(state.e, state.season);
  state.energy = 30;
  state.weather = weatherAt(state.day, random);
  state.weatherByDay[state.day - 1] = state.weather;
  if (state.weather === 'rain') {
    for (const plot of state.plots) if (plot.tilled) plot.wet = true;
    state.rainTimer = 0;
  }

  const saleText = sale.sales.map((item) => `Sold ${item.count} ${item.name} for ${item.amount} coins`).join(', ');
  state.reason = `Day ${state.day}, ${state.season}. ${grown} growth${weeds ? `, ${weeds} weed${weeds === 1 ? '' : 's'}` : ''}${saleText ? `. ${saleText}` : ''}`;
  if (oldSeason !== state.season) {
    const loved = crops.find((crop) => crop.loved === state.season);
    state.banner = `${state.season} has arrived: ${loved.name} grows fast and sells for more`;
    state.bannerTime = 3.5;
    state.reason = state.banner;
    sound.play('season', random);
  }
}

function step(dt) {
  if (state.shotScene) return;
  state.tick += dt;
  state.bannerTime = Math.max(0, state.bannerTime - dt);
  updateParticles(state.particles, dt);
  sound.update(dt, state.season, random);

  if (state.mode === 'PLAYING' && state.weather === 'rain') {
    state.rainTimer -= dt;
    while (state.rainTimer <= 0) {
      rainDrop(state.particles, random);
      state.rainTimer += 0.075;
    }
  }
  state.sparkleTimer -= dt;
  if (state.sparkleTimer <= 0) {
    const ripe = state.plots.flatMap((plot, index) => plot.crop?.stage === 4 && !plot.crop.withered ? [index] : []);
    if (ripe.length) {
      const index = ripe[Math.floor(random() * ripe.length)];
      sparkle(state.particles, 32 + index % 6 * 104 + 48, 72 + Math.floor(index / 6) * 100 + 45, random);
    }
    state.sparkleTimer = 0.4 + random() * 0.5;
  }
}

function draw() {
  render(context, state);
}

function plotFromPointer(event) {
  const position = pointer(canvas, event);
  const column = Math.floor((position.x - 32) / 104);
  const row = Math.floor((position.y - 72) / 100);
  if (column >= 0 && column < 6 && row >= 0 && row < 4) {
    const index = row * 6 + column;
    const x = 32 + column * 104;
    const y = 72 + row * 100;
    if (position.x <= x + 96 && position.y <= y + 92) {
      state.cursor = index;
      state.showInfo = true;
    }
  } else {
    state.showInfo = false;
  }
  return position;
}

function toggleMute() {
  const muted = sound.toggleMute();
  state.muted = muted;
  state.reason = muted ? 'Sound muted' : 'Sound on';
}

canvas.addEventListener('pointermove', (event) => {
  plotFromPointer(event);
  draw();
});

canvas.addEventListener('pointerdown', (event) => {
  sound.unlock();
  const position = plotFromPointer(event);
  if (state.mode === 'TITLE') {
    state.mode = 'PLAYING';
    state.reason = 'Day 1, Spring. A new morning.';
    draw();
    return;
  }
  if (state.mode !== 'PLAYING') return;

  if (position.y >= 472) {
    if (position.x < 450 && position.x >= 30) state.tool = Math.floor((position.x - 30) / 84) + 1;
    else if (position.x >= 480 && position.x < 660) endDay();
    else if (position.x >= 800) toggleMute();
    draw();
    return;
  }

  if (position.x >= 664 && position.x <= 936 && position.y >= 272 && position.y < 364) {
    const id = Math.max(0, Math.min(crops.length - 1, Math.floor((position.y - 272) / 18)));
    state.seed = id;
    buySelectedSeed();
    draw();
    return;
  }

  useTool(state.cursor);
  draw();
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(key)) event.preventDefault();
  sound.unlock();

  if (key === 'm') {
    toggleMute();
  } else if (state.mode === 'TITLE' && (key === ' ' || key === 'enter')) {
    state.mode = 'PLAYING';
    state.reason = 'Day 1, Spring. A new morning.';
  } else if (key === 'r') {
    resetRun();
    state.mode = 'PLAYING';
  } else if (state.mode === 'FESTIVAL' && key === 't') {
    resetRun();
  } else if (state.mode === 'PLAYING' && (key === 'p' || key === 'escape')) {
    state.mode = 'PAUSED';
  } else if (state.mode === 'PAUSED' && (key === 'p' || key === 'escape')) {
    state.mode = 'PLAYING';
  } else if (state.mode === 'PLAYING') {
    if (key === 'n') endDay();
    else if ('12345'.includes(key)) state.tool = Number(key);
    else if (key === 'q') state.seed = (state.seed + 1) % crops.length;
    else if (key === 'b') buySelectedSeed();
    else if (key === ' ' || key === 'enter') useTool(state.cursor);
    else if (key === 'arrowleft' || key === 'a') state.cursor = Math.max(0, state.cursor - 1);
    else if (key === 'arrowright' || key === 'd') state.cursor = Math.min(23, state.cursor + 1);
    else if (key === 'arrowup' || key === 'w') state.cursor = Math.max(0, state.cursor - 6);
    else if (key === 'arrowdown' || key === 's') state.cursor = Math.min(23, state.cursor + 6);
  }
  draw();
});

window.render_game_to_text = () => {
  const plot = state.plots[state.cursor];
  return JSON.stringify({
    coordinates: 'logical 960x540, origin top-left, x right, y down',
    simulationTime: Number(state.tick.toFixed(6)),
    mode: state.mode,
    day: state.day,
    season: state.season,
    weather: state.weather,
    knownWeatherDays: state.weatherByDay.filter(Boolean).length,
    coins: state.e.coins,
    energy: state.energy,
    score: state.e.score,
    selectedTool: state.tool,
    selectedSeed: crops[state.seed].name,
    muted: sound.muted,
    soundUnlocked: sound.unlocked,
    cursorPlot: state.cursor,
    cursorPlotState: { tilled: plot.tilled, wet: plot.wet, cropStage: plot.crop?.stage ?? null, weed: plot.weed },
    plotCounts: {
      tilled: state.plots.filter((item) => item.tilled).length,
      dry: state.plots.filter((item) => item.tilled && !item.wet).length,
      wet: state.plots.filter((item) => item.wet).length,
    },
    cropCounts: [0, 1, 2, 3, 4].map((stage) => state.plots.filter((item) => item.crop?.stage === stage).length),
    withered: state.plots.filter((item) => item.crop?.withered).length,
    seeds: state.e.seeds,
    harvest: state.e.harvest,
    harvested: state.harvested,
    bestCrop: state.best,
    rating: state.rating ?? null,
    particleCounts: {
      total: countParticles(state.particles),
      splash: countParticles(state.particles, 'splash'),
      sparkle: countParticles(state.particles, 'sparkle'),
      rain: countParticles(state.particles, 'rain'),
      burst: countParticles(state.particles, 'burst'),
    },
    reason: state.reason,
  });
};

window.advanceTime = (milliseconds) => {
  accumulator += Math.max(0, Number(milliseconds) || 0) / 1000;
  let substeps = 0;
  while (accumulator >= stepSize && substeps < 5) {
    step(stepSize);
    accumulator -= stepSize;
    substeps += 1;
  }
  if (substeps === 5 && accumulator >= stepSize) accumulator = 0;
  draw();
};

function frame(timestamp) {
  if (lastFrame !== null) {
    accumulator += Math.max(0, timestamp - lastFrame) / 1000;
    let substeps = 0;
    while (accumulator >= stepSize && substeps < 5) {
      step(stepSize);
      accumulator -= stepSize;
      substeps += 1;
    }
    if (substeps === 5 && accumulator >= stepSize) accumulator = 0;
  }
  lastFrame = timestamp;
  draw();
  requestAnimationFrame(frame);
}

resetRun();
beginShot();
draw();
window.__shotReady = true;
requestAnimationFrame(frame);
