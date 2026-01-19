import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Heart, 
  MessageCircle, 
  Send, 
  Bookmark, 
  MoreHorizontal, 
  ThumbsUp, 
  ThumbsDown, 
  Timer, 
  XCircle, 
  Check,
  CheckCircle2,
  Trophy,
  Zap,
  Flame,
  Star
} from 'lucide-react';

// 게임 데이터 타입
interface Post {
  name: string;
  icon: string;
  type: string;
  tags: string;
}

interface Category {
  id: string;
  label: string;
  username: string;
  profileColor: string;
  posts: Post[];
}

interface Option extends Post {
  category: string;
  isCorrect: boolean;
  isTrap: boolean;
  username: string;
  profileColor: string;
}

interface CurrentUser {
  history: Post;
  categoryInfo: Category;
  preference: string;
  dislike: string | null;
  watchTime: string;
  likes: number;
}

interface Feedback {
  type: 'success' | 'fail';
  message: string;
}

interface LeaderboardEntry {
  score: number;
  difficulty: Difficulty;
  date: string;
}

type GameState = 'start' | 'playing' | 'result';
type Difficulty = 'easy' | 'normal' | 'hard';

interface DifficultyConfig {
  label: string;
  icon: React.ReactNode;
  time: number;
  optionCount: number;
  trapFromRound: number;
  color: string;
  bgColor: string;
  description: string;
}

const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  easy: {
    label: 'Easy',
    icon: <Star className="w-5 h-5" />,
    time: 10,
    optionCount: 2,
    trapFromRound: 999, // no trap
    color: 'text-success',
    bgColor: 'bg-success/10 border-success/30',
    description: '10초, 2개 선택지, 함정 없음'
  },
  normal: {
    label: 'Normal',
    icon: <Zap className="w-5 h-5" />,
    time: 7,
    optionCount: 3,
    trapFromRound: 4,
    color: 'text-primary',
    bgColor: 'bg-primary/10 border-primary/30',
    description: '7초, 3개 선택지, 4라운드부터 함정'
  },
  hard: {
    label: 'Hard',
    icon: <Flame className="w-5 h-5" />,
    time: 5,
    optionCount: 4,
    trapFromRound: 1,
    color: 'text-destructive',
    bgColor: 'bg-destructive/10 border-destructive/30',
    description: '5초, 4개 선택지, 처음부터 함정'
  }
};

// 피드 데이터
const feedData: Record<string, Category> = {
  fashion: {
    id: 'fashion',
    label: '패션/뷰티',
    username: 'daily_ootd_kr',
    profileColor: 'bg-purple-100',
    posts: [
      { name: '봄 신상 OOTD 룩북', icon: '👗', type: 'image', tags: '#데일리룩 #봄코디' },
      { name: '데일리 메이크업 튜토리얼', icon: '💄', type: 'video', tags: '#메이크업 #뷰티꿀팁' },
      { name: '신상 가방 언박싱', icon: '👜', type: 'video', tags: '#언박싱 #내돈내산' },
      { name: '명품 하울 & 리뷰', icon: '🛍️', type: 'video', tags: '#하울 #쇼핑' },
      { name: '헤어 스타일링 꿀팁', icon: '💇‍♀️', type: 'image', tags: '#헤어스타일 #단발' }
    ]
  },
  travel: {
    id: 'travel',
    label: '여행/감성',
    username: 'travel_holic',
    profileColor: 'bg-blue-100',
    posts: [
      { name: '감성 캠핑 불멍', icon: '⛺️', type: 'image', tags: '#캠핑 #불멍' },
      { name: '제주도 핫플 브이로그', icon: '🍊', type: 'video', tags: '#제주여행 #브이로그' },
      { name: '5성급 호캉스 리뷰', icon: '🏨', type: 'image', tags: '#호캉스 #휴가' },
      { name: '유럽 여행지 추천', icon: '✈️', type: 'video', tags: '#유럽여행 #여행스타그램' },
      { name: '서울 야경 드라이브', icon: '🌃', type: 'video', tags: '#드라이브 #야경' }
    ]
  },
  tech: {
    id: 'tech',
    label: '게임/테크',
    username: 'tech_reviewer',
    profileColor: 'bg-gray-200',
    posts: [
      { name: '최신 스마트폰 리뷰', icon: '📱', type: 'video', tags: '#테크 #얼리어답터' },
      { name: '롤(LOL) 슈퍼플레이', icon: '🎮', type: 'video', tags: '#롤 #게임하이라이트' },
      { name: '데스크 셋업 소개', icon: '🖥️', type: 'image', tags: '#데스크테리어 #개발자' },
      { name: '코딩 입문 꿀팁', icon: '💻', type: 'image', tags: '#코딩 #프로그래밍' },
      { name: '신작 게임 플레이', icon: '🕹️', type: 'video', tags: '#스팀게임 #콘솔' }
    ]
  },
  pet: {
    id: 'pet',
    label: '반려동물',
    username: 'cute_paw_paw',
    profileColor: 'bg-yellow-100',
    posts: [
      { name: '고양이 꾹꾹이 ASMR', icon: '🐱', type: 'video', tags: '#냥스타그램 #집사' },
      { name: '강아지 산책 브이로그', icon: '🐶', type: 'video', tags: '#댕댕이 #산책' },
      { name: '햄스터 해바라기씨 먹방', icon: '🐹', type: 'video', tags: '#햄스터 #먹방' },
      { name: '말하는 앵무새', icon: '🦜', type: 'video', tags: '#앵무새 #개인기' },
      { name: '아기 수달 수영 교실', icon: '🦦', type: 'image', tags: '#수달 #힐링' }
    ]
  }
};

