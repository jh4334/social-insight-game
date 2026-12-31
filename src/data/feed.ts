export interface Post {
  name: string;
  icon: string;
  tags: string;
}

export interface Category {
  label: string;
  profileColor: string;
  posts: Post[];
}

export const feedData = {
  fashion: {
    label: '패션/뷰티',
    profileColor: 'bg-purple-100',
    posts: [
      { name: '봄 신상 OOTD 룩북', icon: '👗', tags: '#데일리룩 #봄코디' },
      { name: '데일리 메이크업 튜토리얼', icon: '💄', tags: '#메이크업 #뷰티꿀팁' },
      { name: '신상 가방 언박싱', icon: '👜', tags: '#언박싱 #내돈내산' },
      { name: '명품 하울 & 리뷰', icon: '🛍️', tags: '#하울 #쇼핑' },
      { name: '헤어 스타일링 꿀팁', icon: '💇‍♀️', tags: '#헤어스타일 #단발' }
    ]
  },
  travel: {
    label: '여행/감성',
    profileColor: 'bg-blue-100',
    posts: [
      { name: '감성 캠핑 불멍', icon: '⛺️', tags: '#캠핑 #불멍' },
      { name: '제주도 핫플 브이로그', icon: '🍊', tags: '#제주여행 #브이로그' },
      { name: '5성급 호캉스 리뷰', icon: '🏨', tags: '#호캉스 #휴가' },
      { name: '유럽 여행지 추천', icon: '✈️', tags: '#유럽여행 #여행스타그램' },
      { name: '서울 야경 드라이브', icon: '🌃', tags: '#드라이브 #야경' }
    ]
  },
  tech: {
    label: '게임/테크',
    profileColor: 'bg-gray-200',
    posts: [
      { name: '최신 스마트폰 리뷰', icon: '📱', tags: '#테크 #얼리어답터' },
      { name: '롤(LOL) 슈퍼플레이', icon: '🎮', tags: '#롤 #게임하이라이트' },
      { name: '데스크 셋업 소개', icon: '🖥️', tags: '#데스크테리어 #개발자' },
      { name: '코딩 입문 꿀팁', icon: '💻', tags: '#코딩 #프로그래밍' },
      { name: '신작 게임 플레이', icon: '🕹️', tags: '#스팀게임 #콘솔' }
    ]
  },
  pet: {
    label: '반려동물',
    profileColor: 'bg-yellow-100',
    posts: [
      { name: '고양이 꾹꾹이 ASMR', icon: '🐱', tags: '#냥스타그램 #집사' },
      { name: '강아지 산책 브이로그', icon: '🐶', tags: '#댕댕이 #산책' },
      { name: '햄스터 해바라기씨 먹방', icon: '🐹', tags: '#햄스터 #먹방' },
      { name: '말하는 앵무새', icon: '🦜', tags: '#앵무새 #개인기' },
      { name: '아기 수달 수영 교실', icon: '🦦', tags: '#수달 #힐링' },
      { name: '토끼의 간식 시간', icon: '🐰', tags: '#토끼 #간식' },
      { name: '거북이와 햇볕 쬐기', icon: '🐢', tags: '#거북이 #일광욕' }
    ]
  }
} satisfies Record<string, Category>;
