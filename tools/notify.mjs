// CharB本島 手機通知：由 GitHub Actions 每 10 分鐘跑一次。
// 讀 Firestore 看有沒有新日記、新回憶、新的信……有的話用 Firebase Cloud Messaging 推播到大家手機。
// 需要 GitHub Secret「FIREBASE_SERVICE_ACCOUNT」（Firebase 服務帳戶金鑰 JSON 全文）。沒設定就什麼都不做。

const LVX = [0, 10, 30, 60, 100, 150, 210, 280, 360, 430, 500];
const STAGES = [[1, '小芽芽'], [3, '見習魔女'], [5, '小魔女'], [7, '正式魔女'], [9, '大魔女'], [11, '傳說魔女']];
const lvOf = xp => LVX.filter(x => (+xp || 0) >= x).length;
const stageOf = lv => STAGES.filter(s => s[0] <= lv).pop()[1];
const cut = (s, n) => { s = String(s ?? '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; };
const tpeDate = t => new Date(t + 8 * 36e5).toISOString().slice(0, 10); // 台灣日期
const tpeHour = t => new Date(t + 8 * 36e5).getUTCHours();
export const TYPES = { diary: '新日記', comment: '留言與愛心', memory: '回憶金庫', pet: '小魔女', meet: '聚會', letter: '信件與膠囊', star: '許願星' };

// 純函式：給資料與上次狀態，回傳要送的通知與新狀態（方便測試）
export function collect(d, st, now) {
  const names = Array.isArray(d.main?.members) && d.main.members.length === 4 ? d.main.members : ['成員 A', '成員 B', '成員 C', '成員 D'];
  const who = i => names[+i] ?? '有人';
  const pet = d.pet || {}, pn = pet.name || '小魔女';
  const ev = [];
  const fresh = !st || !st.last;
  st = { last: now, seen: {}, opened: [], meet: d.main?.meet || '', lv: lvOf(pet.xp), ...(st || {}) };
  const since = st.last - 36e5, seen = { ...st.seen }, isNew = (id, ts) => +ts > since && !seen[id];
  const mark = (id, ts) => { seen[id] = +ts || now; };
  const add = e => { if (!fresh) ev.push(e); };

  for (const x of d.diary || []) if (isNew('d' + x.id, x.ts)) { mark('d' + x.id, x.ts);
    add({ type: 'diary', who: x.who, title: `📔 ${who(x.who)}寫了新日記`, body: cut(x.text, 70) || '（只有照片）', go: 'tree' }); }
  // 日記的留言與愛心
  for (const x of d.diary || []) {
    const cs = Array.isArray(x.comments) ? x.comments : [];
    for (const c of cs) if (c && c.id && isNew('dc' + c.id, c.ts)) { mark('dc' + c.id, c.ts);
      add({ type: 'comment', who: c.who, to: +x.who, title: `💬 ${who(c.who)}在你的日記留言`, body: cut(c.text, 70), go: 'tree' });
      const others = [...new Set(cs.map(o => +o.who))].filter(i => i !== +c.who && i !== +x.who);
      if (others.length) add({ type: 'comment', who: c.who, toAll: others, title: `💬 ${who(c.who)}也在${who(x.who)}的日記留言`, body: cut(c.text, 70), go: 'tree' }); }
    for (const [i, ts] of Object.entries(x.likes && typeof x.likes === 'object' ? x.likes : {})) if (+ts && isNew('dl' + x.id + ':' + i, ts)) { mark('dl' + x.id + ':' + i, ts);
      add({ type: 'comment', who: +i, to: +x.who, title: `❤️ ${who(i)}對你的日記按了愛心`, body: cut(x.text, 50) || '（照片日記）', go: 'tree' }); }
  }
  for (const x of d.memories || []) if (isNew('m' + x.id, x.ts)) { mark('m' + x.id, x.ts);
    add({ type: 'memory', who: x.who, title: `🏛️ 回憶金庫多了一個${x.kind === '成果' ? '成果' : '回憶'}`, body: `${who(x.who)}收藏了「${cut(x.title, 40)}」`, go: 'bank' }); }
  for (const x of d.dates || []) if (isNew('v' + x.id, x.ts)) { mark('v' + x.id, x.ts);
    add({ type: 'meet', who: x.by, title: '🗓️ 聚會小屋有新的候選日期', body: `${who(x.by)}提議 ${x.date}，去投「我可以」吧`, go: 'cottage' }); }
  for (const x of d.capsules || []) {
    const letter = x.to !== undefined && x.to !== null && x.to !== '';
    if (isNew('c' + x.id, x.ts)) { mark('c' + x.id, x.ts);
      add(letter ? { type: 'letter', who: x.who, to: +x.to, title: '💌 燈塔收到一封給你的信', body: `${who(x.who)}寫了一封信給你，${x.date} 才拆得開`, go: 'post' }
        : { type: 'letter', who: x.who, title: '⏳ 時光塔多了一顆膠囊', body: `${who(x.who)}封了一顆膠囊，${x.date} 開封`, go: 'tower' }); }
    // 到了拆信／開封那天（台灣早上 8 點後）提醒一次
    if (x.date && x.date <= tpeDate(now) && tpeHour(now) >= 8 && !st.opened.includes(x.id) && +x.ts < now - 6e5) {
      st.opened = [...st.opened, x.id].slice(-300);
      if (x.date === tpeDate(now)) add(letter ? { type: 'letter', to: +x.to, title: '💌 今天可以拆信了！', body: `${who(x.who)}寫給你的信送到了，去燈塔拆開吧`, go: 'post' }
        : { type: 'letter', title: '⏳ 時光膠囊開封了', body: `${who(x.who)}在以前封的膠囊，今天可以打開了`, go: 'tower' });
    }
  }
  for (const x of d.sky || []) if (isNew('s' + x.id, x.ts)) { mark('s' + x.id, x.ts);
    add({ type: 'star', who: x.who, title: '🌟 觀測台亮了一顆新的許願星', body: `${who(x.who)}許願：「${cut(x.text, 40)}」`, go: 'obs' }); }
  // 小魔女的日記（照顧紀錄），每個人合併成一則
  const by = {};
  for (const l of pet.log || []) { const id = 'p' + l.ts + ':' + l.who; if (isNew(id, l.ts)) { mark(id, l.ts); (by[l.who] = by[l.who] || []).push(String(l.what || '').replace(pn, '她')); } }
  for (const [w, L] of Object.entries(by)) add({ type: 'pet', who: +w, title: `🧙 ${pn}的日記更新了`, body: `${who(w)}${[...new Set(L)].reverse().slice(0, 3).join('、')}`, go: 'home' });
  const lv = lvOf(pet.xp);
  if (lv > st.lv) add({ type: 'pet', title: `🎉 ${pn}長大了！`, body: `升到 Lv${lv}「${stageOf(lv)}」，大家一起養的成果！`, go: 'home' });
  st.lv = Math.max(st.lv, lv);
  const meet = d.main?.meet || '';
  if (meet && meet !== st.meet) { const n = Math.round((Date.parse(meet) - Date.parse(tpeDate(now))) / 864e5);
    add({ type: 'meet', title: '🎈 聚會日期定了！', body: n > 0 ? `${meet} 見面，倒數 ${n} 天` : `${meet} 見面`, go: 'cottage' }); }
  st.meet = meet;
  for (const k in seen) if (seen[k] < now - 4 * 864e5) delete seen[k];
  return { events: ev, state: { ...st, last: now, seen } };
}

// 依每台手機的設定挑出要送誰；自己做的事不通知自己；一次最多 4 則，其餘合併
export function route(events, tokens) {
  const out = [];
  for (const [key, tk] of Object.entries(tokens || {})) {
    if (!tk || typeof tk.t !== 'string') continue;
    const off = Array.isArray(tk.off) ? tk.off : [];
    const mine = events.filter(e => !off.includes(e.type) && (e.who === undefined || +e.who !== +tk.who) && (e.to === undefined || +e.to === +tk.who) && (e.toAll === undefined || e.toAll.includes(+tk.who)));
    mine.slice(0, 4).forEach((e, i) => out.push({ key, token: tk.t, e, i }));
    if (mine.length > 4) out.push({ key, token: tk.t, e: { title: '✨ CharB本島還有更多新鮮事', body: `另外還有 ${mine.length - 4} 件，打開看看吧`, go: '' } });
  }
  return out;
}

async function main() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) { console.log('沒有設定 FIREBASE_SERVICE_ACCOUNT，略過。'); return; }
  const { default: admin } = await import('firebase-admin');
  admin.initializeApp({ credential: admin.credential.cert(JSON.parse(raw)) });
  const db = admin.firestore(), fcm = admin.messaging(), now = Date.now();
  const col = async k => (await db.collection(k).where('ts', '>', now - 3 * 864e5).get()).docs.map(x => ({ ...x.data(), id: x.id }));
  const doc = async p => (await db.doc(p).get()).data() || {};
  const caps = (await db.collection('capsules').get()).docs.map(x => ({ ...x.data(), id: x.id }));
  const [main, pet, sky, push, st] = await Promise.all([doc('config/main'), doc('config/pet'), doc('config/sky'), doc('config/push'), doc('config/notify')]);
  const d = { main, pet, sky: sky.stars || [], diary: await (async () => { const a = await col('diary'), b = (await db.collection('diary').where('cts', '>', now - 3 * 864e5).get()).docs.map(x => ({ ...x.data(), id: x.id })); const m = new Map(); [...a, ...b].forEach(x => m.set(x.id, x)); return [...m.values()]; })(), memories: await col('memories'), dates: await col('dates'), capsules: caps };
  let { events, state } = collect(d, st.last ? st : null, now);
  if (process.env.NOTIFY_TEST === 'true') events = [{ type: 'test', title: '🔔 CharB本島通知測試', body: '收到這則，代表通知設定成功了！', go: '' }, ...events];
  const sends = route(events, push.tokens);
  console.log(`新事件 ${events.length} 件，要送 ${sends.length} 則，手機 ${Object.keys(push.tokens || {}).length} 台`);
  const dead = new Set();
  for (const s of sends) {
    try {
      await fcm.send({ token: s.token, data: { title: s.e.title, body: s.e.body, go: s.e.go || '', tag: (s.e.type || 'x') + (s.i ?? '') },
        webpush: { headers: { Urgency: 'high', TTL: '86400' } } });
    } catch (err) {
      const c = err?.errorInfo?.code || err?.code || '';
      console.log('送失敗', s.key.slice(0, 6), c);
      if (/registration-token-not-registered|invalid-registration-token|invalid-argument/.test(c)) dead.add(s.key);
    }
  }
  await db.doc('config/notify').set(state);
  if (dead.size) await db.doc('config/push').update(Object.fromEntries([...dead].map(k => ['tokens.' + k, admin.firestore.FieldValue.delete()])));
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(e => { console.error(e); process.exit(1); });
