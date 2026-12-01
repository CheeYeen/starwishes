/* =========================================================
 *  生日小宇宙 · 配置文件
 *  只需要改这个文件，就能换名字、日期、信件、照片和音乐。
 *  {name} 会自动替换成寿星名字，{from} 会替换成你的署名。
 * ========================================================= */
window.BIRTHDAY = {
  name: '名字',            // 寿星的名字 / 称呼
  from: '署名',            // 你的署名
  date: '2026-12-09',      // 生日日期（YYYY-MM-DD）

  subtitleEn: 'May your wishes find their stars.',
  subtitleZh: '愿你每一岁的光，都自由而明亮。',

  // 信件：每一项是一段
  letterTitle: '亲爱的 {name}：',
  letter: [
    '生日快乐！今天是属于你的日子，我把这一年想对你说的话，都悄悄藏进了这片小宇宙里。',
    '愿你像那些毛绒绒的星星人一样，永远软软的、亮亮的，被很多很多可爱包围；也像 9 号和 17 号一样，在自己的赛场上，每一脚都踢得漂亮。',
    '谢谢你出现在我的生活里。那些一起笑过、一起走过的日子，都挂在这棵树上了——转一转，就能看见。',
    '新的一岁，愿你的每个愿望，都找到属于它的星星。',
  ],
  letterSign: '永远站在你这边的 {from}',

  // 照片：把图片放进 photos/ 文件夹，文件名对上就会显示。
  // 找不到的图片会自动忽略；一张都没有时显示占位图。
  photos: [
    { src: 'photos/01.jpg', date: '', caption: '在这里写一句回忆' },
    { src: 'photos/02.jpg', date: '', caption: '在这里写一句回忆' },
    { src: 'photos/03.jpg', date: '', caption: '在这里写一句回忆' },
    { src: 'photos/04.jpg', date: '', caption: '在这里写一句回忆' },
    { src: 'photos/05.jpg', date: '', caption: '在这里写一句回忆' },
    { src: 'photos/06.jpg', date: '', caption: '在这里写一句回忆' },
    { src: 'photos/07.jpg', date: '', caption: '在这里写一句回忆' },
    { src: 'photos/08.jpg', date: '', caption: '在这里写一句回忆' },
    { src: 'photos/09.jpg', date: '', caption: '在这里写一句回忆' },
    { src: 'photos/10.jpg', date: '', caption: '在这里写一句回忆' },
  ],

  // 「散开」时飘出来的小卡片
  messages: [
    { text: 'You are amazing ✦', sub: '写给 {name}' },
    { text: 'Make a wish!', sub: '许个愿吧' },
    { text: 'Fortune Cookie', sub: '今年好运满格' },
    { text: 'Shine on ★', sub: '一直闪闪发光' },
  ],

  // 球衣挂饰（只有颜色和号码，没有队徽和赞助商标志）
  jerseys: [
    { name: 'HAALAND', number: '9', color: '#8ec5ea', trim: '#ffffff', goal: true,
      message: '⚽ 12.09 → 9 号 · 生日进球！' },
    { name: 'OLISE', number: '17', color: '#c8102e', trim: '#d8b46a', goal: false,
      message: '17 号 OLISE · 送你一脚世界波 ✦' },
  ],

  // 背景音乐：把 mp3 放进 music/ 文件夹并命名为 bgm.mp3
  music: 'music/bgm.mp3',
};
