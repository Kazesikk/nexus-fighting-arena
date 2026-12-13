import "./ui/style.css";
import { Circuit, story, tasks } from "./combat/circuit";
let run: Circuit,
  task = 0,
  size = 4,
  branch = 0,
  modifiers = true;
import { Stage } from "./rendering/scene";
import { audio, track, sound, speak } from "./audio";
import { Controls, short, clear } from "./input";
import { persist, restore, save, settings as S, apply } from "./settings";
import {
  region,
  regions,
  factions,
  caps,
  commands,
  costumes,
  defaults,
  difficulty,
  file,
  modes,
  paint,
  presets,
  roster,
  stages,
  artNames,
  motions,
} from "./content";
import { Match, rules, attacks, type Rules } from "./combat/match";
import { icon, logo } from "./ui/icons";
import {
  btn,
  esc,
  foot,
  fx,
  heading,
  major,
  navigate,
  open,
  screen,
  select,
} from "./ui/dom";
const stats = document.querySelector<HTMLElement>("#stats")!;
let state = "menu",
  stage: Stage,
  match: Match | undefined,
  picks = [0, 1, 1, 0],
  idx = 0,
  opt = { ...rules },
  scores = [0, 0],
  round = 1,
  intro = 0,
  ended = 0,
  acc = 0,
  serial = 0,
  update = "";
const controls = new Controls(key, () => state === "fight");
for (const k of ["pointerdown", "keydown"])
  addEventListener(k, audio, { once: true });
const cycle = (n: number, max: number) => (n + max) % max;
const thumb = (i: number) =>
  '<img src="' + file("f" + i + ".png") + '" alt="">';
