import { useEffect, useRef, useState } from 'react';
import { Heart, MinusCircle, Undo2 } from 'lucide-react';
import { feedData } from '@/data/feed';
import { describe, recommend, seed, topics, turns, type Choice, type Rule } from '@/lib/feedLab';

const rules = { similar: '표가 많은 순', varied: '골고루' };

export default function FeedLab({ onExit }: { onExit: () => void }) {
  const [history, setHistory] = useState<Choice[]>([]);
  const [rule, setRule] = useState<Rule>('similar');
  const current = recommend(history);
  const last = history[history.length - 1];
  const previous = recommend(history.slice(0, -1));
  const done = history.length === turns;

  const heading = useRef<HTMLHeadingElement>(null);
  const update = useRef<HTMLDivElement>(null);
  const summary = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const destination = done ? summary : history.length ? update : heading;
    destination.current?.focus();
  }, [history.length, done]);

  const choose = (choice: Choice) => {
    setHistory(past => {
      if (past.length >= turns || past.some(entry => entry.card.id === choice.card.id)) return past;
      return [...past, choice];
    });
  };

  function undo() {
    if (!last) return;
    setRule(last.rule);
    setHistory(history.slice(0, -1));
  }

  return (
    <main className="max-w-3xl mx-auto p-4 sm:py-8">
      <div className="flex justify-between items-center gap-3">
        <h1 tabIndex={-1} ref={heading} className="font-black text-xl">보리의 추천 실험</h1>
        <button onClick={onExit} className="font-bold text-primary py-3 text-sm">첫 화면</button>
      </div>
      <p className="text-sm mb-3">가상 친구 보리가 ‘{seed.name}’에 좋아요를 눌러 반려동물 1표로 시작해요. 이 표로 실제 사람의 취향은 알 수 없어요.</p>
      <section className="bg-slate-900 rounded-2xl text-white p-4">
        <h2 className="font-bold text-sm">주제별 추천표 · 선택 {history.length} / {turns}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
          {topics.map(topic => (
            <div key={topic} className="flex justify-between items-center px-2.5 py-2 rounded-lg bg-slate-700 text-sm">
              {feedData[topic].label} <b>{current.votes[topic]}표</b>
            </div>
          ))}
        </div>
        <p className="text-sm mt-3">좋아요는 그 주제에 1표를 더하고, 덜 보기는 1표를 빼요. 0표 아래로는 내려가지 않아요. 고른 글은 빠지고 동점은 준비한 카드 순서로 정해요.</p>
      </section>
      <div className="flex justify-between items-center gap-2 my-3">
        <div role="group" aria-label="추천 규칙" className="flex rounded-xl bg-slate-200 p-1 text-sm font-bold">
          {(['similar', 'varied'] as const).map(key => (
            <button key={key} aria-pressed={rule === key} onClick={() => setRule(key)}
              className="rounded-lg px-3 py-3 aria-pressed:bg-primary aria-pressed:text-white">{rules[key]}</button>
          ))}
        </div>
        <button onClick={undo} disabled={!last} className="flex items-center gap-1 text-sm font-bold text-primary disabled:text-muted-foreground py-3">
          <Undo2 size={16} aria-hidden /> 되돌리기
        </button>
      </div>
      <div className="rounded-xl bg-blue-50 p-3 text-sm text-blue-950 mb-4" role="status" aria-atomic="true" tabIndex={-1} ref={update}>
        {last && (
          <p className="mb-2">
            ‘{last.card.name}’ {last.delta === 1 ? '좋아요' : '덜 보기'} · {feedData[last.card.topic].label} {previous.votes[last.card.topic]}표 → {current.votes[last.card.topic]}표<br />
            {rule === last.rule
              ? <>선택 전 · {describe(previous[rule])}</>
              : <>같은 기록으로 ‘{rules[last.rule]}’을 쓰면 · {describe(current[last.rule])}</>}
          </p>
        )}
        <p className="font-bold">지금 추천 · {describe(current[rule])}</p>
        <p>{rule === 'similar' ? '표가 많은 주제부터 3칸을 채워요.' : '표 순서를 따라 같은 주제는 건너뛰고 3칸을 채워요.'}</p>
      </div>
      <h2 className="font-bold mb-2">{done ? '세 번 고른 뒤의 피드' : '어떤 글을 더 보거나 덜 볼까요?'}</h2>
      <ol className="grid sm:grid-cols-3 gap-3">
        {current[rule].map(card => (
          <li key={card.id} className="rounded-xl bg-white border p-3 shadow-sm flex flex-col">
            <div className="flex gap-3 sm:flex-col flex-1">
              <div aria-hidden className={`${feedData[card.topic].profileColor} rounded-lg text-3xl sm:text-5xl grid place-items-center size-14 shrink-0 sm:w-full sm:h-24`}>{card.icon}</div>
              <div>
                <span className="text-sm text-muted-foreground">{feedData[card.topic].label}</span>
                <h3 className="font-bold">{card.name}</h3>
              </div>
            </div>
            {!done && (
              <div className="mt-3 grid grid-cols-2 gap-1.5 text-sm font-bold">
                <button aria-label={card.name + ' 좋아요'} onClick={() => choose({ card, rule, delta: 1 })}
                  className="flex items-center justify-center gap-1 bg-rose-50 text-rose-800 rounded-lg py-3">
                  <Heart size={15} aria-hidden />좋아요
                </button>
                <button aria-label={card.name + ' 덜 보기'} onClick={() => choose({ card, rule, delta: -1 })}
                  className="flex items-center justify-center gap-1 bg-slate-100 text-slate-800 rounded-lg py-3">
                  <MinusCircle size={15} aria-hidden />덜 보기
                </button>
              </div>
            )}
          </li>
        ))}
      </ol>
      {done && (
        <section className="rounded-xl p-4 bg-violet-50 text-violet-950 mt-4">
          <h2 className="font-bold mb-2" tabIndex={-1} ref={summary}>같은 선택, 두 가지 추천</h2>
          <p className="text-sm">표가 많은 순 · {describe(current.similar)}</p>
          <p className="text-sm">골고루 · {describe(current.varied)}</p>
          <p className="my-3">두 규칙을 번갈아 눌러 보세요. 어떤 글이 새로 보이나요? 결과가 같다면 왜 그런지 짝과 이야기해 보세요.</p>
          <button onClick={() => { setHistory([]); setRule('similar'); }}
            className="bg-primary text-white font-bold px-5 py-3 rounded-xl">다시 실험하기</button>
        </section>
      )}
    </main>
  );
}
