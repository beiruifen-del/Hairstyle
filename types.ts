
export type HairStyleType = 
  | 'short-bob' 
  | 'long-wavy' 
  | 'pixie-cut' 
  | 'shoulder-length' 
  | 'curly-perm' 
  | 'straight-long'
  | 'wolf-cut'
  | 'french-bob'
  | 'curtain-bangs-long'
  | 'shag-cut'
  | 'butterfly-cut'
  | 'curtain-fringe'
  | 'buzz-cut'
  | 'side-undercut'
  | 'messy-bun';

export type HairColorHSB = {
  h: number; // 0-360
  s: number; // 0-100
  b: number; // 0-100
};

export interface HairConfig {
  style: HairStyleType;
  color: HairColorHSB;
  hasBangs: boolean;
  volume: number; // 1 to 5
}

export const HAIR_STYLES: { id: HairStyleType; name: string; description: string }[] = [
  { id: 'short-bob', name: '经典波波', description: '利落短发，修饰颌骨' },
  { id: 'long-wavy', name: '浪漫大波浪', description: '蓬松卷发，尽显优雅' },
  { id: 'pixie-cut', name: '中性精灵头', description: '超短剪裁，突出五官' },
  { id: 'shoulder-length', name: '温婉锁骨发', description: '长度适中，柔和脸部轮廓' },
  { id: 'curly-perm', name: '复古羊毛卷', description: '高蓬松度，增加发量感' },
  { id: 'straight-long', name: '柔顺黑长直', description: '经典百搭，清纯动人' },
  { id: 'wolf-cut', name: '酷飒狼尾', description: '层次丰富，极具个性' },
  { id: 'french-bob', name: '法式短波波', description: '自带刘海，慵懒精致' },
  { id: 'curtain-bangs-long', name: '八字刘海长发', description: '修饰宽额头，视觉瘦脸' },
  { id: 'shag-cut', name: '复古鲻鱼头', description: '破碎感十足，摩登风范' },
  { id: 'butterfly-cut', name: '蝴蝶剪', description: '灵动层次感，极具空气感' },
  { id: 'curtain-fringe', name: '法式碎刘海', description: '自然垂落，修饰太阳穴' },
  { id: 'buzz-cut', name: '圆寸/寸头', description: '大胆前卫，极简轮廓' },
  { id: 'side-undercut', name: '侧分大油头', description: '复古商务，气场全开' },
  { id: 'messy-bun', name: '慵懒盘发', description: '高位丸子，元气减龄' }
];

export const TREND_GALLERY = [
  { name: '灵动蝴蝶剪', url: 'https://images.unsplash.com/photo-1620331311520-246422fd82f9?auto=format&fit=crop&q=80&w=400', tag: '法式' },
  { name: '酷飒狼尾剪', url: 'https://images.unsplash.com/photo-1595476108010-b4d1f8717368?auto=format&fit=crop&q=80&w=400', tag: '个味' },
  { name: '复古锁骨发', url: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&q=80&w=400', tag: '优雅' },
  { name: '日系高层次', url: 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&q=80&w=400', tag: '自然' },
  { name: '极简圆寸头', url: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=400', tag: '极简' },
  { name: '慵懒羊毛卷', url: 'https://images.unsplash.com/photo-1584297141882-2dfd2408fa3d?auto=format&fit=crop&q=80&w=400', tag: '复古' }
];
