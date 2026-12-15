# 節奏卡牌對戰原型

純前端單頁網頁原型，讓企劃免寫程式即可試玩「出牌順序影響效果」的卡牌對戰。直接開啟 `index.html` 或放到任何靜態空間即可，無後端、無登入、無網路請求。

## 功能
- 顯示雙方生命、護盾、能量與手牌；可點選、拖曳或按鍵盤 1～3 出牌。
- 順序效果：先蓄力再攻擊 +50%；先防禦再攻擊減半（倍率相乘）。
- 戰鬥紀錄欄逐步列出每張牌的實際傷害、加成與護盾吸收。
- 一鍵重新開始，結束時顯示勝敗與總回合數；戰績存於 localStorage，可一鍵清除。
- 手機直式可用，按鈕夠大；支援鍵盤與焦點樣式。

## 規則
每回合抽 3 張、擁有 4 點能量。你按「結束回合」後電腦行動（隨機或固定策略）。護盾持續到持有者下個回合開始；未出手牌棄掉；順序狀態每回合清空。

## 修改數值
編輯 `config.js`，存檔後重新整理：
- `startHp`、`handSize`、`energyPerTurn`：基本數值。
- `chargeBonus`（0.5 = +50%）、`defendAttackPenalty`（0.5 = 減半）：順序效果。
- `aiStrategy`：`"random"` 或 `"fixed"`。
- `cards`：每張牌的 `type`（attack/defend/charge）、`cost`、`value`、`count`（牌組張數）。攻擊的 value 為傷害，防禦為護盾，蓄力為附加給下一張攻擊的固定傷害。
- `maxRounds`：回合上限，超過以生命判定。

## 技術說明
`index.html` + `style.css` + `config.js`（設定）+ `game.js`（邏輯），原生 JavaScript，無建置、無外部資源、無追蹤。localStorage 僅儲存勝負統計（鍵名 `cardProto.record.v1`）。

## 授權
MIT，見 `LICENSE`。
