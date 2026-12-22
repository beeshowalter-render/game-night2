// Gibberish Diner: one small Node server, no dependencies.
// Phones listen on an event stream and send moves with POST.
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const content = require("./content");

const PORT = process.env.PORT || 3000;
const BUILD_SECONDS = +process.env.BUILD_SECONDS || 120;
const VOTE_SECONDS = +process.env.VOTE_SECONDS || 60;
const GOAL = +process.env.GOAL || 10;
const PLATE = 54, MIN = 3, MAX = 8, MAX_ROOMS = 500, GRACE = 2000;

const rooms = new Map();
const id = n => crypto.randomBytes(n).toString("hex");
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fail = m => { throw Object.assign(new Error(m), { user: true }); };

function plate(special) {
  const words = [...shuffle(content.glue).slice(0, 25), ...shuffle(content.spice).slice(0, PLATE - 26), special];
  return shuffle(words).map((text, i) => ({ id: i, text, special: text === special }));
}
const phrase = tiles => tiles.map(t => t.text).join(" ").replace(/ -/g, "");

function view(room, me) {
  const show = room.phase === "results" || room.phase === "over";
  return {
    code: room.code, phase: room.phase, round: room.round, order: room.order, special: room.special, goal: GOAL, min: MIN,
    msLeft: room.deadline ? Math.max(0, room.deadline - Date.now()) : null,
    me: me.id, plate: me.plate, plateNo: me.plateNo, swapped: me.swapped, submitted: !!me.answer, voted: me.vote,
    players: room.players.map(p => ({
      id: p.id, name: p.name, score: p.score, on: p.streams.size > 0,
      done: room.phase === "build" ? !!p.answer : room.phase === "vote" ? p.vote !== null : false
    })),
    answers: (room.phase === "vote" || show) ? room.answers.map(a => ({
      id: a.id, text: a.text, mine: a.by === me.id,
      ...(show && { by: a.by, votes: a.votes, bonus: a.bonus })
    })) : [],
    winners: room.phase === "over" ? room.winners : []
  };
}
function push(room) {
  room.touched = Date.now();
  for (const p of room.players) {
    const msg = `data: ${JSON.stringify(view(room, p))}\n\n`;
    for (const s of p.streams) s.write(msg);
  }
}
function timer(room, seconds, next) {
  clearTimeout(room.timer);
  room.deadline = seconds ? Date.now() + seconds * 1000 : null;
  // The grace period lets phones send a half-finished answer at zero.
  if (seconds) room.timer = setTimeout(() => { next(room); push(room); }, seconds * 1000 + GRACE);
}
const draw = (room, key) => { if (!room[key]?.length) room[key] = shuffle(content[key]); return room[key].pop(); };

function startRound(room) {
  room.round++; room.phase = "build"; room.answers = [];
  room.order = draw(room, "orders"); room.special = draw(room, "specials");
  for (const p of room.players) Object.assign(p, { plate: plate(room.special), plateNo: id(4), swapped: false, answer: null, vote: null });
  timer(room, BUILD_SECONDS, startVote);
}
function startVote(room) {
  room.answers = shuffle(room.players.filter(p => p.answer)).map(p => ({ id: id(4), by: p.id, ...p.answer, votes: 0, bonus: false }));
  if (room.answers.length < 2) return finish(room);
  room.phase = "vote";
  timer(room, VOTE_SECONDS, finish);
}
function finish(room) {
  timer(room, 0);
  for (const p of room.players) { const a = room.answers.find(a => a.id === p.vote); if (a) a.votes++; }
  for (const a of room.answers) {
    a.bonus = a.usedSpecial && a.votes > 0;
    const p = room.players.find(p => p.id === a.by);
    if (p) p.score += a.votes + (a.bonus ? 1 : 0);
  }
  room.answers.sort((a, b) => b.votes - a.votes);
  const top = Math.max(...room.players.map(p => p.score));
  room.phase = top >= GOAL ? "over" : "results";
  room.winners = room.players.filter(p => p.score === top).map(p => p.id);
}
// Someone whose phone dropped off doesn't hold up the table.
function advanceIfReady(room) {
  const here = room.players.filter(p => p.streams.size);
  if (!here.length) return;
  if (room.phase === "build" && here.every(p => p.answer)) startVote(room);
  else if (room.phase === "vote" && here.every(p => p.vote !== null || !canVote(room, p))) finish(room);
}
const canVote = (room, p) => room.answers.some(a => a.by !== p.id);

function newPlayer(room, name) {
  name = String(name || "").replace(/\s+/g, " ").trim().slice(0, 14) || fail("Add your name first.");
  if (room.players.length >= MAX) fail("That table is full.");
  if (room.players.some(p => p.name.toLowerCase() === name.toLowerCase())) fail("Someone at that table has that name.");
  const p = { id: id(4), token: id(16), name, score: 0, streams: new Set(), plate: [], plateNo: "", swapped: false, answer: null, vote: null };
  room.players.push(p);
  return { code: room.code, token: p.token };
}

