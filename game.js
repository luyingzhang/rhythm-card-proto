(function () {
  "use strict";
  var C = window.GAME_CONFIG;
  var TYPE_NAME = { attack: "攻擊", defend: "防禦", charge: "蓄力" };
  var STORE = "cardProto.record.v1";
  var $ = function (id) { return document.getElementById(id); };
  var S; // game state

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function buildDeck() {
    var d = [];
    C.cards.forEach(function (c) {
      for (var i = 0; i < (c.count || 1); i++) d.push(c);
    });
    return shuffle(d);
  }
  function newActor(name) {
    return { name: name, hp: C.startHp, block: 0, energy: 0, deck: buildDeck(), discard: [], hand: [], charge: null, defended: false };
  }
  function draw(a, n) {
    var out = [];
    for (var i = 0; i < n; i++) {
      if (!a.deck.length) { a.deck = shuffle(a.discard); a.discard = []; }
      if (!a.deck.length) break;
      out.push(a.deck.pop());
    }
    return out;
  }
  function log(text, cls) {
    var li = document.createElement("li");
    li.textContent = text;
    if (cls) li.className = cls;
    var ul = $("log");
    ul.appendChild(li);
    ul.scrollTop = ul.scrollHeight;
  }
  function cardText(c) {
    return c.name + "（" + TYPE_NAME[c.type] + " 費" + c.cost + " 值" + c.value + "）";
  }

  function playCard(actor, foe, card, cls) {
    actor.energy -= card.cost;
    var msg = actor.name + " 打出 " + cardText(card) + "：";
    if (card.type === "attack") {
      var dmg = card.value, notes = [];
      if (actor.charge !== null) {
        dmg = (dmg + actor.charge) * (1 + C.chargeBonus);
        notes.push("蓄力加成 +" + Math.round(C.chargeBonus * 100) + "%" + (actor.charge ? "、+" + actor.charge : ""));
        actor.charge = null;
      }
      if (actor.defended) {
        dmg = dmg * C.defendAttackPenalty;
        notes.push("先前防禦，傷害 ×" + C.defendAttackPenalty);
        actor.defended = false;
      }
      dmg = Math.floor(dmg + 1e-9);
      var absorbed = Math.min(foe.block, dmg);
      foe.block -= absorbed;
      var real = dmg - absorbed;
      foe.hp = Math.max(0, foe.hp - real);
      msg += "傷害 " + dmg + (notes.length ? "（" + notes.join("，") + "）" : "") +
        (absorbed ? "，護盾吸收 " + absorbed : "") + "，" + foe.name + " 損失 " + real + " 生命（剩 " + foe.hp + "）";
    } else if (card.type === "defend") {
      actor.block += card.value;
      actor.defended = true;
      msg += "獲得 " + card.value + " 護盾（下一張攻擊將減半）";
    } else {
      actor.charge = (actor.charge || 0) + card.value;
      msg += "蓄力完成（下一張攻擊 +" + Math.round(C.chargeBonus * 100) + "%" + (card.value ? "，並 +" + card.value : "") + "）";
    }
    log(msg, cls);
  }

  function startRound() {
    var p = S.p;
    p.block = 0; p.charge = null; p.defended = false;
    p.energy = C.energyPerTurn;
    p.hand = draw(p, C.handSize).map(function (c) { return { card: c, used: false }; });
    log("— 第 " + S.round + " 回合 —", "sys");
    log("你抽到：" + p.hand.map(function (h) { return h.card.name; }).join("、"), "you");
    render();
  }

  function useHand(i) {
    if (S.over || S.busy) return;
    var h = S.p.hand[i];
    if (!h || h.used) return;
    if (h.card.cost > S.p.energy) { log("能量不足，無法打出 " + h.card.name, "sys"); return; }
    h.used = true;
    S.p.discard.push(h.card);
    playCard(S.p, S.e, h.card, "you");
    if (checkEnd()) return;
    render();
  }

  function aiTurn() {
    var e = S.e;
    e.block = 0; e.charge = null; e.defended = false;
    e.energy = C.energyPerTurn;
    var hand = draw(e, C.handSize);
    log("電腦回合（手牌 " + hand.length + " 張）", "sys");
    if (C.aiStrategy === "fixed") {
      var order = { charge: 0, attack: 1, defend: 2 };
      hand.sort(function (a, b) { return order[a.type] - order[b.type] || b.value - a.value; });
    } else shuffle(hand);
    var played = 0;
    for (var i = 0; i < hand.length; i++) {
      if (hand[i].cost <= e.energy) {
        playCard(e, S.p, hand[i], "cpu");
        played++;
        if (S.p.hp <= 0) break;
      }
      e.discard.push(hand[i]);
    }
    if (!played) log("電腦沒有出牌", "cpu");
    e.charge = null; e.defended = false;
  }

  function endTurn() {
    if (S.over) return;
    S.p.hand.forEach(function (h) { if (!h.used) S.p.discard.push(h.card); });
    S.p.hand = [];
    S.p.charge = null; S.p.defended = false;
    aiTurn();
    if (checkEnd()) return;
    if (S.round >= C.maxRounds) { finish(true); return; }
    S.round++;
    startRound();
  }

  function checkEnd() {
    if (S.e.hp <= 0 || S.p.hp <= 0) { finish(false); return true; }
    return false;
  }

  function finish(timeout) {
    S.over = true;
    var res = S.p.hp > S.e.hp ? "win" : S.p.hp < S.e.hp ? "lose" : "draw";
    var title = res === "win" ? "你贏了！" : res === "lose" ? "你輸了" : "平手";
    var text = "共進行 " + S.round + " 回合。你的生命 " + S.p.hp + "，電腦生命 " + S.e.hp + "。" + (timeout ? "（達回合上限，以生命判定）" : "");
    log("== " + title + " " + text, "sys");
    var rec = loadRec();
    rec[res]++; rec.rounds += S.round; rec.games++;
    try { localStorage.setItem(STORE, JSON.stringify(rec)); } catch (e) {}
    $("resultTitle").textContent = title;
    $("resultText").textContent = text;
    $("overlay").hidden = false;
    $("againBtn").focus();
    render();
  }

  function loadRec() {
    var r = { win: 0, lose: 0, draw: 0, games: 0, rounds: 0 };
    try {
      var s = JSON.parse(localStorage.getItem(STORE));
      if (s && typeof s === "object") for (var k in r) if (typeof s[k] === "number") r[k] = s[k];
    } catch (e) {}
    return r;
  }
  function showRec() {
    var r = loadRec();
    $("record").textContent = "累計戰績：" + r.games + " 場（勝 " + r.win + "／負 " + r.lose + "／平 " + r.draw + "）" +
      (r.games ? "，平均 " + (r.rounds / r.games).toFixed(1) + " 回合" : "");
  }

  function render() {
    var p = S.p, e = S.e;
    $("roundInfo").textContent = "第 " + S.round + " 回合";
    $("pHp").textContent = p.hp; $("eHp").textContent = e.hp;
    $("pBlock").textContent = p.block; $("eBlock").textContent = e.block;
    $("pEnergy").textContent = p.energy; $("maxEnergy").textContent = C.energyPerTurn;
    $("pHpBar").style.width = (100 * p.hp / C.startHp) + "%";
    $("eHpBar").style.width = (100 * e.hp / C.startHp) + "%";
    var st = [];
    if (p.charge !== null) st.push("已蓄力");
    if (p.defended) st.push("已防禦");
    $("pStatus").textContent = st.length ? "狀態：" + st.join("、") : "";
    var hand = $("hand");
    hand.innerHTML = "";
    p.hand.forEach(function (h, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "card " + h.card.type + (h.used ? " played" : "");
      b.draggable = !h.used;
      b.disabled = S.over || h.used || h.card.cost > p.energy;
      b.setAttribute("aria-label", (i + 1) + "號牌 " + cardText(h.card));
      b.innerHTML = "<span>" + (i + 1) + "</span><b></b><span></span><span></span>";
      var sp = b.querySelectorAll("b,span");
      sp[1].textContent = h.card.name;
      sp[2].textContent = TYPE_NAME[h.card.type];
      sp[3].textContent = "費用 " + h.card.cost + "　數值 " + h.card.value;
      b.addEventListener("click", function () { useHand(i); });
      b.addEventListener("dragstart", function (ev) { ev.dataTransfer.setData("text/plain", String(i)); });
      hand.appendChild(b);
    });
    $("endBtn").disabled = S.over;
  }

  function start() {
    S = { round: 1, over: false, busy: false, p: newActor("你"), e: newActor("電腦") };
    $("log").innerHTML = "";
    $("overlay").hidden = true;
    showRec();
    startRound();
  }

  var dz = $("dropzone");
  dz.addEventListener("dragover", function (ev) { ev.preventDefault(); dz.classList.add("over"); });
  dz.addEventListener("dragleave", function () { dz.classList.remove("over"); });
  dz.addEventListener("drop", function (ev) {
    ev.preventDefault(); dz.classList.remove("over");
    var i = parseInt(ev.dataTransfer.getData("text/plain"), 10);
    if (!isNaN(i)) useHand(i);
  });
  $("endBtn").addEventListener("click", endTurn);
  $("restartBtn").addEventListener("click", start);
  $("againBtn").addEventListener("click", function () { start(); $("endBtn").focus(); });
  $("clearBtn").addEventListener("click", function () {
    try { localStorage.removeItem(STORE); } catch (e) {}
    showRec();
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key >= "1" && ev.key <= "9") useHand(parseInt(ev.key, 10) - 1);
    else if (ev.key === "Enter" && document.activeElement === document.body) endTurn();
  });

  start();
})();