const label = (s: string) => '<div class="eyebrow">' + s + "</div>";
const titles = [
  "Player 01",
  "Challenger",
  "Chain Artist",
  "Gatekeeper",
  "Rift Legend",
  "Arena Sovereign",
];
const banners = [
  "#ff5428",
  "#52d9ff",
  "#ebb931",
  "#c673fa",
  "#2cebbc",
  "#ff496e",
];
const victories = ["win", "salute", "defiant", "triumph", "victory"];
const xp = () => Math.floor(save.xp / 500) + 1;
function visuals() {
  document.body.className =
    (S.reduce ? "reduce " : "") + (S.contrast ? "contrast" : "");
  document.body.dataset.safe = String(S.colors);
  document.documentElement.style.setProperty("--ui", String(S.scale / 100));
}
function home() {
  ++serial;
  match = undefined;
  state = "menu";
  track(-1);
  intro = 0;
  ended = 0;
  const hero = save.hero;
  void stage.set("menu", 0, [hero]).catch(fail);
  function change(d: number) {
    save.hero = cycle(hero + d, roster.length);
    persist();
    home();
  }
  open(
    "",
    () =>
      logo +
      btn(
        `<div style="--accent:${banners[save.banner]}">${titles[save.title]}<small>${save.xp % 500} / 500 XP</small><div class="xp"><i style="width:${(save.xp % 500) / 5}%"></i></div></div><div class="level"><em>LV</em> ${xp()}</div>`,
        career,
        "profile",
      ) +
      "<nav>" +
      ["Quick Play", "Fight Modes", "Fighters", "Career", "Settings", "Extras"]
        .map((s, i) =>
          btn(
            icon(i) + s,
            [
              () => choose(0, true),
              modeScreen,
              collection,
              career,
              settings,
              extras,
            ][i],
            "nav",
          ),
        )
        .join("") +
      "</nav>" +
      `<div class="hero"><small>${String(hero + 1).padStart(2, "0")} &nbsp; / &nbsp; ${roster[hero][1]}</small><div>${btn("‹", () => change(-1), "circle", "Previous fighter")}<span class="display">${roster[hero][0]}</span>${btn("›", () => change(1), "circle", "Next fighter")}</div></div>` +
      foot(
        update
          ? "Update available • Extras"
          : "Nexus &nbsp; / &nbsp; v" + __VERSION__,
        true,
      ),
    undefined,
    1,
  );
}
function modeScreen() {
  state = "modes";
  open(
    "panel",
    () =>
      '<div class="sheet">' +
      heading("Play locally", "Fight Modes") +
      '<div class="grid">' +
      modes
        .map(([title, desc], i) =>
          btn(
            "<div>" + title + "<p>" + desc + "</p></div>",
            () => choose(i),
            "row",
          ),
        )
        .join("") +
      "</div></div>" +
      foot("Select a mode"),
    home,
  );
}
function choose(i: number, quick = false) {
  opt = { ...rules, mode: modes[i][0], level: S.level };
  idx = save.stage;
  picks = [
    save.hero,
    (save.hero + 1) % roster.length,
    (save.hero + 2) % roster.length,
    (save.hero + 3) % roster.length,
  ];
  task = 0;
  branch = 0;
  size = 4;
  modifiers = true;
  run = new Circuit(opt, picks, idx);
  if (quick) start();
  else setup();
}
function setup(focus = 0) {
  state = "setup";
  const local = ["Two Player", "Tournament"].includes(opt.mode);
  const option = (title: string, value: string, fn: () => void, i: number) =>
    btn(
      title + "<strong>" + value + " ›</strong>",
      () => {
        fn();
        setup(i);
      },
      "row",
    );
  const advance = (
    field: "time" | "wins" | "regen" | "power",
    values: number[],
  ) => {
    opt[field] = values[(values.indexOf(opt[field]) + 1) % values.length];
  };
  open(
    "panel",
    () =>
      '<div class="sheet">' +
      heading("Match setup", opt.mode) +
      '<div class="stack">' +
      (run.tournament
        ? major("Seed bracket", start)
        : opt.mode === "Randomizer"
          ? major("Roll lineup", start)
          : major("Choose fighters", () => pick(0))) +
      (local
        ? ""
        : option(
            "Difficulty",
            difficulty[opt.level],
            () => {
              opt.level = cycle(opt.level + 1, 7);
            },
            1,
          )) +
      (opt.mode === "Custom Match"
        ? option(
            "Timer",
            opt.time + " s",
            () => advance("time", [30, 45, 60, 90, 120]),
            2,
          ) +
          option(
            "First to",
            String(opt.wins),
            () => advance("wins", [1, 2, 3]),
            3,
          ) +
          option(
            "Recharge",
            opt.regen + "×",
            () => advance("regen", [0.5, 1, 1.5, 2]),
            4,
          ) +
          option(
            "Damage",
            opt.power + "×",
            () => advance("power", [0.5, 1, 1.5, 2]),
            5,
          )
        : "") +
      (run.tournament
        ? option(
            "Participants",
            String(size),
            () => {
              size = size === 4 ? 8 : 4;
            },
            1,
          )
        : "") +
      (opt.mode === "Challenges"
        ? option(
            "Goal",
            tasks[task],
            () => {
              task = cycle(task + 1, 4);
            },
            2,
          )
        : "") +
      (opt.mode === "Randomizer"
        ? option(
            "Modifiers",
            modifiers ? "On" : "Off",
            () => {
              modifiers = !modifiers;
            },
            2,
          )
        : "") +
      btn("How to play", () => moves(() => setup()), "row") +
      "</div></div>" +
      foot("Local play"),
    modeScreen,
    focus,
  );
}
function pick(side: number, page = Math.floor(picks[side] / 8), group = -1) {
  state = "pick";
  const slots = opt.mode === "Tag Team" ? 4 : run.path ? 1 : 2;
  const name =
    side === 0 ? "Player 01" : side === 1 ? "Rival" : "Reserve " + (side - 1);
  const go = () => {
    if (side + 1 < slots) pick(side + 1);
    else if (opt.mode === "Story") prologue();
    else arena();
  };
  const pool = roster
    .map((_, i) => i)
    .filter((i) => group < 0 || roster[i][2] === factions[group]);
  const pages = Math.ceil(pool.length / 8);
  const show = (i: number) => {
    picks[side] = i;
    pick(side, Math.floor(pool.indexOf(i) / 8), group);
  };
  const filter = () => {
    let n = group;
    do {
      n = ((n + 2) % (factions.length + 1)) - 1;
    } while (n !== -1 && !roster.some((r) => r[2] === factions[n]));
    pick(side, 0, n);
  };
  const slotsOnPage = pool.slice(page * 8, (page + 1) * 8);
  void stage
    .set("preview", idx, side >= 2 ? picks.slice(2, 4) : picks.slice(0, 2))
    .catch(fail);
  const r = roster[picks[side]];
  open(
    "select",
    () =>
      `<div class="pick"><div class="name">${label("Select • " + name)}<h1>${r[0]}</h1><p>${r[1]} &nbsp; / &nbsp; ${r[2]}</p><p>${r[5]}</p></div><div class="name">${label(opt.mode)}<h2>${roster[picks[0]][0]} &nbsp; vs &nbsp; ${roster[picks[1]][0]}</h2></div></div>
 <div class="roster">${btn("‹", () => pick(side, cycle(page - 1, pages), group), "circle", "Previous roster page")}${slotsOnPage.map((i) => btn(thumb(i) + "<span>" + roster[i][0] + "</span>", () => show(i), "tile " + (picks[side] === i ? "chosen" : ""))).join("")}${btn("›", () => pick(side, cycle(page + 1, pages), group), "circle", "Next roster page")}${major("Lock in", go)}</div><div class="picker-tools">${btn(group === -1 ? "All factions" : factions[group], filter)}${btn("Random", () => show(pool[Math.floor(Math.random() * pool.length)]))}<small>${page + 1} / ${pages}</small></div>` +
      foot("Choose " + name),
    () => (side ? pick(side - 1) : setup()),
    slotsOnPage.length + 2,
  );
}
function arena(page = Math.floor(idx / 6), group = -1) {
  state = "arena";
  const pool = stages
    .map((_, i) => i)
    .filter((i) => group < 0 || region(i) === group);
  const pages = Math.ceil(pool.length / 6);
  const list = pool.slice(page * 6, (page + 1) * 6);
  const preview = (i: number) => {
    idx = i;
    arena(Math.floor(pool.indexOf(i) / 6), group);
  };
  const filter = () => arena(0, ((group + 2) % (regions.length + 1)) - 1);
  void stage.set("preview", idx, []).catch(fail);
  open(
    "select",
    () =>
      '<div class="pick"><div>' +
      heading("Choose arena", stages[idx][0]) +
      "<p>" +
      stages[idx][1] +
      "</p></div>" +
      major("Fight", start) +
      '</div><div class="roster">' +
      btn(
        "‹",
        () => arena(cycle(page - 1, pages), group),
        "circle",
        "Previous stages",
      ) +
      list
        .map((i) =>
          btn(
            '<img src="' +
              file("a" + i + ".png") +
              '"><span>' +
              stages[i][0] +
              "</span>",
            () => preview(i),
            "tile stage " + (idx === i ? "chosen" : ""),
          ),
        )
        .join("") +
      btn(
        "›",
        () => arena(cycle(page + 1, pages), group),
        "circle",
        "Next stages",
      ) +
      '</div><div class="picker-tools">' +
      btn(group === -1 ? "All regions" : regions[group], filter) +
      btn("Random", () =>
        preview(pool[Math.floor(Math.random() * pool.length)]),
      ) +
      "<small>" +
      (page + 1) +
      " / " +
      pages +
      "</small></div>" +
      foot("Arena select"),
    () => pick(opt.mode === "Tag Team" ? 3 : run.path ? 0 : 1),
  );
}
function prologue() {
  state = "story";
  const choice = (n: number) => {
    branch = n;
    start();
  };
  open(
    "dim",
    () =>
      '<div class="center">' +
      heading(roster[picks[0]][0], story[0][0]) +
      "<p>" +
      roster[picks[0]][4] +
      "</p><p>" +
      story[0][1] +
      '</p><div class="flex">' +
      major("Follow Nyx", () => choice(1)) +
      btn("Find Atlas", () => choice(2)) +
      "</div></div>",
    () => pick(0),
  );
}
function start() {
  if (run?.first !== undefined && run.leg > 0) opt.level = run.first;
  if (opt.mode === "Randomizer") {
    picks = [0, 1].map(() => Math.floor(Math.random() * roster.length));
    idx = Math.floor(Math.random() * stages.length);
    opt.regen = modifiers ? (Math.random() > 0.5 ? 2 : 0.5) : 1;
    opt.power = modifiers ? (Math.random() > 0.5 ? 1.5 : 0.75) : 1;
  }
  run = new Circuit(opt, picks, idx);
  run.size = size;
  run.task = task;
  run.branch = branch;
  run.init();
  bout();
}
function bout() {
  round = 1;
  scores = [0, 0];
  idx = run.arena;
  if (!(
    run.path ||
    run.tournament ||
    ["Randomizer", "Challenges", "Time Attack"].includes(opt.mode)
  )) {
    void loadRound();
    return;
  }
  state = "brief";
  match = undefined;
  void stage.set("preview", idx, picks.slice(0, 2)).catch(fail);
  const scene = story[run.leg === 0 ? branch : 3];
  const text = run.tournament
    ? "Remaining bracket • " +
      run.entrants.map((id) => roster[id][0]).join(" / ") +
      (run.next.length
        ? " • Qualified " + run.next.map((id) => roster[id][0]).join(", ")
        : "")
    : opt.mode === "Story"
      ? scene[1]
      : opt.mode === "Challenges"
        ? run.objective
        : opt.mode === "Time Attack"
          ? "Win by knockout in 30 seconds."
          : opt.mode === "Randomizer"
            ? opt.power + "× damage • " + opt.regen + "× regeneration"
            : opt.mode === "Survival"
              ? Math.ceil(run.hp) + "% health remaining"
              : difficulty[opt.level] +
                " • Fight " +
                (run.leg + 1) +
                " of " +
                run.line.length;
  open(
    "select",
    () =>
      '<div class="pick"><div>' +
      heading(
        opt.mode + " • " + (run.leg + 1),
        opt.mode === "Story"
          ? scene[0]
          : roster[picks[0]][0] + " vs " + roster[picks[1]][0],
      ) +
      '<p style="max-width:50rem">' +
      text +
      '</p></div></div><div class="roster">' +
      major("Begin duel", () => void loadRound()) +
      (run.tournament
        ? btn("Rotate seeds", () => {
            run.entrants.push(run.entrants.shift()!);
            run.prepare();
            bout();
          })
        : "") +
      "</div>" +
      foot(stages[idx][0]),
    modeScreen,
  );
}
async function loadRound() {
  const token = ++serial;
  state = "load";
  match = undefined;
  clear();
  open(
    "dim",
    () =>
      '<div class="center">' +
      label(stages[idx][0]) +
      "<h1>" +
      roster[picks[0]][0] +
      ' <span style="color:var(--accent)">VS</span> ' +
      roster[picks[1]][0] +
      "</h1><small>Preparing arena</small></div>",
    home,
  );
  try {
    await stage.set("fight", idx, picks.slice(0, 2));
    if (token !== serial) return;
    await stage.renderer.compileAsync(stage.scene, stage.cam);
    if (token !== serial) return;
    match = new Match(picks, opt, 104729 + 101 * run.leg + 17 * (round - 1));
    match.p[0].hp = run.hp;
    save.stage = idx;
    persist();
    speak(
      [
        "The storm remembers.",
        "Keep the fire alive.",
        "I remember summer.",
        "The pass will hold.",
        "Watch your shadow.",
        "I carry the stars.",
        "Try to keep up.",
        "One gate remains.",
      ][picks[0]] ?? roster[picks[0]][4].split(".")[0],
      true,
      picks[0],
    );
    intro = S.skip || opt.mode === "Training" ? 0 : 1.75;
    ended = 0;
    acc = 0;
    track(idx);
    hud();
    if (!S.voices) speak("Round " + round);
  } catch (e) {
    fail(e);
  }
}
function hud() {
  state = "fight";
  clear();
  open(
    "game",
    () => '<div id="meters"></div>' + btn("Ⅱ", pause, "pause", "Pause (Esc)"),
    pause,
  );
  meters();
}
let oldText = "",
  lastMeters = -1;
