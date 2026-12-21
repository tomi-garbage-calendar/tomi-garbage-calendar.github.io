import { catalog, itemName, ui } from "./i18n.js";

const mapLinks = new Map([
  ["garbage-station", "https://maps.app.goo.gl/KHiGLbZ8CmDxvf818"],
  ["stockyard", "https://maps.app.goo.gl/9yEuCC4Ew2e9rzjVA"],
]);

const dialog = document.createElement("dialog");
dialog.className = "location-dialog";
dialog.setAttribute("aria-labelledby", "location-dialog-title");
dialog.innerHTML = `
  <h2 id="location-dialog-title"></h2>
  <p class="location-dialog-item"></p>
  <p class="location-dialog-examples"></p>
  <p><a class="location-dialog-guide" href="https://www.city.tomi.nagano.jp/category/gomi/130196.html"></a></p>
  <p class="location-dialog-description"></p>
  <p class="location-dialog-map"><a target="_blank" rel="noopener"></a><br>
    <small></small>
  </p>
  <form method="dialog"><button type="submit" autofocus></button></form>
`;
document.body.append(dialog);
if (ui) {
  dialog.querySelector(".location-dialog-guide").textContent = ui.sorting;
  dialog.querySelector("small").textContent = ui.mapNote;
  dialog.querySelector("form button").textContent = ui.close;
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-location]");
  if (!button) return;
  const description = catalog.descriptions[button.dataset.location];
  if (!description) return;
  const locationName = button.textContent.trim();
  dialog.querySelector("h2").textContent = locationName;
  const item = itemName(button.dataset.itemId, button.dataset.item);
  dialog.querySelector(".location-dialog-item").textContent = `${ui.item}: ${item}`;
  const examples = dialog.querySelector(".location-dialog-examples");
  const example = catalog.examples[button.dataset.itemId];
  examples.hidden = !example;
  examples.textContent = example ? `${ui.examples}: ${example}` : "";
  dialog.querySelector(".location-dialog-description").textContent = description;
  const map = dialog.querySelector(".location-dialog-map");
  const url = mapLinks.get(button.dataset.location);
  const link = map.querySelector("a");
  map.hidden = !url;
  if (url) {
    link.href = url;
    link.textContent = ui ? `View ${locationName} on Google Maps (opens in a new tab)`
      : `${locationName}をGoogle マップで見る（新しいタブ）`;
  }
  dialog.showModal();
});
