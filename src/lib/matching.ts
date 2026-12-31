import { feedData } from '@/data/feed';
import { topics, type Topic } from './feedLab';

export const difficulties = {
  easy: { label: '쉬움', seconds: 10, count: 2, skipFrom: 11 },
  normal: { label: '보통', seconds: 7, count: 3, skipFrom: 4 },
  hard: { label: '어려움', seconds: 5, count: 4, skipFrom: 1 },
};

export type Difficulty = keyof typeof difficulties;
export const rounds = 10;

function shuffled<T>(items: readonly T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function makeRound(difficulty: Difficulty, round: number, lastPost?: string) {
  const config = difficulties[difficulty];
  const options = shuffled(topics).slice(0, config.count);
  const [target, other] = shuffled(options);
  const history = shuffled(feedData[target].posts.filter(post => post.name !== lastPost))[0];
  const choices = options.map(topic => {
    const post = shuffled(feedData[topic].posts.filter(p => p.name !== history.name))[0];
    return { topic, post };
  });
  return { history, target, choices, skip: round >= config.skipFrom ? other : null };
}

export interface MatchResult {
  score: number;
  combo: number;
  best: number;
  matches: number;
}

export const emptyResult: MatchResult = { score: 0, combo: 0, best: 0, matches: 0 };

export function mark(result: MatchResult, chosen: Topic | null, target: Topic) {
  if (chosen !== target) return { ...result, combo: 0 };
  const combo = result.combo + 1;
  const bonus = combo >= 10 ? 20 : combo >= 7 ? 15 : combo >= 5 ? 10 : combo >= 3 ? 5 : 0;
  return {
    score: result.score + 10 + bonus, combo, best: Math.max(result.best, combo), matches: result.matches + 1,
  };
}
