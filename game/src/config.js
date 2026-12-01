export const W = 960;
export const H = 540;
export const G = { x: 24, y: 64, w: 624, h: 400 };
export const P = { x: 664, y: 64, w: 272, h: 400 };

export const crops = [
  ['Sunpetal', 3, 2, 8, 'Spring', '#edbd4c'],
  ['Cloud Carrot', 5, 3, 14, 'Spring', '#df8247'],
  ['Dewberry', 8, 4, 22, 'Summer', '#638db2'],
  ['Ember Pepper', 12, 5, 34, 'Autumn', '#c95d48'],
  ['Moonmelon', 20, 6, 60, 'Winter', '#a7bc76'],
].map(([name, cost, days, price, loved, color], id) => ({
  id, name, cost, days, price, loved, color,
}));

export const seasons = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const seasonColor = ['#79a66a', '#5e9d84', '#ce9360', '#90b9bd'];
export const weatherChance = { Spring: 0.25, Summer: 0.15, Autumn: 0.35, Winter: 0.2 };
export const festivalThresholds = [
  [400, 'Festival Gold'],
  [250, 'Festival Silver'],
  [120, 'Festival Bronze'],
];

export const palette = {
  paper: '#f7f0dd', ink: '#3e4938', green: '#4d7c4f', leaf: '#7fb069',
  soil: '#6b4a2f', earth: '#8a5f3c', gold: '#e9b44c', sky: '#a8d0d8',
};
