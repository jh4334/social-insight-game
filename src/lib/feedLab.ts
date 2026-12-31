import { feedData } from '@/data/feed';

export type Topic = keyof typeof feedData;
export type Rule = 'similar' | 'varied';
export const turns = 3;
export const topics: Topic[] = ['travel', 'tech', 'fashion', 'pet'];
const initial = { travel: 0, tech: 0, fashion: 0, pet: 1 };
export const seed = feedData.pet.posts[0];

// Interleave the fixed deck so ties are reproducible, even after undo.
const deck = topics.flatMap(topic =>
  feedData[topic].posts.map((post, index) => ({ ...post, topic, index, id: topic + '-' + index }))
).sort((a, b) => a.index - b.index).filter(post => post.name !== seed.name);

export type Card = typeof deck[number];
export interface Choice {
  card: Card;
  rule: Rule;
  delta: 1 | -1;
}

export function recommend(history: readonly Choice[]) {
  const votes = { ...initial };
  const seen = new Set<string>();
  for (const { card, delta } of history) {
    votes[card.topic] = Math.max(0, votes[card.topic] + delta);
    seen.add(card.id);
  }
  const sorted = deck.filter(card => !seen.has(card.id)).sort((a, b) => votes[b.topic] - votes[a.topic]);
  const similar = sorted.slice(0, 3);
  const varied = sorted.filter((card, i) => sorted.findIndex(c => c.topic === card.topic) === i).slice(0, 3);
  return { votes, similar, varied };
}

export function describe(cards: Card[]) {
  const count = new Set(cards.map(card => card.topic)).size;
  return `${count}가지 주제 · ${cards.map(c => feedData[c.topic].label).join(' → ')}`;
}