const actions = {
  create({ name }) {
    if (rooms.size >= MAX_ROOMS) fail("The diner is full right now. Try again soon.");
    let code;
    do code = Array.from({ length: 4 }, () => "BCDFGHJKLMNPQRSTVWXZ"[crypto.randomInt(20)]).join(""); while (rooms.has(code));
    const room = { code, phase: "lobby", round: 0, players: [], answers: [], winners: [], touched: Date.now() };
    const seat = newPlayer(room, name);
    rooms.set(code, room);
    return seat;
  },
  join({ code, name }) {
    const room = rooms.get(String(code || "").toUpperCase().trim()) || fail("No table with that code.");
    if (room.phase !== "lobby") fail("That game has already started.");
    const seat = newPlayer(room, name);
    push(room);
    return seat;
  }
};
const moves = {
  start(room) {
    if (room.phase !== "lobby") return;
    if (room.players.length < MIN) fail(`You need at least ${MIN} players.`);
    startRound(room);
  },
  swap(room, p) {
    if (room.phase !== "build" || p.answer || p.swapped) return;
    p.plate = plate(room.special); p.plateNo = id(4); p.swapped = true;
  },
  submit(room, p, { tiles, plateNo }) {
    if (room.phase !== "build" || p.answer || plateNo !== p.plateNo) return;
    if (!Array.isArray(tiles) || !tiles.length || new Set(tiles).size !== tiles.length) fail("Pick some words first.");
    const picked = tiles.map(n => p.plate.find(t => t.id === n) || fail("That word isn't on your plate."));
    p.answer = { text: phrase(picked), usedSpecial: picked.some(t => t.special) };
    advanceIfReady(room);
  },
  vote(room, p, { answer }) {
    if (room.phase !== "vote" || p.vote !== null) return;
    const a = room.answers.find(a => a.id === answer) || fail("That answer is gone.");
    if (a.by === p.id) fail("You can't vote for yourself.");
    p.vote = a.id;
    advanceIfReady(room);
  },
  next(room, p, { round }) {
    if (room.phase === "results" && round === room.round) startRound(room);
  },
  again(room) {
    if (room.phase !== "over") return;
    room.players.forEach(p => p.score = 0); room.round = 0; room.phase = "lobby";
  },
  leave(room, p) {
    room.players = room.players.filter(q => q !== p);
    for (const s of p.streams) s.end();
    if (!room.players.length) { clearTimeout(room.timer); rooms.delete(room.code); } else advanceIfReady(room);
  }
};

const page = fs.readFileSync(path.join(__dirname, "public/index.html"));
const seatOf = (code, token) => {
  const room = rooms.get(code), p = room?.players.find(p => p.token === token);
  return p ? { room, p } : null;
};
const json = (res, status, body) => { res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" }); res.end(JSON.stringify(body)); };

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://x");
    if (req.method === "GET" && url.pathname === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache", "referrer-policy": "no-referrer" });
      return res.end(page);
    }
    if (url.pathname === "/healthz") return json(res, 200, { ok: true });
    if (req.method === "GET" && url.pathname === "/events") {
      const seat = seatOf(url.searchParams.get("code"), url.searchParams.get("token"));
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache, no-transform", "x-accel-buffering": "no" });
      if (!seat) return res.end("event: gone\ndata: {}\n\n");
      const { room, p } = seat;
      p.streams.add(res);
      push(room);
      const beat = setInterval(() => res.write(": hi\n\n"), 20000);
      req.on("close", () => {
        clearInterval(beat); p.streams.delete(res);
        // Phones drop for a moment when the screen locks, so wait before moving on without them.
        setTimeout(() => { if (rooms.get(room.code) === room) { advanceIfReady(room); push(room); } }, 10000).unref();
      });
      return;
    }
    if (req.method === "POST" && url.pathname === "/api") {
      let raw = "";
      for await (const c of req) { raw += c; if (raw.length > 5000) return json(res, 413, { error: "Too big." }); }
      let body; try { body = JSON.parse(raw); } catch { fail("Bad request."); }
      if (!body || typeof body !== "object") fail("Bad request.");
      if (Object.hasOwn(actions, body.do)) return json(res, 200, actions[body.do](body));
      if (!Object.hasOwn(moves, body.do)) fail("Unknown move.");
      const seat = seatOf(body.code, body.token);
      if (!seat) return json(res, 410, { error: "That table has closed." });
      moves[body.do](seat.room, seat.p, body);
      push(seat.room);
      return json(res, 200, { ok: true });
    }
    json(res, 404, { error: "Not found." });
  } catch (e) {
    if (!e.user) console.error(e);
    if (!res.headersSent) json(res, e.user ? 400 : 500, { error: e.user ? e.message : "Something went wrong." });
  }
});
setInterval(() => {
  for (const [code, r] of rooms) if (Date.now() - r.touched > 2 * 3600e3) { clearTimeout(r.timer); for (const p of r.players) for (const s of p.streams) s.end(); rooms.delete(code); }
}, 600000).unref();
server.listen(PORT, "0.0.0.0", () => console.log(`Gibberish Diner is open on port ${PORT}`));
