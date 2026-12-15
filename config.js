/* ============================================================
   數值設定區：直接修改下面的數字，存檔後重新整理頁面即可套用。
   ============================================================ */
window.GAME_CONFIG = {
  startHp: 20,        // 雙方起始生命
  handSize: 3,        // 每回合抽牌數
  energyPerTurn: 4,   // 每回合能量
  chargeBonus: 0.5,   // 先蓄力：下一張攻擊 +50%（0.5 = +50%）
  defendAttackPenalty: 0.5, // 先防禦：下一張攻擊傷害倍率（0.5 = 減半）
  maxRounds: 30,      // 超過此回合數則以剩餘生命判定勝負
  aiStrategy: "random", // 電腦策略："random" 隨機出牌；"fixed" 固定（蓄力→攻擊→防禦）

  /* 卡牌：type 為 attack（攻擊）/ defend（防禦）/ charge（蓄力）
     cost 費用；value 數值（攻擊=傷害、防禦=護盾、蓄力=額外附加傷害給下一張攻擊）
     count 牌組中此牌的張數 */
  cards: [
    { id: "slash",  name: "輕斬",   type: "attack", cost: 1, value: 3, count: 4 },
    { id: "strike", name: "重擊",   type: "attack", cost: 2, value: 6, count: 3 },
    { id: "smash",  name: "猛擊",   type: "attack", cost: 3, value: 9, count: 1 },
    { id: "guard",  name: "格擋",   type: "defend", cost: 1, value: 3, count: 3 },
    { id: "shield", name: "堅盾",   type: "defend", cost: 2, value: 6, count: 2 },
    { id: "focus",  name: "凝神",   type: "charge", cost: 1, value: 0, count: 3 },
    { id: "power",  name: "聚氣",   type: "charge", cost: 2, value: 2, count: 2 }
  ]
};
