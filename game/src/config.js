// Twin Lanterns — level definitions, palettes and the difference pool.
// Every difference is a named mutation of the shared harbour scene:
// the left picture is drawn plain, the right picture with the level's
// mutations applied. Coordinates are in panel space (590 x 620).

export const PANEL_W = 590;
export const PANEL_H = 620;

// id -> where it sits in the panel, click radius, and what changed.
// The label is shown in the found-list once a player spots it.
export const DIFFERENCES = {
  lighthouseStripe: { x: 82, y: 319, r: 44, label: 'Lighthouse stripe turned teal' },
  lighthouseLamp:   { x: 82, y: 196, r: 38, label: 'Lighthouse lamp went dark' },
  sailFlag:         { x: 318, y: 356, r: 36, label: 'Pennant missing from the sail' },
  sailPatch:        { x: 324, y: 409, r: 40, label: 'Sail patch changed colour' },
  catMissing:       { x: 330, y: 566, r: 40, label: 'The harbour cat wandered off' },
  signText:         { x: 452, y: 470, r: 42, label: 'Tea sign now reads SEA' },
  lanternColour:    { x: 215, y: 106, r: 36, label: 'One lantern burns green' },
  windowDark:       { x: 152, y: 483, r: 36, label: 'A lit window went dark' },
  birdMissing:      { x: 392, y: 120, r: 38, label: 'One gull flew away' },
  applesGreen:      { x: 129, y: 548, r: 40, label: 'Apples turned green' },
  barrelMissing:    { x: 540, y: 540, r: 40, label: 'A barrel rolled away' },
  awningStripe:     { x: 452, y: 512, r: 44, label: 'Awning stripes swapped' },
  sunSize:          { x: 492, y: 92, r: 46, label: 'The sun shrank' },
  flowerColour:     { x: 238, y: 572, r: 36, label: 'Window-box flowers changed' },
  chimneySmoke:     { x: 300, y: 372, r: 40, label: 'Chimney smoke stopped' },
  clockHands:       { x: 452, y: 420, r: 38, label: 'The gable clock tells another time' },
};

export const LEVELS = [
  {
    name: 'Harbour Morning',
    timeLimit: 150,
    hints: 3,
    palette: {
      skyTop: '#7ec8e3', skyBottom: '#fdf3d8', sea: '#3d8fa8', seaDeep: '#2c6e86',
      hill: '#6fa287', hillFar: '#9dbfa8', boardwalk: '#b08968', plank: '#96755a',
      roof: '#c65d3b', wall: '#f6e7c8', wallAlt: '#f2d5a7', sun: '#ffd93b',
      night: false, snow: false, stars: false,
    },
    differences: [
      'lighthouseStripe', 'sailFlag', 'catMissing', 'signText',
      'lanternColour', 'windowDark', 'birdMissing', 'applesGreen',
    ],
  },
  {
    name: 'Lantern Night',
    timeLimit: 180,
    hints: 3,
    palette: {
      skyTop: '#1d2a52', skyBottom: '#4a3a6b', sea: '#23486b', seaDeep: '#173350',
      hill: '#2e4a4a', hillFar: '#3d5c5c', boardwalk: '#7a5c44', plank: '#644a36',
      roof: '#8e3b2c', wall: '#e8d3ac', wallAlt: '#dcc096', sun: '#f4f1de',
      night: true, snow: false, stars: true,
    },
    differences: [
      'lighthouseLamp', 'sailPatch', 'signText', 'lanternColour', 'windowDark',
      'barrelMissing', 'awningStripe', 'flowerColour', 'chimneySmoke', 'clockHands',
    ],
  },
  {
    name: 'Snowy Quay',
    timeLimit: 210,
    hints: 4,
    palette: {
      skyTop: '#a8c6dd', skyBottom: '#eef4f8', sea: '#5b84a0', seaDeep: '#42667f',
      hill: '#cfdde6', hillFar: '#e2ecf2', boardwalk: '#9a7d63', plank: '#82674f',
      roof: '#a84a38', wall: '#f3e5cb', wallAlt: '#ecd9b4', sun: '#ffe9a8',
      night: false, snow: true, stars: false,
    },
    differences: [
      'lighthouseStripe', 'lighthouseLamp', 'sailFlag', 'catMissing', 'lanternColour',
      'birdMissing', 'applesGreen', 'barrelMissing', 'sunSize', 'flowerColour',
      'chimneySmoke', 'clockHands',
    ],
  },
];

export const SCORE = {
  findBase: 100,
  streakBonus: 25,
  hintPenalty: 50,
  wrongSeconds: 5,
  timeBonusPerSecond: 2,
};