function meters() {
  if (!match) return;
  const m = match;
  const bar = (n: number, thin = false, color = "") =>
    `<div class="bar ${thin ? "thin" : ""}"><i style="width:${n}%;${color ? "background:" + color : ""}"></i></div>`;
  const player = (i: number) => {
    const p = m.p[i];
    return `<div class="sidebars ${i ? "right" : ""}">${thumb(p.id)}<div><div class="flex spread"><h3>${roster[p.id][0]} &nbsp; <small>${"◆".repeat(scores[i])}${"◇".repeat(Math.max(0, opt.wins - scores[i]))}</small></h3><b>${Math.ceil(p.hp)}%</b></div>${bar(p.hp)}${bar(Math.round(p.guard), true, "#bbcbef")}${bar(Math.round(p.stamina), true, "#ffb942")}</div>${p.combo > 1 ? '<div class="combo">' + p.combo + " HITS</div>" : ""}</div>`;
  };
  const energy = m.p
    .map(
      (p, i) =>
        `<div class="energy ${i ? "right" : ""}"><div class="flex spread"><strong>${Math.floor(p.energy)} &nbsp; ${p.energy >= 100 ? "ULTIMATE" : p.energy >= 40 ? "SUPER" : "ENERGY"}</strong><small>${opt.mode === "Tag Team" ? roster[p.reserveId][0] + " " + Math.round(p.reserve) + "%" : p.cd[3] ? "RECHARGE" : "SPECIAL ◆"}</small></div>${bar(Math.floor(p.energy))}</div>`,
    )
    .join("");
  const practice = opt.mode === "Training";
  const str =
    `<div class="hud">${player(0)}<div class="mid"><strong>${practice ? "∞" : Math.ceil(m.remaining / 60)}</strong><small>R ${round}</small></div>${player(1)}</div>${energy}` +
    (practice
      ? '<div class="help">Reset [R] &nbsp; • &nbsp; Esc for moves &nbsp; | &nbsp; ' +
        m.p[0].history
          .map((k) => commands.filter((_, j) => Number(k) & (1 << j)).join("+"))
          .join(" ← ") +
        "</div>"
      : opt.mode === "Challenges"
        ? '<div class="help">' + run.objective + "</div>"
        : "");
  if (str !== oldText || !document.querySelector("#meters")?.firstChild) {
    document.querySelector("#meters")!.innerHTML = str;
    oldText = str;
  }
  const msg =
    ended > 0
      ? opt.mode === "Challenges" && run.goalMet(m)
        ? "Goal!"
        : m.winner === 2
          ? "Draw"
          : m.remaining
            ? "K.O."
            : "Time"
      : intro > 0.58
        ? "Round " + round
        : intro > 0
          ? "Fight"
          : m.cinema && !S.reduce
            ? "Nexus"
            : "";
  if (msg !== fx.textContent) fx.innerHTML = msg ? "<b>" + msg + "</b>" : "";
}
function pause() {
  state = "paused";
  clear();
  open(
    "dim",
    () =>
      '<div class="center">' +
      heading(opt.mode, "Paused") +
      '<div class="stack">' +
      major("Resume", hud) +
      btn("Move list", () => moves(pause), "row") +
      (opt.mode === "Training"
        ? btn(
            "Dummy <strong>" +
              ["Stand", "Guard", "Jump", "Fight"][opt.bot] +
              "</strong>",
            () => {
              opt.bot = cycle(opt.bot + 1, 4);
              pause();
              select(2);
            },
            "row",
          ) + btn("Reset positions", start, "row")
        : "") +
      btn("Restart match", start, "row") +
      btn("Main menu", home, "row") +
      "</div></div>",
    hud,
  );
}
function finish() {
  const m = match!,
    w = m.winner;
  if (w < 2) scores[w]++;
  if (w !== 2 && scores[w] < opt.wins) {
    round++;
    void loadRound();
    return;
  }
  state = "end";
  const [a, b] = m.p,
    watch = opt.mode === "AI vs AI",
    won =
      w === 0 &&
      !(
        opt.mode === "Challenges" &&
        !run.goalMet(m) &&
        !(task === 3 && a.lastHit >= 3)
      );
  const gained = watch ? 0 : won ? 155 : 55;
  if (!watch) {
    save.xp += gained;
    save.mastery[a.id] += gained;
    save.combo = Math.max(save.combo, a.best);
    if (won) save.wins++;
    else if (w === 1) save.losses++;
  }
  const outcome = run.record(m, w);
  const next = outcome === "next" || outcome === "retry";
  if (outcome === "champion") save.cups++;
  if (
    opt.mode === "Challenges" &&
    outcome === "clear" &&
    !save.challenges.includes(task)
  )
    save.challenges.push(task);
  if (
    opt.mode === "Time Attack" &&
    won &&
    outcome !== "lost" &&
    (save.fastest === 0 || m.t < save.fastest)
  )
    save.fastest = m.t;
  const caption =
    outcome === "champion"
      ? roster[m.p[w].id][0] + " • Champion"
      : outcome === "clear"
        ? "Cleared"
        : outcome === "lost"
          ? "Run ended"
          : w === 2
            ? "Draw"
            : roster[m.p[w].id][0] + " wins";
  const extra =
    opt.mode === "Survival"
      ? run.won + " rivals defeated"
      : opt.mode === "Time Attack"
        ? (m.t / 60).toFixed(2) + " seconds"
        : opt.mode === "Story" && outcome === "clear"
          ? branch === 1
            ? "Nyx holds the mirror steady. The missing voices guide the last train home."
            : "Atlas anchors the seal. The city wakes beneath an unfamiliar, peaceful sky."
          : opt.mode === "Challenges"
            ? run.objective
            : "";
  save.history.unshift(
    roster[a.id][0] +
      " vs " +
      roster[b.id][0] +
      " • " +
      caption +
      " • " +
      opt.mode,
  );
  save.history.length = Math.min(50, save.history.length);
  persist();
  speak(caption);
  open(
    "dim",
    () =>
      '<div class="center">' +
      heading(opt.mode + " • " + scores.join(" / "), caption) +
      "<p>" +
      extra +
      "</p><p>Last round &nbsp; / &nbsp; Hits " +
      a.hits +
      " – " +
      b.hits +
      " &nbsp; / &nbsp; Best combo " +
      a.best +
      " – " +
      b.best +
      " &nbsp; / &nbsp; +" +
      gained +
      ' XP</p><div class="flex">' +
      (next
        ? major("Continue", () => {
            run.advance();
            bout();
          })
        : major(run.path || run.tournament ? "New run" : "Rematch", start) +
          btn("Match setup", () =>
            choose(modes.findIndex((x) => x[0] === opt.mode)),
          )) +
      btn("Main menu", home) +
      "</div></div>",
    home,
  );
}
function key(k: string) {
  if (state === "fight") {
    if (k === "Escape") pause();
    if (k === "Enter" || k === "Space") intro = 0;
    if (k === "KeyR" && opt.mode === "Training") start();
  } else if (k === "bound") {
    persist();
    bindings();
  } else navigate(k);
}
function fail(e: unknown) {
  console.error(e);
  state = "error";
  open(
    "dim",
    () =>
      '<div class="center"><h2>Unable to load arena</h2><p>' +
      esc(String(e)) +
      "</p>" +
      btn("Reload", () => location.reload()) +
      "</div>",
  );
}
let last = 0,
  rendered = 0,
  fpsTime = 0,
  count = 0;
