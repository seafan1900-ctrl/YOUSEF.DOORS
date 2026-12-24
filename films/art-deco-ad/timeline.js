// One timeline for picture and sound. 120 bpm, bar = 2 s, 15 bars.
export const DUR = 30;
export const T = {
  knocks: [.5, 1, 1.5], open: [4, 6, 7.5], arrive: [5.8, 7.4, 9],
  wall: 9, count: [10, 11], shut: 11.7, clang: 12,
  bolts: [12.5, 13, 13.5], unlock: 14.75, sizes: [15.5, 16, 16.5],
  home: 18, split: 20, dark: 21.55, clunk: 22,
  knocks2: [22.5, 23], turn: 23.5, last: 24, name: 25,
};
export const EV = [
  ...T.knocks.map((t, i) => ({ t, type: 'knock', i })), ...T.open.map((t, i) => ({ t, type: 'door', i })),
  { t: T.wall, type: 'lights' }, { t: T.count[0], type: 'count' }, { t: T.count[1], type: 'plaque' },
  { t: T.shut, type: 'shut' }, { t: T.clang, type: 'clang' }, ...T.bolts.map((t, i) => ({ t, type: 'bolt', i })),
  { t: T.unlock, type: 'unlock' }, ...T.sizes.map((t, i) => ({ t, type: 'size', i })), { t: T.home, type: 'home' }, { t: T.split, type: 'split' },
  { t: T.dark, type: 'shut' }, { t: T.clunk, type: 'clunk' }, ...T.knocks2.map((t, i) => ({ t, type: 'knock', i })),
  { t: T.turn, type: 'turn' }, { t: T.last, type: 'last' }, { t: T.name, type: 'name' },
].sort((a, b) => a.t - b.t);
