import { expect, it } from 'vitest';
import { recommend, seed, turns, type Choice } from '@/lib/feedLab';

it('choosing less or more of the same post leads to different next recommendations', () => {
  const first = recommend([]);
  const card = first.similar[0];
  const like = recommend([{ card, rule: 'similar', delta: 1 }]);
  const skip = recommend([{ card, rule: 'similar', delta: -1 }]);
  expect(first.votes.pet).toBe(1);
  expect(like.votes.pet).toBe(2);
  expect(skip.votes.pet).toBe(0);
  expect(like.similar.map(c => c.topic)).toEqual(['pet', 'pet', 'pet']);
  expect(skip.similar.map(c => c.topic)).toEqual(['travel', 'tech', 'fashion']);
  expect(recommend([])).toEqual(first);
});

it('removes a skipped post even when the vote count is already zero', () => {
  const card = recommend([]).varied[1];
  const next = recommend([{ card, rule: 'varied', delta: -1 }]);
  expect(next.votes[card.topic]).toBe(0);
  expect(next.varied).not.toContainEqual(card);
});

it('keeps one topic vs three for identical choices after three consecutive likes', () => {
  const history: Choice[] = [];
  for (let i = 0; i < turns; i++) {
    history.push({ card: recommend(history).similar[0], rule: 'similar', delta: 1 });
  }
  const { votes, similar, varied } = recommend(history);
  expect(votes.pet).toBe(4);
  expect(similar.map(c => c.topic)).toEqual(['pet', 'pet', 'pet']);
  expect(varied.map(c => c.topic)).toEqual(['pet', 'travel', 'tech']);
});

it('has three fresh slots for every possible three-turn path including rule switches', () => {
  let paths = 0;
  function walk(history: Choice[]) {
    const feeds = recommend(history);
    const seen = new Set([seed.name, ...history.map(h => h.card.name)]);
    expect(new Set(feeds.varied.map(c => c.topic)).size).toBe(3);
    for (const rule of ['similar', 'varied'] as const) {
      const cards = feeds[rule];
      expect(new Set(cards.map(c => c.id)).size).toBe(3);
      expect(cards.some(c => seen.has(c.name))).toBe(false);
      if (history.length < turns) {
        for (const card of cards) {
          walk([...history, { card, rule, delta: 1 }]);
          walk([...history, { card, rule, delta: -1 }]);
        }
      }
    }
    if (history.length === turns) paths++;
  }
  walk([]);
  expect(paths).toBe(1728);
});
