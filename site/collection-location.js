const descriptions = new Map([
  ["garbage-station", "収集日に、お住まいの地区で指定されたごみステーションに出してください。"],
  ["stockyard", "利用できる場所や時間は、お住まいの地区の案内でご確認ください。"],
  ["clean-center", "受入品目や時間は、東御市の案内でご確認ください。"],
]);

const mapLinks = new Map([
  ["garbage-station", "https://maps.app.goo.gl/KHiGLbZ8CmDxvf818"],
  ["stockyard", "https://maps.app.goo.gl/9yEuCC4Ew2e9rzjVA"],
]);

const drinkAndFoodJars = "飲み物、ジャム、調味料などが入っていたガラスびん";
const itemExamples = new Map([
  ["burnable", "汚れた紙、木くずなど"],
  ["food", "野菜や果物の皮、食べ残しなど"],
  ["packaging", "プラマークのある弁当容器やお菓子の袋など（汚れを落としたもの）"],
  ["plastic-products", "プラスチック製のバケツや洗面器など"],
  ["soiled-packaging", "洗っても汚れが落ちないプラスチック製の食品容器など"],
  ["glass", drinkAndFoodJars],
  ["brown-glass", `茶色の${drinkAndFoodJars}`],
  ["clear-glass", `無色透明の${drinkAndFoodJars}`],
  ["colored-glass", `茶色・無色透明以外の${drinkAndFoodJars}`],
  ["can", "飲料缶、缶詰の空き缶など"],
  ["pet-bottle", "PETマークのあるお茶・ジュースなどのボトル"],
  ["paper", "新聞紙、雑誌、段ボールなど"],
  ["clothes", "シャツなどの衣類（濡れたり破れたりしていないもの）"],
  ["foam", "食品用の発泡トレー、発泡スチロールなど"],
  ["metal-ceramics", "金属製の鍋、陶器の茶わんなど"],
  ["hazardous", "蛍光管、乾電池、ライターなど"],
]);

const dialog = document.createElement("dialog");
dialog.className = "location-dialog";
dialog.setAttribute("aria-labelledby", "location-dialog-title");
dialog.innerHTML = `
  <h2 id="location-dialog-title"></h2>
  <p class="location-dialog-item"></p>
  <p class="location-dialog-examples"></p>
  <p><a href="https://www.city.tomi.nagano.jp/category/gomi/130196.html">東御市のごみ・資源物の分け方・出し方</a></p>
  <p class="location-dialog-description"></p>
  <p class="location-dialog-map"><a target="_blank" rel="noopener"></a><br>
    <small>このリストにはすべての場所が掲載されているわけではありません。利用できる場所は、お住まいの地区の案内でご確認ください。</small>
  </p>
  <form method="dialog"><button type="submit" autofocus>閉じる</button></form>
`;
document.body.append(dialog);

document.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-location]");
  if (!button) return;
  const description = descriptions.get(button.dataset.location);
  if (!description) return;
  const locationName = button.textContent.trim();
  dialog.querySelector("h2").textContent = locationName;
  dialog.querySelector(".location-dialog-item").textContent = `対象品目：${button.dataset.item}`;
  const examples = dialog.querySelector(".location-dialog-examples");
  const example = itemExamples.get(button.dataset.itemId);
  examples.hidden = !example;
  examples.textContent = example ? `ごみの例：${example}` : "";
  dialog.querySelector(".location-dialog-description").textContent = description;
  const map = dialog.querySelector(".location-dialog-map");
  const url = mapLinks.get(button.dataset.location);
  const link = map.querySelector("a");
  map.hidden = !url;
  if (url) {
    link.href = url;
    link.textContent = `${locationName}をGoogle マップで見る（新しいタブ）`;
  }
  dialog.showModal();
});
