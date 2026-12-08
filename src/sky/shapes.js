// Five asterisms drawn on a 1600x1000 chart. `portrait` is the constellation's center on a 900x1300 chart,
// used only to order constellations into rows on tall screens. Stars are [x, y, magnitude-radius].
const arc = [200, 225, 250, 270, 290, 315, 340].map((a, i) => {
  const r = (a * Math.PI) / 180;
  return [1300 + 130 * Math.cos(r), 740 - 130 * Math.sin(r), i === 3 ? 3.4 : 2.2];
});

export const SHAPES = [
  { id: 'contributions', name: 'Contributions', key: '1', sub: '0 merged upstream PRs',
    portrait: [250, 200],
    stars: [[820, 230, 2.2], [720, 300, 3.4], [930, 320, 3.0], [790, 480, 2.6], [830, 470, 2.6], [870, 460, 2.6], [740, 640, 3.2], [950, 620, 2.8]],
    lines: [[0, 1], [0, 2], [1, 3], [2, 5], [3, 4], [4, 5], [3, 6], [5, 7]] },
  { id: 'hackweek', name: 'Hack Week', key: '2', sub: 'openSUSE Hack Week 26',
    portrait: [250, 950],
    stars: [[1130, 170, 2.6], [1215, 250, 2.2], [1300, 195, 3.0], [1385, 265, 2.2], [1470, 180, 2.6]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  { id: 'projects', name: 'Projects', key: '3', sub: '0 selected builds',
    portrait: [450, 500],
    stars: [[170, 210, 2.4], [270, 190, 2.4], [360, 225, 2.6], [440, 275, 2.4], [455, 375, 2.8], [590, 395, 3.0], [615, 290, 3.0]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
  { id: 'skills', name: 'Skills', key: '4', sub: '0 groups',
    portrait: [650, 200],
    stars: [[260, 640, 3.6], [320, 720, 2.2], [395, 708, 2.2], [415, 800, 2.0], [340, 815, 2.0]],
    lines: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [4, 1]] },
  { id: 'contact', name: 'Contact', key: '5', sub: 'Say hello',
    portrait: [650, 950],
    stars: arc,
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]] },
];