// 리더보드 관리
const LEADERBOARD_KEY = 'algorithm-feed-game-leaderboard';

const getLeaderboard = (): LeaderboardEntry[] => {
  try {
    const saved = localStorage.getItem(LEADERBOARD_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const saveToLeaderboard = (entry: LeaderboardEntry): LeaderboardEntry[] => {
  const leaderboard = getLeaderboard();
  leaderboard.push(entry);
  leaderboard.sort((a, b) => b.score - a.score);
  const top10 = leaderboard.slice(0, 10);
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(top10));
  return top10;
};

const AlgorithmFeedGame: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('start');
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [options, setOptions] = useState<Option[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [timeLeft, setTimeLeft] = useState(7);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  
  const lastPostNameRef = useRef('');
  const isSettingUpRef = useRef(false);

  // 리더보드 로드
  useEffect(() => {
    setLeaderboard(getLeaderboard());
  }, []);

  const config = DIFFICULTY_CONFIG[difficulty];

  const setupRound = useCallback((currentRound: number) => {
    if (isSettingUpRef.current) return;
    isSettingUpRef.current = true;

    const categories = Object.keys(feedData);
    const hasTrap = currentRound >= config.trapFromRound;

    const targetCategoryKey = categories[Math.floor(Math.random() * categories.length)];
    const targetCategory = feedData[targetCategoryKey];
    
    let dislikeCategoryKey: string | null = null;
    let dislikeCategory: Category | null = null;
    if (hasTrap) {
      const otherCats = categories.filter(c => c !== targetCategoryKey);
      dislikeCategoryKey = otherCats[Math.floor(Math.random() * otherCats.length)];
      dislikeCategory = feedData[dislikeCategoryKey];
    }

    let historyPost: Post;
    let attempts = 0;
    do {
      const idx = Math.floor(Math.random() * targetCategory.posts.length);
      historyPost = targetCategory.posts[idx];
      attempts++;
    } while (historyPost.name === lastPostNameRef.current && attempts < 5);
    
    lastPostNameRef.current = historyPost.name;

    let correctItem: Post;
    do {
      correctItem = targetCategory.posts[Math.floor(Math.random() * targetCategory.posts.length)];
    } while (correctItem.name === historyPost.name);

    let trapItem: Post | null = null;
    if (dislikeCategory) {
      trapItem = dislikeCategory.posts[Math.floor(Math.random() * dislikeCategory.posts.length)];
    }

    const otherCategories = categories.filter(c => c !== targetCategoryKey && c !== dislikeCategoryKey);
    const wrongItems: Option[] = [];
    const neededWrongs = config.optionCount - 1 - (trapItem ? 1 : 0);

    for (let i = 0; i < neededWrongs; i++) {
      const randomCatKey = otherCategories[Math.floor(Math.random() * otherCategories.length)];
      const randomCat = feedData[randomCatKey];
      const randomPost = randomCat.posts[Math.floor(Math.random() * randomCat.posts.length)];
      wrongItems.push({ 
        ...randomPost, 
        category: randomCat.id, 
        isCorrect: false, 
        isTrap: false, 
        username: randomCat.username, 
        profileColor: randomCat.profileColor 
      });
    }

    let allOptions: Option[] = [
      { 
        ...correctItem, 
        category: targetCategory.id, 
        isCorrect: true, 
        isTrap: false, 
        username: targetCategory.username, 
        profileColor: targetCategory.profileColor 
      },
      ...wrongItems
    ];
    
    if (trapItem && dislikeCategory) {
      allOptions.push({ 
        ...trapItem, 
        category: dislikeCategory.id, 
        isCorrect: false, 
        isTrap: true, 
        username: dislikeCategory.username, 
        profileColor: dislikeCategory.profileColor 
      });
    }

    allOptions.sort(() => Math.random() - 0.5);

    setCurrentUser({
      history: historyPost,
      categoryInfo: targetCategory,
      preference: targetCategory.label,
      dislike: dislikeCategory ? dislikeCategory.label : null,
      watchTime: Math.floor(Math.random() * 50) + 10 + '초',
      likes: Math.floor(Math.random() * 900) + 100
    });
    setOptions(allOptions);
    setFeedback(null);
    setTimeLeft(config.time);
    setIsTimerActive(true);
    
    isSettingUpRef.current = false;
  }, [config]);

  // 타이머 로직
  useEffect(() => {
    let timerId: NodeJS.Timeout;
    if (isTimerActive && timeLeft > 0 && gameState === 'playing') {
      timerId = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isTimerActive && gameState === 'playing') {
      setIsTimerActive(false);
      setFeedback({
        type: 'fail',
        message: "시간 초과! 피드는 타이밍이 생명이에요!"
      });
      setTimeout(() => {
        const nextRoundNum = round + 1;
        if (nextRoundNum > 10) {
          finishGame(score);
        } else {
          setRound(nextRoundNum);
          setupRound(nextRoundNum);
        }
      }, 1500);
    }
    return () => clearInterval(timerId);
  }, [isTimerActive, timeLeft, gameState, round, score, setupRound]);

  const finishGame = (finalScore: number) => {
    const entry: LeaderboardEntry = {
      score: finalScore,
      difficulty,
      date: new Date().toLocaleDateString('ko-KR')
    };
    const updated = saveToLeaderboard(entry);
    setLeaderboard(updated);
    setGameState('result');
    setIsTimerActive(false);
  };

  const startGame = () => {
    setScore(0);
    setRound(1);
    lastPostNameRef.current = '';
    setGameState('playing');
    setupRound(1);
  };

  const handleCardClick = (option: Option) => {
    if (feedback) return;
    setIsTimerActive(false);

    const isSuccess = option.isCorrect;
    const newScore = isSuccess ? score + 10 : score;
    
    if (isSuccess) {
      setScore(newScore);
      setFeedback({
        type: 'success',
        message: `성공! [${currentUser?.preference}] 관련 피드 추천 완료!`
      });
    } else {
      let msg = "실패... 관심사가 다른 피드입니다.";
      if (option.isTrap && currentUser?.dislike) {
        msg = `실패! 팔로워는 [${currentUser.dislike}] 게시물은 스킵합니다!`;
      }
      setFeedback({ type: 'fail', message: msg });
    }

    setTimeout(() => {
      const nextRoundNum = round + 1;
      if (nextRoundNum > 10) {
        finishGame(newScore);
      } else {
        setRound(nextRoundNum);
        setupRound(nextRoundNum);
      }
    }, 1200);
  };

  const hasTrap = round >= config.trapFromRound;

  // 시작 화면
  if (gameState === 'start') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
        <div className="bg-card rounded-4xl game-card-shadow p-6 max-w-md w-full text-center border border-border">
          <div className="w-16 h-16 instagram-gradient rounded-2xl mx-auto mb-4 flex items-center justify-center text-white shadow-lg">
            <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-1 italic">Algorithm Feed Master</h1>
          <p className="text-muted-foreground mb-6 text-sm">
            사용자의 관심사를 분석하고 피드를 추천하세요!
          </p>
          
          {/* 난이도 선택 */}
          <div className="mb-6">
            <h3 className="text-sm font-bold text-foreground mb-3">난이도 선택</h3>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(DIFFICULTY_CONFIG) as Difficulty[]).map((diff) => {
                const cfg = DIFFICULTY_CONFIG[diff];
                const isSelected = difficulty === diff;
                return (
                  <button
                    key={diff}
                    onClick={() => setDifficulty(diff)}
                    className={`p-3 rounded-xl border-2 transition-all ${
                      isSelected 
                        ? `${cfg.bgColor} border-current ${cfg.color}` 
                        : 'border-border bg-secondary/50 hover:bg-secondary'
                    }`}
                  >
                    <div className={`flex justify-center mb-1 ${isSelected ? cfg.color : 'text-muted-foreground'}`}>
                      {cfg.icon}
                    </div>
                    <div className={`text-sm font-bold ${isSelected ? cfg.color : 'text-foreground'}`}>
                      {cfg.label}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-1">
                      {cfg.time}초
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground mt-2">{config.description}</p>
          </div>

          {/* 리더보드 토글 */}
          <button
            onClick={() => setShowLeaderboard(!showLeaderboard)}
            className="w-full flex items-center justify-between p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors mb-4"
          >
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-instagram-orange" />
              <span className="text-sm font-medium text-foreground">리더보드</span>
            </div>
            <span className="text-xs text-muted-foreground">{showLeaderboard ? '접기 ▲' : '펼치기 ▼'}</span>
          </button>

          {showLeaderboard && (
            <div className="bg-secondary/30 rounded-xl p-3 mb-4 max-h-48 overflow-y-auto">
              {leaderboard.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">아직 기록이 없어요!</p>
              ) : (
                <div className="space-y-2">
                  {leaderboard.map((entry, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-card rounded-lg">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-bold ${idx === 0 ? 'text-instagram-orange' : idx === 1 ? 'text-muted-foreground' : idx === 2 ? 'text-instagram-pink' : 'text-muted-foreground/60'}`}>
                          #{idx + 1}
                        </span>
                        <span className={`text-xs px-1.5 py-0.5 rounded ${DIFFICULTY_CONFIG[entry.difficulty].bgColor} ${DIFFICULTY_CONFIG[entry.difficulty].color}`}>
                          {DIFFICULTY_CONFIG[entry.difficulty].label}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold text-foreground">{entry.score}점</span>
                        <span className="text-[10px] text-muted-foreground ml-2">{entry.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <button 
            onClick={startGame}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-4 rounded-xl text-md shadow-lg transition-all active:scale-95 flex items-center justify-center"
          >
            게임 시작
          </button>
        </div>
      </div>
    );
  }

  // 결과 화면
  if (gameState === 'result') {
    const isHighScore = leaderboard.length > 0 && leaderboard[0].score === score;
    
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
        <div className="bg-card rounded-3xl game-card-shadow p-6 max-w-md w-full text-center border border-border">
          <div className="text-5xl mb-3">
            {score >= 80 ? '🌟' : score >= 50 ? '👍' : '📉'}
          </div>
          {isHighScore && (
            <div className="inline-flex items-center gap-1 px-3 py-1 bg-instagram-orange/20 text-instagram-orange rounded-full text-xs font-bold mb-2">
              <Trophy className="w-3 h-3" /> NEW RECORD!
            </div>
          )}
          <h2 className="text-xl font-bold text-foreground mb-1">게임 종료!</h2>
          <div className="text-4xl font-black text-foreground mb-1">{score}점</div>
          <div className="text-xs text-muted-foreground mb-4">
            {DIFFICULTY_CONFIG[difficulty].label} 모드 · 10라운드
          </div>
          
          <div className="bg-secondary p-3 rounded-xl text-left text-sm text-muted-foreground mb-4 leading-relaxed">
            {score >= 80 ? (
              <p><strong className="text-foreground">완벽해요!</strong><br/>당신의 추천 알고리즘 덕분에 체류 시간이 200% 증가했습니다!</p>
            ) : score >= 50 ? (
              <p><strong className="text-foreground">괜찮아요!</strong><br/>몇 번의 실수가 있었지만 꽤 잘했어요. 다시 도전해보세요!</p>
            ) : (
              <p><strong className="text-foreground">조금 아쉬워요.</strong><br/>해시태그와 취향을 조금 더 분석해보세요.</p>
            )}
          </div>

          {/* 간단 리더보드 */}
          <div className="bg-secondary/30 rounded-xl p-3 mb-4">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Trophy className="w-4 h-4 text-instagram-orange" />
              <span className="text-sm font-bold text-foreground">Top 3</span>
            </div>
            <div className="space-y-1">
              {leaderboard.slice(0, 3).map((entry, idx) => (
                <div key={idx} className={`flex items-center justify-between p-2 rounded-lg ${entry.score === score && entry.date === new Date().toLocaleDateString('ko-KR') ? 'bg-primary/10 border border-primary/30' : 'bg-card'}`}>
                  <span className="text-xs font-bold text-muted-foreground">#{idx + 1}</span>
                  <span className="text-sm font-bold text-foreground">{entry.score}점</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <button 
              onClick={() => setGameState('start')}
              className="flex-1 bg-secondary hover:bg-secondary/80 text-foreground font-bold py-3 rounded-xl text-sm transition-all active:scale-95"
            >
              메인으로
            </button>
            <button 
              onClick={startGame}
              className="flex-1 bg-foreground hover:bg-foreground/90 text-background font-bold py-3 rounded-xl text-sm transition-all active:scale-95"
            >
              다시 도전
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 로딩 상태
  if (!currentUser) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-card">
        <div className="w-12 h-12 instagram-gradient rounded-xl animate-pulse flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-6 h-6 text-white" fill="currentColor">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069z"/>
          </svg>
        </div>
      </div>
    );
  }

  // 게임 플레이 화면
  return (
    <div className="flex flex-col items-center min-h-screen bg-muted max-w-md mx-auto phone-frame-shadow overflow-hidden relative border-x border-border">
      
      {/* 헤더 */}
      <header className="w-full bg-card px-4 py-3 shadow-sm z-10 flex justify-between items-center sticky top-0 border-b border-border">
        <div className="flex items-center gap-2">
          <span className="text-foreground font-bold text-lg italic">Feed Master</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded ${config.bgColor} ${config.color} font-bold`}>
            {config.label}
          </span>
        </div>
        <div className="flex gap-2 items-center">
          <span className="bg-secondary text-muted-foreground px-2 py-1 rounded text-xs font-bold">
            {score}점
          </span>
          <div className={`flex items-center px-3 py-1.5 rounded-lg border-2 shadow-sm ${timeLeft <= 3 ? 'bg-timer-bg text-timer-text border-destructive/30 animate-timer-pulse' : 'bg-secondary text-foreground border-border'}`}>
            <Timer className="w-4 h-4 mr-1"/> 
            <span className="text-lg font-black tabular-nums">{timeLeft}</span>
          </div>
        </div>
      </header>

      {/* 메인 영역 */}
      <main className="flex-1 w-full flex flex-col items-center justify-start overflow-y-auto bg-card pb-6 hide-scrollbar">
        
        {/* 프로그래스 바 */}
        <div className="w-full flex px-1 pt-1 gap-1 mb-2">
          {[...Array(10)].map((_, i) => (
            <div 
              key={i} 
              className={`h-1 flex-1 rounded-full transition-colors ${
                i < round - 1 ? 'bg-foreground' : (i === round - 1 ? 'bg-muted-foreground/40' : 'bg-muted')
              }`}
            />
          ))}
        </div>

        {/* 사용자 최근 본 게시물 */}
        <div className="w-full mb-4 border-b border-border pb-4">
          
          {/* 피드 헤더 */}
          <div className="flex items-center justify-between px-3 py-2">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full ${currentUser.categoryInfo.profileColor} flex items-center justify-center text-sm border border-border`}>
                {currentUser.history.icon}
              </div>
              <div>
                <div className="text-sm font-bold text-foreground leading-none">{currentUser.categoryInfo.username}</div>
                <div className="text-[10px] text-muted-foreground">방금 좋아요 누름</div>
              </div>
            </div>
            <MoreHorizontal className="w-5 h-5 text-muted-foreground"/>
          </div>

          {/* 피드 이미지 영역 */}
          <div className="w-[65%] aspect-square mx-auto bg-muted relative flex items-center justify-center overflow-hidden rounded-xl border border-border shadow-inner my-2">
            <div className="text-6xl select-none">
              {currentUser.history.icon}
            </div>
            <Heart className="absolute w-14 h-14 text-white fill-white opacity-80 animate-heart-pop" />
          </div>

          {/* 액션 버튼 */}
          <div className="px-3 py-2 flex justify-between items-center">
            <div className="flex gap-4">
              <Heart className="w-6 h-6 text-destructive fill-destructive" />
              <MessageCircle className="w-6 h-6 text-foreground" />
              <Send className="w-6 h-6 text-foreground" />
            </div>
            <Bookmark className="w-6 h-6 text-foreground" />
          </div>

          {/* 캡션 */}
          <div className="px-3">
            <div className="text-sm font-bold text-foreground mb-1">좋아요 {currentUser.likes.toLocaleString()}개</div>
            <div className="text-sm text-foreground">
              <span className="font-bold mr-2">{currentUser.categoryInfo.username}</span>
              {currentUser.history.name} 
              <span className="text-primary block mt-1 text-xs">{currentUser.history.tags}</span>
            </div>
          </div>

          {/* 힌트 박스 */}
          <div className="mx-3 mt-3 bg-hint-bg p-3 rounded-lg text-xs text-primary flex items-start gap-2 border border-hint-border">
            <ThumbsUp className="w-4 h-4 mt-0.5 shrink-0" />
            <div>
              <strong>힌트:</strong> <span className="font-bold underline">#{currentUser.preference.split('/')[0]}</span> 관련 콘텐츠를 추천하세요!
            </div>
          </div>
          {hasTrap && currentUser.dislike && (
            <div className="mx-3 mt-2 bg-warning-bg p-3 rounded-lg text-xs text-destructive flex items-start gap-2 border border-warning-border">
              <ThumbsDown className="w-4 h-4 mt-0.5 shrink-0" />
              <div>
                <strong>주의:</strong> <span className="font-bold underline">#{currentUser.dislike}</span>는 스킵 확률 높음!
              </div>
            </div>
          )}
        </div>

        {/* 추천 선택지 */}
        <div className="w-full px-2">
          <div className="flex justify-between items-center px-1 mb-2">
            <h3 className="text-foreground font-bold text-sm">추천 게시물 선택</h3>
            <span className="text-muted-foreground text-xs">R{round}/10</span>
          </div>
          
          <div className="space-y-2 pb-8">
            {options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleCardClick(option)}
                disabled={feedback !== null}
                className={`
                  w-full flex items-center p-2.5 rounded-xl border-2 transition-all duration-200 text-left bg-card
                  ${feedback 
                    ? (option.isCorrect 
                        ? 'border-success bg-success/10' 
                        : (option.isTrap ? 'border-destructive bg-destructive/10' : 'border-border opacity-40'))
                    : 'border-border hover:border-primary/50 hover:bg-muted active:scale-[0.98]'
                  }
                `}
              >
                <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center text-xl mr-3 shrink-0 border border-border">
                  {option.icon}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-foreground truncate">{option.username}</div>
                  <div className="text-sm text-foreground/80 truncate">{option.name}</div>
                  <div className="text-[10px] text-muted-foreground truncate">{option.tags}</div>
                </div>
                
                <div className={`px-3 py-1.5 rounded-lg text-xs font-bold ml-2 transition-colors
                  ${feedback && option.isCorrect 
                    ? 'bg-success text-success-foreground' 
                    : (feedback && option.isTrap ? 'bg-destructive text-destructive-foreground' : 'bg-primary text-primary-foreground')
                  }
                `}>
                  {feedback && option.isCorrect ? <Check className="w-4 h-4"/> : (feedback && option.isTrap ? <XCircle className="w-4 h-4"/> : '선택')}
                </div>
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* 피드백 팝업 */}
      {feedback && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-30 w-64 animate-slide-up">
          <div className={`flex flex-col items-center justify-center p-5 rounded-2xl shadow-2xl backdrop-blur-md border ${
            feedback.type === 'success' 
              ? 'bg-card/95 border-success/30 text-success' 
              : 'bg-card/95 border-destructive/30 text-destructive'
          }`}>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 text-2xl ${
              feedback.type === 'success' ? 'bg-success/20' : 'bg-destructive/20'
            }`}>
              {feedback.type === 'success' ? '😍' : '😰'}
            </div>
            <h4 className="font-bold text-lg text-foreground mb-1">
              {feedback.type === 'success' ? '정답!' : '오답!'}
            </h4>
            <p className="text-xs text-center text-muted-foreground leading-snug">
              {feedback.message}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlgorithmFeedGame;
