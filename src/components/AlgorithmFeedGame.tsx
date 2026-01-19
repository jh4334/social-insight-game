import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Heart, 
  MessageCircle, 
  Send, 
  Bookmark, 
  MoreHorizontal, 
  Timer, 
  XCircle, 
  Check,
  Trophy,
  Zap,
  Flame,
  Star,
  User,
  Eye,
  EyeOff
} from 'lucide-react';

// 타입 정의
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
  likes: number;
}

interface Feedback {
  type: 'success' | 'fail';
  message: string;
}

interface LeaderboardEntry {
  playerName: string;
  score: number;
  maxCombo: number;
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
    icon: <Star className="w-4 h-4" />,
    time: 10,
    optionCount: 2,
    trapFromRound: 999,
    color: 'text-success',
    bgColor: 'bg-success/10 border-success/30',
    description: '10초, 2개 선택지'
  },
  normal: {
    label: 'Normal',
    icon: <Zap className="w-4 h-4" />,
    time: 7,
    optionCount: 3,
    trapFromRound: 4,
    color: 'text-primary',
    bgColor: 'bg-primary/10 border-primary/30',
    description: '7초, 3개 선택지'
  },
  hard: {
    label: 'Hard',
    icon: <Flame className="w-4 h-4" />,
    time: 5,
    optionCount: 4,
    trapFromRound: 1,
    color: 'text-destructive',
    bgColor: 'bg-destructive/10 border-destructive/30',
    description: '5초, 4개 선택지'
  }
};

const getComboBonus = (combo: number): number => {
  if (combo >= 10) return 20;
  if (combo >= 7) return 15;
  if (combo >= 5) return 10;
  if (combo >= 3) return 5;
  return 0;
};

const getComboLabel = (combo: number): string => {
  if (combo >= 10) return '🔥 UNSTOPPABLE!';
  if (combo >= 7) return '⚡ ON FIRE!';
  if (combo >= 5) return '💫 AMAZING!';
  if (combo >= 3) return '✨ GOOD!';
  return '';
};

// 인스타그램 로고 컴포넌트
const InstagramLogo: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none">
    <defs>
      <radialGradient id="instagram-gradient" cx="30%" cy="107%" r="150%">
        <stop offset="0%" stopColor="#fdf497" />
        <stop offset="5%" stopColor="#fdf497" />
        <stop offset="45%" stopColor="#fd5949" />
        <stop offset="60%" stopColor="#d6249f" />
        <stop offset="90%" stopColor="#285AEB" />
      </radialGradient>
    </defs>
    <rect x="2" y="2" width="20" height="20" rx="5" stroke="url(#instagram-gradient)" strokeWidth="2" fill="none" />
    <circle cx="12" cy="12" r="4" stroke="url(#instagram-gradient)" strokeWidth="2" fill="none" />
    <circle cx="17.5" cy="6.5" r="1.5" fill="url(#instagram-gradient)" />
  </svg>
);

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

const getLeaderboardKey = (diff: Difficulty) => `feed-game-leaderboard-${diff}`;

