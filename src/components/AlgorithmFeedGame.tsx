import { useState, useRef, useEffect } from 'react';
import { Layers3, Play, Trophy } from 'lucide-react';
import { difficulties, rounds, type Difficulty, type MatchResult } from '@/lib/matching';
import FeedLab from './FeedLab';
import MatchingGame from './MatchingGame';

type Screen = 'start' | 'lab' | 'matching' | 'result';

const AlgorithmFeedGame = () => {
  const [screen, setScreen] = useState<Screen>('start');
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [timed, setTimed] = useState(false);
  const [result, setResult] = useState<MatchResult>();
  const [records, setRecords] = useState<Record<string, number[]>>({});
  const config = difficulties[difficulty];
  const key = difficulty + (timed ? '-timed' : '-untimed');
  const board = records[key] ?? [];

  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [screen]);

  function open(next: Screen) {
    setScreen(next);
    window.scrollTo(0, 0);
  }

  function finish(final: MatchResult) {
    setResult(final);
    setRecords({ ...records, [key]: [...board, final.score].sort((a, b) => b - a).slice(0, 5) });
    open('result');
  }

  if (screen === 'lab') return <FeedLab onExit={() => open('start')} />;
  if (screen === 'matching') {
    return <MatchingGame difficulty={difficulty} timed={timed} onExit={() => open('start')} onFinish={finish} />;
  }

  const scoreBoard = (
    <p className="text-sm text-muted-foreground">
      {config.label} · {timed ? '시간 제한' : '시간 제한 없음'} · 이번 화면 최고 기록 5개<br />
      {board.length ? board.map(n => n + '점').join(' · ') : '아직 기록이 없어요.'} 새로고침하면 사라져요.
    </p>
  );

  if (screen === 'result' && result) {
    return (
      <main className="max-w-md mx-auto my-10 p-5 bg-white rounded-2xl border space-y-4">
        <Trophy className="text-primary" size={36} aria-hidden />
        <h1 ref={heading} tabIndex={-1} className="font-black text-2xl">열 문제를 마쳤어요!</h1>
        <p className="font-bold">{rounds}개 중 같은 주제 {result.matches}개 · 최대 {result.best}연속 · 게임 {result.score}점</p>
        <p>같은 주제를 찾을 때마다 10점씩, 3번 연속부터 보너스를 더했어요. 사람의 능력이나 성격을 평가할 수는 없어요.</p>
        <p className="text-sm bg-blue-50 p-3 rounded-xl">같은 주제만 계속 추천하면 무엇을 놓칠까요? 보리의 추천 실험에서 확인해 보세요.</p>
        {scoreBoard}
        <button onClick={() => open('lab')} className="bg-primary text-white rounded-xl font-bold p-3 w-full">추천 실험 시작</button>
        <div className="grid grid-cols-2 gap-2 font-bold">
          <button className="p-3 bg-muted rounded-xl" onClick={() => open('start')}>첫 화면</button>
          <button className="p-3 bg-muted rounded-xl" onClick={() => open('matching')}>다시 하기</button>
        </div>
      </main>
    );
  }

  return (
    <main className="px-4 py-6 sm:py-12 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-5">
        <div className="instagram-gradient text-white p-2.5 rounded-2xl"><Layers3 size={30} aria-hidden /></div>
        <div>
          <h1 ref={heading} tabIndex={-1} className="text-2xl font-black">Feed Master</h1>
          <p className="text-sm text-muted-foreground">가상 게시물로 해 보는 AI 추천 수업</p>
        </div>
      </div>
      <section className="rounded-2xl border bg-white game-card-shadow p-5">
        <div className="grid grid-cols-3 gap-2 text-4xl text-center" aria-hidden>
          <div className="py-5 bg-amber-100 rounded-xl">🐶</div>
          <div className="py-5 bg-indigo-100 rounded-xl">🎮</div>
          <div className="py-5 bg-sky-100 rounded-xl">⛺</div>
        </div>
        <h2 className="mt-5 text-xl font-bold">좋아요를 누르면 다음 글은?</h2>
        <p className="text-sm mt-2 mb-4 leading-relaxed">가상 친구 보리의 피드에서 세 번 골라 보세요. 같은 선택도 추천 규칙을 바꾸면 다른 글이 보일까요?</p>
        <button onClick={() => open('lab')} className="bg-primary text-white font-bold rounded-xl w-full p-3.5 flex gap-2 justify-center items-center">
          <Play size={16} aria-hidden />추천 실험 시작
        </button>
      </section>
      <section className="rounded-2xl border bg-white p-5 mt-4 space-y-3">
        <h2 className="text-lg font-bold">같은 주제 찾기 · 10문제</h2>
        <p className="text-sm">같은 주제로 분류한 글을 찾으면 10점, 3번 연속부터 보너스가 붙어요. 게임 점수로 취향이나 실력을 판단하지 않아요.</p>
        <div role="group" aria-label="난이도" className="grid grid-cols-3 gap-2">
          {(Object.keys(difficulties) as Difficulty[]).map(level => (
            <button key={level} aria-pressed={difficulty === level} onClick={() => setDifficulty(level)}
              className="font-bold text-sm py-3 rounded-xl bg-muted aria-pressed:bg-slate-900 aria-pressed:text-white">
              {difficulties[level].label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm min-h-11">
          <input type="checkbox" checked={timed} onChange={e => setTimed(e.target.checked)} className="size-5 accent-primary" />
          한 문제에 {config.seconds}초 제한 켜기 · 선택지 {config.count}개
        </label>
        <button onClick={() => open('matching')} className="rounded-xl w-full p-3 font-bold bg-slate-900 text-white">주제 찾기 시작</button>
        {board.length > 0 && scoreBoard}
      </section>
      <p className="text-sm text-muted-foreground mt-4 text-center">이름을 받지 않아요. 선택과 점수는 이 화면에서만 써요.</p>
    </main>
  );
};

export default AlgorithmFeedGame;