function loop(now: number) {
  requestAnimationFrame(loop);
  const dt = last ? Math.min(0.4, (now - last) / 1000) : 0;
  last = now;
  controls.poll();
  if (state === "fight" && match) {
    if (intro > 0) {
      if (intro > 0.58 && intro - dt <= 0.58) speak("Fight");
      intro = Math.max(0, intro - dt);
      clear();
    } else if (ended) {
      ended += dt;
      if (ended > 1.65) {
        finish();
        return;
      }
    } else {
      acc += dt;
      while (acc >= 1 / 60) {
        acc -= 1 / 60;
        match.step(controls.sample());
        for (const ev of match.events) {
          sound(ev.type, match.p[ev.side].id);
          if (["hit", "parry", "break", "tag", "block"].includes(ev.type)) {
            stage.burst(
              ev.x,
              ev.y,
              roster[match.p[1 - ev.side].id][3],
              ev.n >= 9 ? 2.2 : 1,
            );
            controls.vibrate(ev.side);
          }
          if (ev.type === "tag")
            void stage
              .set(
                "fight",
                idx,
                match.p.map((p) => p.id),
              )
              .catch(fail);
        }
        if (run.goalMet(match)) {
          match.winner = 0;
          match.p[0].attack = -1;
          match.p[1].attack = -1;
          match.p[0].pose("win");
          match.p[1].pose("down");
        }
        if (opt.mode === "Time Attack" && match.remaining <= 0) {
          match.winner = 1;
          match.p[0].pose("down");
          match.p[1].pose("win");
        }
        if (opt.mode === "Training" && match.p[0].best > save.training) {
          save.training = match.p[0].best;
          persist();
        }
        if (match.winner >= 0) {
          if (match.winner === 0 && save.celebration < xp())
            match.p[0].pose(victories[save.celebration]);
          ended = 0.001;
          break;
        }
      }
    }
  }
  if (S.limit && now - rendered < 1000 / S.limit - 0.6) return;
  const delta = Math.min(0.1, (now - rendered) / 1000);
  rendered = now;
  if (
    state === "fight" &&
    match &&
    (match.t !== lastMeters || intro > 0 || ended > 0 || fx.textContent)
  ) {
    meters();
    lastMeters = match.t;
  }
  stage.draw(
    state === "paused" || match?.freeze ? 0 : delta,
    match,
    ended ? 1 : Math.min(1, acc * 60),
    intro,
  );
  count++;
  if (now - fpsTime > 1000) {
    const fps = (1000 * count) / (now - fpsTime),
      info = stage.renderer.info;
    stats.textContent = S.stats
      ? `${fps.toFixed(1)} fps • ${(1000 / fps).toFixed(2)} ms • ${info.render.drawCalls} calls • ${info.render.triangles} tris • LOD ${stage.detail} • ${info.memory.geometries} geometry • ${(info.memory.total / 1048576).toFixed(1)} MB`
      : "";
    if (S.auto && S.quality !== 5 && fpsTime && state === "fight") {
      const scale = Math.min(
        1,
        Math.max(
          0.62,
          stage.adaptive +
            (fps < Math.min(S.limit || 60, 60) * 0.78
              ? -0.08
              : fps > 58
                ? 0.04
                : 0),
        ),
      );
      if (scale !== stage.adaptive) {
        stage.adaptive = scale;
        stage.resize();
      }
    }
    count = 0;
    fpsTime = now;
  }
}
async function boot() {
  await restore();
  visuals();
  open(
    "dim",
    () =>
      '<div class="center">' +
      heading("Ultimate fighting arena", "Nexus") +
      "<small>Initializing</small></div>",
  );
  stage = new Stage();
  await stage.init();
  idx = save.stage;
  home();
  requestAnimationFrame(loop);
  setInterval(async () => {
    try {
      const data = await (
        await fetch("./version.json", { cache: "no-store" })
      ).json();
      if (
        data.stamp !== __BUILD__ &&
        typeof data.version === "string" &&
        data.version !== update
      ) {
        update = data.version;
        if (state === "menu") {
          const footer = screen.querySelector("footer small");
          if (footer) footer.textContent = "Update available • Extras";
        }
      }
    } catch {}
  }, 90000);
}
function collection() {
  state = "roster";
  const i = save.hero,
    r = roster[i];
  function change(d: number) {
    save.hero = cycle(i + d, roster.length);
    persist();
    collection();
  }
  void stage.set("menu", 0, [i]).catch(fail);
  open(
    "",
    () =>
      '<div class="side">' +
      heading(r[2], r[0]) +
      "<h3>" +
      r[1] +
      "</h3><p>" +
      r[4] +
      "</p><p>" +
      r[5] +
      " • Mastery " +
      (1 + Math.floor(save.mastery[i] / 350)) +
      "</p>" +
      ["Speed", "Power", "Defense"]
        .map(
          (s, j) =>
            "<div>" +
            s +
            '<div class="bar"><i style="width:' +
            Number(r[j + 6]) * 65 +
            '%"></i></div></div>',
        )
        .join("") +
      '<div class="flex">' +
      btn("‹ Prev", () => change(-1)) +
      btn("Next ›", () => change(1)) +
      btn("Moves", () => moves(collection)) +
      "</div>" +
      btn(
        "Outfit <strong>" + costumes[save.kit[i]] + "</strong>",
        () => {
          save.kit[i] = cycle(save.kit[i] + 1, 5);
          persist();
          collection();
          select(3);
        },
        "row",
      ) +
      btn(
        "Color <strong>" + paint[save.paint[i]] + "</strong>",
        () => {
          save.paint[i] = cycle(save.paint[i] + 1, 10);
          persist();
          collection();
          select(4);
        },
        "row",
      ) +
      btn("Motion library", () => void theater().catch(fail), "row") +
      "</div>" +
      foot("Changes save automatically"),
    home,
  );
}
async function theater() {
  const token = ++serial;
  state = "library";
  open(
    "dim",
    () => '<div class="center"><h2>Loading motions</h2></div>',
    collection,
  );
  await stage.set("preview", save.stage, [save.hero]);
  if (token !== serial || state !== "library") return;
  function view(n: number, focus = 0) {
    n = cycle(n, stage.library.length);
    stage.showcase = stage.library[n];
    open(
      "",
      () =>
        '<div class="side">' +
        heading(roster[save.hero][0] + " • Motion library", stage.showcase) +
        "<h3>" +
        String(n + 1).padStart(3, "0") +
        " / " +
        stage.library.length +
        '</h3><div class="flex">' +
        btn("Next ›", () => view(n + 1)) +
        btn("‹ Prev", () => view(n - 1, 1)) +
        btn("Rotate", () => {
          stage.turn += Math.PI / 4;
        }) +
        '</div><div class="grid" style="width:29rem">' +
        [
          ["Idle", 0],
          ["Combat", 15],
          ["Specials", 18],
          ["Gestures", 29],
          ["Movement", 37],
          ["Defense", 47],
          ["Air attacks", 59],
          ["Combos", 82],
          ["Victory", 90],
          ["Cinematics", 96],
        ]
          .map(([s, i]) => btn(String(s), () => view(Number(i)), "row"))
          .join("") +
        "</div>" +
        btn("Back", collection) +
        "</div>" +
        foot("Motion library • 3D preview"),
      collection,
      focus,
    );
  }
  view(0);
}
function career(focus = 0) {
  const switchReward = (
    k: "title" | "celebration" | "banner",
    n: number,
    limit: number,
  ) => {
    save[k] = (save[k] + 1) % Math.min(xp(), limit);
    persist();
    career(n);
  };
  const rewards = () =>
    '<div class="flex">' +
    btn("Title • " + titles[save.title], () => switchReward("title", 0, 6)) +
    btn("Banner • " + (save.banner + 1), () => switchReward("banner", 1, 6)) +
    btn("Victory • " + victories[save.celebration], () =>
      switchReward("celebration", 2, 5),
    ) +
    '</div><p style="color:' +
    banners[save.banner] +
    '">' +
    (xp() < 6
      ? "Each level unlocks a new profile style. " +
        (500 - (save.xp % 500)) +
        " XP to level " +
        (xp() + 1) +
        "."
      : "All profile styles unlocked.") +
    "</p>";
  state = "career";
  const feats = [
    ["First light", save.wins >= 1],
    ["On a roll", save.wins >= 5],
    ["Chain reaction", save.combo >= 3],
    ["A new rank", xp() > 1],
    ["Champion", save.cups > 0],
  ];
  open(
    "panel",
    () =>
      '<div class="sheet">' +
      heading("Level " + xp() + " • " + save.xp + " XP", "Career") +
      '<div class="flex">' +
      [
        save.wins + " wins",
        save.losses + " losses",
        save.combo + " best combo",
        save.cups + " cups",
        save.challenges.length + "/4 goals",
        save.fastest
          ? (save.fastest / 60).toFixed(2) + " s record"
          : save.training + " training chain",
      ]
        .map((s) => "<h3>" + s + "</h3>")
        .join(" &nbsp; / &nbsp; ") +
      '</div><div class="flex">' +
      feats
        .map(
          ([title, on]) =>
            '<span style="color:' +
            (on ? "var(--accent)" : "#aaa") +
            '">' +
            (on ? "◆ " : "◇ ") +
            title +
            "</span>",
        )
        .join("") +
      "</div>" +
      rewards() +
      '<h3>Match history</h3><div class="cards">' +
      (save.history
        .map((s) => '<div class="stat">' + esc(s) + "</div>")
        .join("") || "<p>Your first match will appear here.</p>") +
      "</div>" +
      btn("Return", home) +
      "</div>" +
      foot("Local profile"),
    home,
    focus,
  );
}
function moves(back: () => void) {
  const i = back === collection ? save.hero : picks[0];
  open(
    "panel",
    () =>
      '<div class="sheet">' +
      heading(roster[i][0] + " • Move list", "How to play") +
      '<p>Chain light → medium → heavy on hit. Tap guard just before impact to parry. Guard + special shields. Guard + heavy breaks a combo for 40 energy. Double tap a direction to dash.</p><div class="grid">' +
      S.bindings
        .map(
          (row, j) =>
            "<div><h3>Player 0" +
            (j + 1) +
            '</h3><div class="flex">' +
            row
              .map(
                (c, k) =>
                  "<span><kbd>" +
                  short(c) +
                  "</kbd> " +
                  commands[k] +
                  "</span>",
              )
              .join("") +
            "</div></div>",
        )
        .join("") +
      artNames
        .map(
          (name, j) =>
            '<div class="stat">' +
            roster[i][9] +
            " " +
            name +
            " <b>" +
            ["Special", "Super", "Ultimate"][j < 6 ? 0 : j < 9 ? 1 : 2] +
            " • " +
            motions[j] +
            " &nbsp; / &nbsp; " +
            attacks[i][j + 3].cost +
            " EN</b></div>",
        )
        .join("") +
      "</div>" +
      btn("Return", back) +
      "</div>" +
      foot(
        "Gamepad • D-pad / left stick • A light • X medium • B heavy • LB guard • Y special • RB super • RT ultimate",
      ),
    back,
  );
}
function bindings(focus = 0) {
  open(
    "panel",
    () =>
      '<div class="sheet">' +
      heading("Shared keyboard", "Controls") +
      '<div class="grid">' +
      commands
        .map((cmd, j) =>
          S.bindings
            .map((row, i) =>
              btn(
                "P" +
                  (i + 1) +
                  " • " +
                  cmd +
                  "<strong>" +
                  short(row[j]) +
                  "</strong>",
                () => {
                  controls.bind = [i, j];
                  fx.innerHTML = "<b>Press key</b>";
                },
                "row",
              ),
            )
            .join(""),
        )
        .join("") +
      "</div>" +
      btn("Restore defaults", () => {
        S.bindings = defaults.map((r) => [...r]);
        persist();
        bindings();
      }) +
      "</div>" +
      foot("Select a control to rebind it"),
    settings,
    focus,
  );
}
function settings(focus = 0) {
  state = "settings";
  const rows: [string, keyof typeof S, number[]?, string[]?][] = [
    ["CPU difficulty", "level", difficulty.map((_, i) => i), difficulty],
    ["Preset", "quality", presets.map((_, i) => i), presets],
    [
      "Frame limit",
      "limit",
      caps,
      caps.map((n) => (n ? String(n) : "Unlimited")),
    ],
    ["Resolution %", "res", [50, 65, 75, 85, 100, 125, 150]],
    ["Adaptive resolution", "auto"],
    ["Performance overlay", "stats"],
    ["Reduced motion", "reduce"],
    ["Reduced flashes", "flash"],
    ["High contrast", "contrast"],
    ["Color assist", "colors"],
    ["Skip introductions", "skip"],
    ["Vibration", "vibrate"],
    ["Dead zone %", "dead", [10, 15, 20, 25, 30, 40]],
    ["UI scale %", "scale", [85, 90, 100, 105, 110]],
    ...(
      [
        "shake",
        "fx",
        "master",
        "music",
        "sound",
        "voices",
        "announcer",
        "ambient",
      ] as const
    ).map((id, j): [string, keyof typeof S, number[]] => [
      [
        "Shake",
        "Particles",
        "Master volume",
        "Music",
        "Effects",
        "Character speech",
        "Announcer",
        "Ambience",
      ][j],
      id,
      [0, 10, 20, 35, 50, 65, 80, 100],
    ]),
  ];
  open(
    "panel",
    () =>
      '<div class="sheet">' +
      heading("Preferences", "Settings") +
      '<div class="flex">' +
      btn("Controls", () => bindings()) +
      btn(document.fullscreenElement ? "Windowed" : "Fullscreen", async () => {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
        settings(1);
      }) +
      btn("Back", home) +
      '</div><div class="grid">' +
      rows
        .map(([name, id, list, labels], i) => {
          const v = S[id];
          return btn(
            name +
              "<strong>" +
              (typeof v === "boolean"
                ? v
                  ? "On"
                  : "Off"
                : (labels?.[list!.indexOf(Number(v))] ?? v)) +
              " ›</strong>",
            () => {
              Object.assign(S, {
                [id]: list ? (list.find((x) => x > Number(v)) ?? list[0]) : !v,
              });
              if (id === "limit")
                S.limit = caps[(caps.indexOf(Number(v)) + 1) % caps.length];
              if (id === "quality" && S.quality !== 7) {
                S.res = [50, 65, 85, 100, 125, 150, 85][S.quality];
                S.fx = [0, 25, 65, 100, 100, 100, 20][S.quality];
                S.auto = S.quality < 5 || S.quality === 6;
              }
              if (["res", "fx"].includes(id)) S.quality = 7;
              visuals();
              persist();
              stage.adaptive = 1;
              stage.resize();
              settings(i + 3);
            },
            "row",
          );
        })
        .join("") +
      "</div></div>" +
      foot("Settings save automatically"),
    home,
    focus,
  );
}
function extras() {
  state = "extras";
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(save)], { type: "application/json" }),
    );
    a.download = "nexus-progress.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const upload = () => {
    const f = document.createElement("input");
    f.type = "file";
    f.accept = ".json";
    f.onchange = async () => {
      try {
        const data = JSON.parse(await f.files![0].text());
        if (confirm("Replace local progress with this save?")) {
          apply(data);
          persist();
          location.reload();
        }
      } catch {
        alert("Invalid NEXUS save");
      }
    };
    f.click();
  };
  open(
    "panel",
    () =>
      '<div class="sheet">' +
      heading("Nexus • " + __VERSION__, "Extras") +
      '<div class="stack">' +
      btn("How to play", () => moves(extras), "row") +
      btn("Export save", download, "row") +
      btn("Import save", upload, "row") +
      (update
        ? btn("Apply update " + esc(update), () => location.reload(), "row")
        : "") +
      "<h3>Credits</h3><p>Original modeling and animation in Blender. Engine built with Three.js and TypeScript. Music and effects synthesized with Web Audio. Type by Barlow and Space Grotesk.</p><h3>Update history</h3><p>0.5 • Adaptive mesh detail for fighters and arenas.</p><p>0.4.1 • Simultaneous hits and fairer CPU matches.</p><p>0.4 • Expanded roster and arenas, alternate armor sets and movement library.</p><p>0.3 • Fourteen match formats, campaign paths and brackets.</p><p>0.2 • Eight fighters and six arenas.</p><p>0.1 • The first duel. Kaizen and Ember meet in Neon District.</p>" +
      btn("Return", home) +
      "</div></div>" +
      foot("Local data • IndexedDB"),
    home,
  );
}
void boot().catch(fail);
