export function shotName() {
  return new URLSearchParams(location.search).get('shot') || '';
}

function select(api, tool, plot, seed) {
  api.selectTool(tool);
  if (seed !== undefined) api.selectSeed(seed);
  api.selectPlot(plot);
}

function till(api, plot) {
  select(api, 1, plot);
  api.useTool(plot);
}

function plant(api, plot, seed) {
  select(api, 2, plot, seed);
  api.useTool(plot);
}

function water(api, plot) {
  select(api, 3, plot);
  api.useTool(plot);
}

function harvest(api, plot) {
  select(api, 4, plot);
  api.useTool(plot);
}

function clearWeed(api, plot) {
  select(api, 5, plot);
  api.useTool(plot);
}

function waterPlots(api, plots) {
  for (const plot of plots) water(api, plot);
}

function sleep(api) {
  // Run the same fixed simulation steps as normal play to settle old effects.
  api.waitFrames(90);
  api.endDay();
  api.waitFrames(15);
}

function plantFresh(api, plot, seed) {
  if (!api.state.plots[plot].tilled) till(api, plot);
  if (api.state.plots[plot].weed) clearWeed(api, plot);
  plant(api, plot, seed);
}

function previewGarden(api) {
  api.startPlaying();

  api.selectSeed(2);
  api.buySelectedSeed();

  plantFresh(api, 0, 0);
  plantFresh(api, 3, 2);
  waterPlots(api, [0, 3]);
  sleep(api);

  waterPlots(api, [0, 3]);
  sleep(api);

  plantFresh(api, 1, 1);
  plantFresh(api, 2, 2);
  waterPlots(api, [0, 1, 2, 3]);
  sleep(api);

  plantFresh(api, 4, 0);
  api.selectTool(3);
  api.selectPlot(4);
  // TITLE is the permitted overlay over this genuinely grown preview garden.
  api.showTitle();
}

function wateringGarden(api) {
  api.startPlaying();

  api.selectSeed(2);
  api.buySelectedSeed();

  plantFresh(api, 0, 0);
  plantFresh(api, 3, 2);
  waterPlots(api, [0, 3]);
  sleep(api);

  waterPlots(api, [0, 3]);
  sleep(api);

  plantFresh(api, 1, 1);
  waterPlots(api, [1, 3]);
  sleep(api);

  plantFresh(api, 2, 2);
  plantFresh(api, 4, 0);
  waterPlots(api, [0, 1, 2, 3, 4]);
  sleep(api);

  api.selectTool(3);
  api.selectPlot(4);
  water(api, 4);
  api.waitFrames(12);
}

function harvestGarden(api) {
  api.startPlaying();

  const firstCrops = [0, 0, 0, 0, 1, 1, 2];
  for (let plot = 0; plot < firstCrops.length; plot += 1) {
    plantFresh(api, plot, firstCrops[plot]);
  }
  waterPlots(api, firstCrops.map((_, plot) => plot));
  sleep(api);

  for (let day = 2; day <= 4; day += 1) {
    waterPlots(api, firstCrops.map((_, plot) => plot));
    sleep(api);
  }

  for (let plot = 0; plot < firstCrops.length; plot += 1) harvest(api, plot);
  sleep(api);

  api.selectSeed(0);
  for (let count = 0; count < 9; count += 1) api.buySelectedSeed();

  const secondCrops = Array.from({ length: 9 }, (_, plot) => plot);
  for (const plot of secondCrops) plantFresh(api, plot, 0);
  waterPlots(api, secondCrops);
  sleep(api);

  while (api.state.day < 12) {
    waterPlots(api, secondCrops);
    sleep(api);
  }

  for (let plot = 0; plot < 5; plot += 1) harvest(api, plot);
  api.selectTool(3);
  api.selectPlot(5);
  api.waitFrames(12);
}

export function playShot(name, api) {
  if (name === 'start') {
    previewGarden(api);
    return;
  }
  if (name === 'watering') {
    wateringGarden(api);
    return;
  }
  if (name === 'harvest') {
    harvestGarden(api);
    return;
  }
  if (name === 'festival') {
    harvestGarden(api);
    while (api.state.day < 28) {
      waterPlots(api, [5, 6, 7, 8]);
      sleep(api);
    }
    api.selectTool(3);
    api.selectPlot(5);
    api.endDay();
  }
}
