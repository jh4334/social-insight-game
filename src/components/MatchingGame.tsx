import { useEffect, useRef, useState } from 'react';
import { feedData } from '@/data/feed';
import type { Topic } from '@/lib/feedLab';
import { difficulties, emptyResult, makeRound, mark, rounds, type Difficulty, type MatchResult } from '@/lib/matching';

interface Props {
  difficulty: Difficulty;
  timed: boolean;
  onExit: () => void;
  onFinish: (result: MatchResult) => void;
}

export default function MatchingGame({ difficulty, timed, onExit, onFinish }: Props) {
  const config = difficulties[difficulty];
  const [round, setRound] = useState(1);
  const [question, setQuestion] = useState(() => makeRound(difficulty, 1));
  const [result, setResult] = useState(emptyResult);
  const [chosen, setChosen] = useState<Topic | null>();
  const [remaining, setRemaining] = useState<number>(config.seconds);
  const [hint, setHint] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLHeadingElement>(null);
  const answered = chosen !== undefined;
  const { history, choices, target, skip } = question;
  const correct = choices.find(c => c.topic === target)!;
  const updated = answered ? mark(result, chosen, target) : result;

  useEffect(() => {
    (answered ? feedback : heading).current?.focus();
  }, [answered, round]);

  useEffect(() => {
    if (!timed || answered) return;
    const id = window.setTimeout(() => {
      if (remaining === 1) setChosen(null);
      setRemaining(remaining - 1);
    }, 1000);
    return () => window.clearTimeout(id);
  }, [timed, answered, remaining]);

  function next() {
    if (!answered) return;
    if (round === rounds) return onFinish(updated);
    setRound(round + 1);
    setResult(updated);
    setQuestion(makeRound(difficulty, round + 1, history.name));
    setChosen(undefined);
    setRemaining(config.seconds);
    setHint(false);
  }

  return (
    <main className="max-w-md mx-auto p-4">
      <div className="flex justify-between items-center gap-2">
        <h1 ref={heading} tabIndex={-1} className="text-xl font-black">같은 주제 찾기 · {round}/{rounds}</h1>
        <button onClick={onExit} className="text-primary font-bold text-sm py-3">첫 화면</button>
      </div>
      <p className="text-sm text-muted-foreground mb-3">
        {config.label} · {timed ? `남은 시간 ${remaining}초` : '시간 제한 없음'} · 게임 {updated.score}점 · {updated.combo}연속
      </p>
      <section className="rounded-xl bg-white border shadow-sm p-4">
        <h2 className="font-bold mb-2">가상 친구가 좋아요를 누른 글</h2>
        <div className={`rounded-lg grid place-items-center text-5xl py-5 ${feedData[target].profileColor}`} aria-hidden>{history.icon}</div>
        <p className="mt-2 font-bold">{history.name}</p>
        <p className="text-primary text-sm">{history.tags}</p>
        {skip && (
          <>
            <button onClick={() => setHint(!hint)} aria-expanded={hint} className="mt-2 bg-muted rounded-lg py-3 px-4 text-sm font-semibold">
              {hint ? '힌트 닫기' : '힌트 보기'}
            </button>
            {hint && <p className="text-sm mt-2">이번에는 {feedData[skip].label} 주제를 건너뛰어요.</p>}
          </>
        )}
      </section>
      <h2 className="font-bold my-3">같은 주제로 묶은 글을 하나 찾으세요.</h2>
      <div className="grid gap-2">
        {choices.map(({ topic, post }) => (
          <button key={topic} disabled={answered} onClick={() => setChosen(topic)}
            className={`flex gap-3 items-center text-left p-3 bg-white rounded-xl border-2 enabled:hover:border-primary
            ${answered && topic === target ? 'border-emerald-700' : 'border-border'}`}>
            <span aria-hidden className="text-2xl">{post.icon}</span>
            <span className="flex-1 text-sm">
              <b>{post.name}</b><span className="block text-muted-foreground">{post.tags}</span>
              {answered && <span className="font-bold">{topic === chosen && '내 선택 · '}{feedData[topic].label}</span>}
            </span>
            {answered && topic === target && <span className="font-bold text-sm text-emerald-800">같은 주제</span>}
          </button>
        ))}
      </div>
      {answered && (
        <section className="bg-blue-50 rounded-xl mt-3 p-4">
          <h2 ref={feedback} tabIndex={-1} className="text-primary font-bold">
            {chosen === null ? '시간이 다 됐어요' : chosen === target ? `같은 주제예요! +${updated.score - result.score}점` : '다른 주제를 골랐어요'}
          </h2>
          <p className="text-sm my-2">‘{history.name}’과 ‘{correct.post.name}’은 게임에서 {feedData[target].label} 주제로 묶었어요. 실제로 어떤 글을 더 좋아할지는 알 수 없어요.</p>
          <button onClick={next} className="w-full py-3 rounded-lg bg-primary font-bold text-white">
            {round === rounds ? '게임 기록 보기' : '다음 문제'}
          </button>
        </section>
      )}
    </main>
  );
}
