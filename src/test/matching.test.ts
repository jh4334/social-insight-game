import { expect, it, vi } from 'vitest';
import { difficulties, emptyResult, makeRound, mark, rounds } from '@/lib/matching';

it('draws distinct topics and one match without retry loops, even with constant randomness', () => {
  const random = vi.spyOn(Math, 'random').mockReturnValue(0);
  try {
    for (const level of ['easy', 'normal', 'hard'] as const) {
      let last: string | undefined;
      for (let round = 1; round <= rounds; round++) {
        const { target, history, choices, skip } = makeRound(level, round, last);
        expect(history.name).not.toBe(last);
        expect(choices.some(c => c.post.name === history.name)).toBe(false);
        expect(new Set(choices.map(c => c.topic)).size).toBe(difficulties[level].count);
        expect(choices.filter(c => c.topic === target)).toHaveLength(1);
        expect(!!skip).toBe(round >= difficulties[level].skipFrom);
        if (skip) {
          expect(skip).not.toBe(target);
          expect(choices.some(c => c.topic === skip)).toBe(true);
        }
        last = history.name;
      }
    }
  } finally {
    random.mockRestore();
  }
});

it('includes the final round bonus and resets only the streak for a miss or timeout', () => {
  let result = emptyResult;
  for (let i = 0; i < 10; i++) result = mark(result, 'pet', 'pet');
  expect(result).toEqual({ score: 195, best: 10, combo: 10, matches: 10 });
  expect(mark(result, 'tech', 'pet')).toEqual({ ...result, combo: 0 });
  expect(mark(result, null, 'pet')).toEqual({ ...result, combo: 0 });
});
