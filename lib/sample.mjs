// Invented example: a short school-science question, three invented answers, four invented markers.
const lines = [
  { id: 'l1', name: 'Correct science', max: 4, text: 'States what happens to the ice and explains it using heat transfer.' },
  { id: 'l2', name: 'Use of evidence', max: 4, text: 'Uses evidence well to support the answer.' },
  { id: 'l3', name: 'Clear writing', max: 2, text: 'Sentences are complete and can be understood on first reading.' },
];
const answers = [
  { id: 'a1', label: 'A', text: 'The metal tray melts the ice first. Metal is a good conductor, so heat from the room moves into the ice quickly. The wood is a poor conductor.' },
  { id: 'a2', label: 'B', text: 'Ice on metal melts faster. I tried it at home: after 5 minutes the cube on the steel spoon was half gone and the one on the wooden board was nearly whole.' },
  { id: 'a3', label: 'C', text: 'The wooden one melts first because wood feels warmer than metal when you touch it, so it has more heat to give to the ice.' },
];
const mk = (name, ...rows) => ({ name, scores: Object.fromEntries(rows.map((r, i) => [`a${i + 1}`, { l1: r[0], l2: r[1], l3: r[2] }])) });
const marks = [
  mk('NR', [4, 4, 2], [2, 4, 2], [1, 1, 2]),
  mk('TA', [4, 2, 2], [3, 3, 2], [1, 2, 2]),
  mk('MK', [4, 3, 2], [2, 2, 2], [0, 0, 2]),
  mk('SL', [3, 1, 2], [2, 4, 1], [1, 2, 2]),
];
const only = (name, a, b, c) => ({ name, scores: { a1: { l2: a }, a2: { l2: b }, a3: { l2: c } } });
const marks2 = [only('NR', 2, 4, 1), only('TA', 2, 4, 1), only('MK', 2, 4, 0), only('SL', 2, 3, 1)];
const suggestion = {
  reason: '"Well" is not defined. Some markers gave full marks for naming a science idea, others only for an observation.',
  wording: 'Supports the claim with evidence:\n0 = no evidence, or evidence that is wrong\n1 = an everyday feeling or opinion only\n2 = a correct science idea, with no observation\n3 = an observation, but not linked to the claim\n4 = an observation or measurement, linked to the claim',
};
export const demo = { title: 'An ice cube sits on a metal tray and another on a wooden board. Which melts first, and why?', lines, answers, marks, marks2, suggestion };
