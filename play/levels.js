/* 关卡清单 · 唯一真源
   以后加一个小关卡，只在这里加一条：主壳、统计条、卡片、回归断言全自动跟上。
   id 稳定不变：将来做进度存档 / 结果上报都按 id 存，换实现不清档。
   status: prototype（可玩原型）| ready（正式关）| locked（未开工，壳上可见但不可点）
   chapter：这个小关卡将来挂回哪个大关卡（章）。章本身的权威定义在
   pony-academy/game.js 的 CHAPTERS，这里只登记 id / 名称做引用，不复制章节数据，避免第二个真源。
   crossChapter：玩法主要归 shape，但考点跨到别的章时在这里标一笔。
   第二步接入协议预留：关卡结束 postMessage({type:'level:result', id, stars, elapsed})，
   主壳按 id 汇总存档；现在关卡还没上报，事件名先登记在这里。 */
window.PLAY_LEVELS = {
  version: 2,
  reportEvent: 'level:result',
  externalDeps: 0,
  chapters: [
    { id: 'shape', name: '棱角工坊', unit: '二 认识三角形和四边形', mainId: 'shape',
      note: '主线第 2 大关卡 · 5 关旧问答体系 · BOSS 碎形匠' },
    { id: 'decimal', name: '小数峡谷', unit: '一 小数的意义和加减法', mainId: 'decimal',
      note: '主线第 1 大关卡 · 米/厘米换算口径出自这一章' }
  ],
  main: {
    id: 'main-adventure',
    href: '../pony-academy/',
    tag: '完整版 · 6 组任选',
    name: '小马魔法学院 · 四年级数学冒险',
    desc: '从「小数峡谷」的小数点幽灵、奇偶字怪开始，一路打到镜塔、天平城、拼砖广场和统计图灯塔。每组自带小怪、题库、灯和 BOSS，组与组互相独立，进去就能任选，不用先通关。',
    chips: ['小数峡谷', '棱角工坊', '镜塔观测台', '天平城', '拼砖广场', '统计图灯塔'],
    levelCount: 22
  },
  levels: [
    { id: 'geometry-1', num: '原型 01', name: '图纸一', href: '../geometry/', status: 'prototype', badge: '', chapter: 'shape',
      verb: '推直角、找边缘，把图形的边缘关系判出来。',
      kp: ['图形判断', '边与角'], state: '早期原型 · 可玩' },
    { id: 'sort-room', num: '原型 02', name: '分拣室', href: '../sort/', status: 'prototype', badge: '', chapter: 'shape',
      verb: '左下「落」、右下「停」，按大屏幕的需求把图形分拣完。',
      kp: ['图形分类', '限时 20 秒 / 30 个'], state: '双表情结算 · 可玩' },
    { id: 'catch-shapes', num: '原型 03', name: '接物关', href: '../catch/', status: 'prototype', badge: '', chapter: 'shape',
      verb: '冲天而降的形状，接住这一局要的那个。',
      kp: ['形状识别', '接物选择'], state: '玩法原型 · 可玩' },
    { id: 'farm-workshop', num: '原型 04', name: '农场的工坊', href: '../farm/', status: 'prototype', badge: '最新', chapter: 'shape',
      crossChapter: 'decimal', crossNote: '米 / 厘米换算',
      verb: '小猫小猪的委托：60 秒看尺寸图纸、米/厘米选料、盖好房子挡住狼。',
      kp: ['米与厘米', '四边形的食物', '尺寸即玩法'], state: '4 关委托链 · 可玩' },
    { id: 'farm-weapon', num: '原型 05', name: '小猪要搭武器', href: '', status: 'locked', badge: '', chapter: 'shape',
      verb: '新委托筹备中，还没开工。',
      kp: ['后续性质'], state: '筹备中 · 未开工' }
  ]
};