const getLeaderboard = (diff: Difficulty): LeaderboardEntry[] => {
  try {
    const saved = localStorage.getItem(getLeaderboardKey(diff));
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const saveToLeaderboard = (diff: Difficulty, entry: LeaderboardEntry): LeaderboardEntry[] => {
  const leaderboard = getLeaderboard(diff);
  leaderboard.push(entry);
  leaderboard.sort((a, b) => b.score - a.score);
  const top10 = leaderboard.slice(0, 10);
  localStorage.setItem(getLeaderboardKey(diff), JSON.stringify(top10));
  return top10;
};

const AlgorithmFeedGame: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('start');
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [playerName, setPlayerName] = useState('');
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [options, setOptions] = useState<Option[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [timeLeft, setTimeLeft] = useState(7);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [leaderboards, setLeaderboards] = useState<Record<Difficulty, LeaderboardEntry[]>>({
    easy: [],
    normal: [],
    hard: []
  });
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboardTab, setLeaderboardTab] = useState<Difficulty>('normal');
  const [showComboEffect, setShowComboEffect] = useState(false);
  const [showHint, setShowHint] = useState(false);
  
  const lastPostNameRef = useRef('');
  const isSettingUpRef = useRef(false);

  useEffect(() => {
    setLeaderboards({
      easy: getLeaderboard('easy'),
      normal: getLeaderboard('normal'),
      hard: getLeaderboard('hard')
    });
    const savedName = localStorage.getItem('feed-game-player-name');
    if (savedName) setPlayerName(savedName);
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
      likes: Math.floor(Math.random() * 900) + 100
    });
    setOptions(allOptions);
    setFeedback(null);
    setShowHint(false);
    setTimeLeft(config.time);
    setIsTimerActive(true);
    
    isSettingUpRef.current = false;
  }, [config]);

  useEffect(() => {
    let timerId: NodeJS.Timeout;
    if (isTimerActive && timeLeft > 0 && gameState === 'playing') {
      timerId = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isTimerActive && gameState === 'playing') {
      setIsTimerActive(false);
      setCombo(0);
      setFeedback({
        type: 'fail',
        message: "시간 초과!"
      });
      setTimeout(() => {
        const nextRoundNum = round + 1;
        if (nextRoundNum > 10) {
          finishGame(score);
        } else {
          setRound(nextRoundNum);
          setupRound(nextRoundNum);
        }
      }, 1000);
    }
    return () => clearInterval(timerId);
  }, [isTimerActive, timeLeft, gameState, round, score, setupRound]);

  const finishGame = (finalScore: number) => {
    const entry: LeaderboardEntry = {
      playerName: playerName.trim() || '익명',
      score: finalScore,
      maxCombo,
      date: new Date().toLocaleDateString('ko-KR')
    };
    const updated = saveToLeaderboard(difficulty, entry);
    setLeaderboards(prev => ({ ...prev, [difficulty]: updated }));
    setGameState('result');
    setIsTimerActive(false);
  };

  const startGame = () => {
    if (!playerName.trim()) return;
    localStorage.setItem('feed-game-player-name', playerName.trim());
    setScore(0);
    setRound(1);
    setCombo(0);
    setMaxCombo(0);
    lastPostNameRef.current = '';
    setGameState('playing');
    setupRound(1);
  };

  const handleCardClick = (option: Option) => {
    if (feedback) return;
    setIsTimerActive(false);

    const isSuccess = option.isCorrect;
    let pointsEarned = 10;
    let newCombo = combo;
    let newMaxCombo = maxCombo;
    
    if (isSuccess) {
      newCombo = combo + 1;
      setCombo(newCombo);
      if (newCombo > maxCombo) {
        newMaxCombo = newCombo;
        setMaxCombo(newCombo);
      }
      
      const comboBonus = getComboBonus(newCombo);
      pointsEarned += comboBonus;
      
      if (newCombo >= 3) {
        setShowComboEffect(true);
        setTimeout(() => setShowComboEffect(false), 800);
      }
      
      setScore(s => s + pointsEarned);
      setFeedback({
        type: 'success',
        message: comboBonus > 0 ? `+${pointsEarned}점 (콤보 +${comboBonus})` : `+${pointsEarned}점`
      });
    } else {
      setCombo(0);
      let msg = "관심사가 다른 피드예요";
      if (option.isTrap && currentUser?.dislike) {
        msg = `${currentUser.dislike}는 스킵해요!`;
      }
      setFeedback({ type: 'fail', message: msg });
    }

    setTimeout(() => {
      const nextRoundNum = round + 1;
      if (nextRoundNum > 10) {
        finishGame(isSuccess ? score + pointsEarned : score);
      } else {
        setRound(nextRoundNum);
        setupRound(nextRoundNum);
      }
    }, 1000);
  };

  const hasTrap = round >= config.trapFromRound;
  const currentLeaderboard = leaderboards[leaderboardTab];

  // 시작 화면
  if (gameState === 'start') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background p-3">
        <div className="bg-card rounded-2xl game-card-shadow p-5 max-w-sm w-full text-center border border-border">
          <div className="w-14 h-14 instagram-gradient rounded-2xl mx-auto mb-3 flex items-center justify-center shadow-lg">
            <InstagramLogo className="w-8 h-8" />
          </div>
          <h1 className="text-lg font-bold text-foreground mb-1">Feed Master</h1>
          <p className="text-muted-foreground mb-4 text-xs">
            피드를 분석하고 같은 관심사를 추천하세요!
          </p>

          {/* 이름 입력 */}
          <div className="mb-4">
            <label className="text-xs font-medium text-foreground block mb-1.5 text-left">
              닉네임
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value.slice(0, 10))}
                placeholder="닉네임을 입력하세요"
                maxLength={10}
                className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-border bg-secondary/50 text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <p className="text-[10px] text-muted-foreground mt-1 text-right">{playerName.length}/10</p>
          </div>
          
          {/* 난이도 선택 */}
          <div className="mb-4">
            <label className="text-xs font-medium text-foreground block mb-1.5 text-left">난이도</label>
            <div className="grid grid-cols-3 gap-1.5">
              {(Object.keys(DIFFICULTY_CONFIG) as Difficulty[]).map((diff) => {
                const cfg = DIFFICULTY_CONFIG[diff];
                const isSelected = difficulty === diff;
                return (
                  <button
                    key={diff}
                    onClick={() => {
                      setDifficulty(diff);
                      setLeaderboardTab(diff);
                    }}
                    className={`p-2 rounded-lg border transition-all ${
                      isSelected 
                        ? `${cfg.bgColor} border-current ${cfg.color}` 
                        : 'border-border bg-secondary/50 hover:bg-secondary'
                    }`}
                  >
                    <div className={`flex justify-center mb-0.5 ${isSelected ? cfg.color : 'text-muted-foreground'}`}>
                      {cfg.icon}
                    </div>
                    <div className={`text-xs font-bold ${isSelected ? cfg.color : 'text-foreground'}`}>
                      {cfg.label}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-muted-foreground mt-1.5">{config.description}</p>
          </div>

          {/* 리더보드 */}
          <button
            onClick={() => setShowLeaderboard(!showLeaderboard)}
            className="w-full flex items-center justify-between p-2 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors mb-3"
          >
            <div className="flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-instagram-orange" />
              <span className="text-xs font-medium text-foreground">리더보드</span>
            </div>
            <span className="text-[10px] text-muted-foreground">{showLeaderboard ? '▲' : '▼'}</span>
          </button>

          {showLeaderboard && (
            <div className="bg-secondary/30 rounded-lg p-2 mb-3">
              <div className="flex gap-1 mb-2">
                {(Object.keys(DIFFICULTY_CONFIG) as Difficulty[]).map((diff) => {
                  const cfg = DIFFICULTY_CONFIG[diff];
                  const isActive = leaderboardTab === diff;
                  return (
                    <button
                      key={diff}
                      onClick={() => setLeaderboardTab(diff)}
                      className={`flex-1 py-1 rounded text-[10px] font-bold transition-colors ${
                        isActive ? `${cfg.bgColor} ${cfg.color}` : 'bg-card text-muted-foreground hover:bg-card/80'
                      }`}
                    >
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
              
              <div className="max-h-32 overflow-y-auto">
                {currentLeaderboard.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-3">기록 없음</p>
                ) : (
                  <div className="space-y-1">
                    {currentLeaderboard.slice(0, 5).map((entry, idx) => (
                      <div key={idx} className="flex items-center justify-between p-1.5 bg-card rounded text-xs">
                        <div className="flex items-center gap-1.5">
                          <span className={`font-bold w-4 ${idx === 0 ? 'text-instagram-orange' : idx === 1 ? 'text-muted-foreground' : idx === 2 ? 'text-instagram-pink' : 'text-muted-foreground/60'}`}>
                            {idx + 1}
                          </span>
                          <span className="font-medium text-foreground truncate max-w-[80px]">{entry.playerName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-muted-foreground">{entry.maxCombo}콤보</span>
                          <span className="font-bold text-foreground">{entry.score}점</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <button 
            onClick={startGame}
            disabled={!playerName.trim()}
            className={`w-full font-bold py-3 rounded-xl text-sm shadow-lg transition-all active:scale-95 ${
              playerName.trim() 
                ? 'bg-primary hover:bg-primary/90 text-primary-foreground' 
                : 'bg-muted text-muted-foreground cursor-not-allowed'
            }`}
          >
            {playerName.trim() ? '게임 시작' : '닉네임을 입력하세요'}
          </button>
        </div>
      </div>
    );
  }

  // 결과 화면
  if (gameState === 'result') {
    const currentDiffLeaderboard = leaderboards[difficulty];
    const myRank = currentDiffLeaderboard.findIndex(e => e.playerName === playerName.trim() && e.score === score) + 1;
    const isTop3 = myRank > 0 && myRank <= 3;
    
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background p-3">
        <div className="bg-card rounded-2xl game-card-shadow p-5 max-w-sm w-full text-center border border-border">
          <div className="text-4xl mb-2">
            {isTop3 ? '🏆' : score >= 100 ? '🌟' : score >= 70 ? '👍' : '📉'}
          </div>
          {isTop3 && (
            <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-instagram-orange/20 text-instagram-orange rounded-full text-[10px] font-bold mb-2">
              <Trophy className="w-3 h-3" /> TOP {myRank}!
            </div>
          )}
          <h2 className="text-lg font-bold text-foreground">{playerName}</h2>
          <div className="text-3xl font-black text-foreground">{score}점</div>
          <div className="text-[10px] text-muted-foreground mb-3">
            {DIFFICULTY_CONFIG[difficulty].label} · 최대 {maxCombo}콤보
          </div>
          
          <div className="bg-secondary/30 rounded-lg p-2 mb-4">
            <div className="flex items-center justify-center gap-1 mb-1.5">
              <Trophy className="w-3 h-3 text-instagram-orange" />
              <span className="text-xs font-bold text-foreground">{DIFFICULTY_CONFIG[difficulty].label} Top 5</span>
            </div>
            <div className="space-y-1">
              {currentDiffLeaderboard.slice(0, 5).map((entry, idx) => {
                const isMe = entry.playerName === playerName.trim() && entry.score === score && idx === myRank - 1;
                return (
                  <div key={idx} className={`flex items-center justify-between p-1.5 rounded text-xs ${isMe ? 'bg-primary/10 border border-primary/30' : 'bg-card'}`}>
                    <div className="flex items-center gap-1.5">
                      <span className={`font-bold w-4 ${idx === 0 ? 'text-instagram-orange' : 'text-muted-foreground'}`}>{idx + 1}</span>
                      <span className={`font-medium truncate max-w-[80px] ${isMe ? 'text-primary' : 'text-foreground'}`}>{entry.playerName}</span>
                    </div>
                    <span className="font-bold text-foreground">{entry.score}점</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2">
            <button 
              onClick={() => setGameState('start')}
              className="flex-1 bg-secondary hover:bg-secondary/80 text-foreground font-bold py-2.5 rounded-lg text-xs transition-all active:scale-95"
            >
              메인
            </button>
            <button 
              onClick={startGame}
              className="flex-1 bg-foreground hover:bg-foreground/90 text-background font-bold py-2.5 rounded-lg text-xs transition-all active:scale-95"
            >
              다시하기
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-card">
        <div className="w-10 h-10 instagram-gradient rounded-lg animate-pulse" />
      </div>
    );
  }

  // 게임 플레이 화면
  return (
    <div className="flex flex-col items-center min-h-screen bg-muted max-w-sm mx-auto phone-frame-shadow overflow-hidden relative border-x border-border">
      
      {/* 헤더 */}
      <header className="w-full bg-card px-3 py-2 shadow-sm z-10 flex justify-between items-center sticky top-0 border-b border-border">
        <div className="flex items-center gap-1.5">
          <InstagramLogo className="w-5 h-5" />
          <span className="text-foreground font-bold text-sm">Feed Master</span>
        </div>
        <div className="flex gap-1.5 items-center">
          {combo >= 2 && (
            <div className={`px-1.5 py-0.5 rounded text-[10px] font-bold bg-instagram-orange/20 text-instagram-orange ${showComboEffect ? 'animate-pulse scale-110' : ''} transition-transform`}>
              {combo}x
            </div>
          )}
          <span className="bg-secondary text-muted-foreground px-1.5 py-0.5 rounded text-[10px] font-bold">
            {score}점
          </span>
          <div className={`flex items-center px-1.5 py-0.5 rounded text-xs ${timeLeft <= 3 ? 'bg-timer-bg text-timer-text animate-timer-pulse' : 'bg-secondary text-foreground'}`}>
            <Timer className="w-3 h-3 mr-0.5"/> 
            <span className="font-bold tabular-nums">{timeLeft}</span>
          </div>
        </div>
      </header>

      {/* 콤보 이펙트 */}
      {showComboEffect && combo >= 3 && (
        <div className="absolute top-12 left-1/2 -translate-x-1/2 z-20 text-instagram-orange font-black text-lg animate-bounce">
          {getComboLabel(combo)}
        </div>
      )}

      {/* 메인 영역 */}
      <main className="flex-1 w-full flex flex-col items-center justify-start overflow-y-auto bg-card pb-4 hide-scrollbar">
        
        {/* 프로그래스 바 */}
        <div className="w-full flex px-1 pt-1 gap-0.5 mb-1">
          {[...Array(10)].map((_, i) => (
            <div 
              key={i} 
              className={`h-0.5 flex-1 rounded-full transition-colors ${
                i < round - 1 ? 'bg-foreground' : (i === round - 1 ? 'bg-muted-foreground/40' : 'bg-muted')
              }`}
            />
          ))}
        </div>

        {/* 미션 안내 */}
        <div className="w-full px-2 py-1.5">
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-2 text-center">
            <p className="text-[11px] text-primary font-medium">
              🎯 이 피드에 <span className="font-bold">좋아요</span>한 사람이 좋아할 게시물을 추천하세요!
            </p>
          </div>
        </div>

        {/* 최근 본 게시물 - 더 강조 */}
        <div className="w-full mb-2 border-b border-border pb-2">
          
          <div className="flex items-center justify-between px-2 py-1">
            <div className="flex items-center gap-1.5">
              <div className={`w-7 h-7 rounded-full ${currentUser.categoryInfo.profileColor} flex items-center justify-center text-sm border-2 border-instagram-pink`}>
                {currentUser.history.icon}
              </div>
              <div>
                <div className="text-xs font-bold text-foreground leading-none">{currentUser.categoryInfo.username}</div>
                <div className="text-[9px] text-muted-foreground">방금 전</div>
              </div>
            </div>
            <MoreHorizontal className="w-4 h-4 text-muted-foreground"/>
          </div>

          {/* 피드 이미지 - 더 크게 */}
          <div className="w-[60%] aspect-square mx-auto bg-gradient-to-br from-muted to-secondary relative flex items-center justify-center overflow-hidden rounded-xl border-2 border-border shadow-lg my-2">
            <div className="text-5xl select-none">
              {currentUser.history.icon}
            </div>
            <Heart className="absolute w-12 h-12 text-white fill-white opacity-90 animate-heart-pop" />
          </div>

          {/* 액션 */}
          <div className="px-2 py-1 flex justify-between items-center">
            <div className="flex gap-3">
              <Heart className="w-5 h-5 text-destructive fill-destructive" />
              <MessageCircle className="w-5 h-5 text-foreground" />
              <Send className="w-5 h-5 text-foreground" />
            </div>
            <Bookmark className="w-5 h-5 text-foreground" />
          </div>

          {/* 캡션 - 태그 강조 */}
          <div className="px-2">
            <div className="text-xs font-bold text-foreground mb-0.5">좋아요 {currentUser.likes.toLocaleString()}개</div>
            <div className="text-xs text-foreground">
              <span className="font-bold">{currentUser.categoryInfo.username}</span>
              <span className="ml-1.5">{currentUser.history.name}</span>
            </div>
            <div className="text-xs text-primary font-medium mt-1">{currentUser.history.tags}</div>
          </div>

          {/* 힌트 버튼 (토글) - 시간 패널티 */}
          {hasTrap && (
            <div className="mx-2 mt-2">
              <button
                onClick={() => setShowHint(!showHint)}
                className={`w-full flex items-center justify-center gap-1.5 p-1.5 rounded-lg text-[10px] font-medium transition-colors ${
                  showHint 
                    ? 'bg-destructive/10 text-destructive border border-destructive/30' 
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {showHint ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                {showHint ? '힌트 숨기기' : '힌트 보기 (비추천 카테고리)'}
              </button>
              {showHint && currentUser.dislike && (
                <div className="mt-1.5 bg-destructive/10 border border-destructive/30 rounded-lg p-2 text-[10px] text-destructive text-center">
                  ⚠️ <strong>{currentUser.dislike}</strong> 카테고리는 스킵 확률 높음!
                </div>
              )}
            </div>
          )}
        </div>

        {/* 선택지 */}
        <div className="w-full px-2">
          <div className="flex justify-between items-center px-0.5 mb-1.5">
            <h3 className="text-foreground font-bold text-xs">📌 추천할 게시물 선택</h3>
            <span className="text-muted-foreground text-[10px]">R{round}/10</span>
          </div>
          
          <div className="space-y-1.5 pb-4">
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
                    : 'border-border hover:border-primary hover:bg-primary/5 active:scale-[0.98]'
                  }
                `}
              >
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-xl mr-2.5 shrink-0 border border-border">
                  {option.icon}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-bold text-muted-foreground truncate">{option.username}</div>
                  <div className="text-xs font-medium text-foreground truncate">{option.name}</div>
                  <div className="text-[10px] text-primary truncate">{option.tags}</div>
                </div>
                
                <div className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold ml-2 transition-colors
                  ${feedback && option.isCorrect 
                    ? 'bg-success text-success-foreground' 
                    : (feedback && option.isTrap ? 'bg-destructive text-destructive-foreground' : 'bg-primary text-primary-foreground')
                  }
                `}>
                  {feedback && option.isCorrect ? <Check className="w-3.5 h-3.5"/> : (feedback && option.isTrap ? <XCircle className="w-3.5 h-3.5"/> : '선택')}
                </div>
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* 피드백 팝업 */}
      {feedback && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-30 w-48 animate-slide-up">
          <div className={`flex flex-col items-center justify-center p-4 rounded-xl shadow-2xl backdrop-blur-md border ${
            feedback.type === 'success' 
              ? 'bg-card/95 border-success/30' 
              : 'bg-card/95 border-destructive/30'
          }`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 text-xl ${
              feedback.type === 'success' ? 'bg-success/20' : 'bg-destructive/20'
            }`}>
              {feedback.type === 'success' ? '😍' : '😰'}
            </div>
            <h4 className={`font-bold text-sm ${feedback.type === 'success' ? 'text-success' : 'text-destructive'}`}>
              {feedback.type === 'success' ? '정답!' : '오답!'}
            </h4>
            <p className="text-[10px] text-center text-muted-foreground mt-0.5">
              {feedback.message}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlgorithmFeedGame;
