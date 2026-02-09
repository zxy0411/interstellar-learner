
import { Flashcard, Subject } from '../types';

export const PRELOADED_SUBJECTS: Subject[] = [
  { id: 'dev-1', name: '预制星图：量子物理', parentId: null, level: 'category' },
  { id: 'dev-2', name: '波粒二象性', parentId: 'dev-1', level: 'chapter', documentUrl: '量子力学中，波粒二象性是指所有物质和能量都同时具备波和粒子的特性。这一概念由德布罗意在1924年提出。爱因斯坦的光电效应证明了光的粒子性，而双缝干涉实验证明了电子的波动性。', documentType: 'text', documentName: '量子基础导论.txt' }
];

export const PRELOADED_CARDS: Flashcard[] = [
  {
    id: 'pc-1',
    subjectId: 'dev-2',
    front: '谁提出了物质波的概念？',
    back: '德布罗意 (Louis de Broglie) 在1924年的博士论文中提出了物质波假说，认为微观粒子也具有波动性。',
    keywords: ['德布罗意', '1924', '物质波'],
    hotspots: [],
    nextReview: Date.now(),
    interval: 1,
    repetition: 0,
    easiness: 2.5,
    lastScore: 0
  },
  {
    id: 'pc-2',
    subjectId: 'dev-2',
    front: '证明光粒子性的关键实验是？',
    back: '光电效应实验。爱因斯坦通过解释该实验，提出了光量子的概念，并因此获得诺贝尔奖。',
    keywords: ['光电效应', '爱因斯坦', '光量子'],
    hotspots: [],
    nextReview: Date.now(),
    interval: 1,
    repetition: 0,
    easiness: 2.5,
    lastScore: 0
  }
];
