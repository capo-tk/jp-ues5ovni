"use strict";

const MIN_PRODUCTS = 2;
const MAX_PRODUCTS = 5;
const PRODUCT_COLORS = ["#376e9f", "#b96730", "#7b5aa6", "#aa4770", "#397d73"];

const METRICS = [
  { key: "price", label: "価格", unit: "円", preferred: "lower" },
  { key: "calories", label: "エネルギー", unit: "kcal", preferred: "lower" },
  { key: "protein", label: "たんぱく質", unit: "g", preferred: "higher" },
  { key: "fat", label: "脂質", unit: "g", preferred: "lower" },
  { key: "carbs", label: "炭水化物", unit: "g", preferred: "lower" },
  { key: "fiber", label: "食物繊維", unit: "g", preferred: "higher" },
  { key: "salt", label: "食塩相当量", unit: "g", preferred: "lower" }
];

const NUTRITION_FIELDS = [
  { key: "calories", label: "エネルギー", unit: "kcal" },
  { key: "protein", label: "たんぱく質", unit: "g" },
  { key: "fat", label: "脂質", unit: "g" },
  { key: "carbs", label: "炭水化物", unit: "g" },
  { key: "fiber", label: "食物繊維", unit: "g" },
  { key: "salt", label: "食塩相当量", unit: "g" }
];

const form = document.querySelector("#compare-form");
const productList = document.querySelector("#product-list");
const addProductButton = document.querySelector("#add-product-button");
const clearButton = document.querySelector("#clear-button");
const resultList = document.querySelector("#result-list");
const resultsSection = document.querySelector("#results");
const resultsSummary = document.querySelector("#results-summary");
const productLimit = document.querySelector("#product-limit");

let productCount = 0;

function productLabel(index) {
  return `商品 ${String.fromCharCode(65 + index)}`;
}

function productNamePlaceholder(index) {
  if (index === 0) {
    return "例：いつものヨーグルト";
  }

  if (index === 1) {
    return "例：強そうなヨーグルト";
  }

  return "例：気になる新入り";
}

function createNumberField(productIndex, field, label, unit, placeholder) {
  const wrapper = document.createElement("label");
  wrapper.className = "field";
  wrapper.innerHTML = `
    <span>${label} <small>${unit}</small></span>
    <input
      data-product-index="${productIndex}"
      data-field="${field}"
      type="number"
      min="0"
      step="any"
      inputmode="decimal"
      placeholder="${placeholder}"
    >
  `;
  return wrapper;
}

function createProductCard(index) {
  const card = document.createElement("section");
  card.className = "product-card";
  card.dataset.productIndex = String(index);
  card.style.setProperty("--product-color", PRODUCT_COLORS[index]);

  const removeButton =
    index >= MIN_PRODUCTS
      ? `<button class="remove-product" type="button" data-remove-index="${index}" aria-label="${productLabel(index)}を削除">削除</button>`
      : "";

  card.innerHTML = `
    <div class="card-heading">
      <span class="product-mark" aria-hidden="true">${String.fromCharCode(65 + index)}</span>
      <div class="card-title">
        <h2>${productLabel(index)}</h2>
        <p>価格・内容量・栄養成分表示</p>
      </div>
      ${removeButton}
    </div>
    <div class="field-group product-basic-fields">
      <label class="field field-wide">
        <span>商品名 <small>任意</small></span>
        <input
          data-product-index="${index}"
          data-field="name"
          type="text"
          autocomplete="off"
          placeholder="${productNamePlaceholder(index)}"
        >
      </label>
    </div>
    <h3>栄養成分表示</h3>
    <label class="field field-wide basis-field">
      <span>栄養成分表示の基準量 <small>g</small></span>
      <input
        data-product-index="${index}"
        data-field="basisWeight"
        type="number"
        min="0"
        step="any"
        inputmode="decimal"
        placeholder="「100g当たり」なら100"
      >
      <small class="field-help">パッケージに「○g当たり」と書かれている重量です。</small>
    </label>
    <div class="field-group nutrition-fields"></div>
  `;

  const basicFields = card.querySelector(".product-basic-fields");
  basicFields.append(
    createNumberField(index, "price", "価格", "円", "198"),
    createNumberField(index, "totalWeight", "内容量", "g", "400")
  );

  const nutritionFields = card.querySelector(".nutrition-fields");
  NUTRITION_FIELDS.forEach((field) => {
    nutritionFields.append(
      createNumberField(index, field.key, field.label, field.unit, "0")
    );
  });

  return card;
}

function updateProductControls() {
  const atMaximum = productCount >= MAX_PRODUCTS;
  addProductButton.disabled = atMaximum;
  addProductButton.hidden = atMaximum;
  productLimit.textContent = atMaximum
    ? "5商品まで追加済みです。"
    : `あと${MAX_PRODUCTS - productCount}商品追加できます（最大5商品）。`;
}

function addProduct() {
  if (productCount >= MAX_PRODUCTS) {
    return;
  }

  productList.append(createProductCard(productCount));
  productCount += 1;
  updateProductControls();
}

function rebuildProducts(count) {
  productList.replaceChildren();
  productCount = 0;

  for (let index = 0; index < count; index += 1) {
    addProduct();
  }
}

function reindexProductCards() {
  const cards = [...productList.querySelectorAll(".product-card")];

  cards.forEach((card, index) => {
    card.dataset.productIndex = String(index);
    card.style.setProperty("--product-color", PRODUCT_COLORS[index]);
    card.querySelector(".product-mark").textContent = String.fromCharCode(65 + index);
    card.querySelector(".card-title h2").textContent = productLabel(index);

    card.querySelectorAll("[data-product-index]").forEach((input) => {
      input.dataset.productIndex = String(index);
    });

    const oldRemoveButton = card.querySelector(".remove-product");
    if (index < MIN_PRODUCTS) {
      oldRemoveButton?.remove();
    } else if (oldRemoveButton) {
      oldRemoveButton.dataset.removeIndex = String(index);
      oldRemoveButton.setAttribute("aria-label", `${productLabel(index)}を削除`);
    } else {
      const removeButton = document.createElement("button");
      removeButton.className = "remove-product";
      removeButton.type = "button";
      removeButton.dataset.removeIndex = String(index);
      removeButton.setAttribute("aria-label", `${productLabel(index)}を削除`);
      removeButton.textContent = "削除";
      card.querySelector(".card-heading").append(removeButton);
    }
  });

  productCount = cards.length;
}

function parseInputValue(input) {
  if (!input || input.value.trim() === "") {
    return null;
  }

  const value = Number(input.value);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

function readProduct(index) {
  const inputs = productList.querySelectorAll(`[data-product-index="${index}"][data-field]`);
  const product = { index };

  inputs.forEach((input) => {
    product[input.dataset.field] =
      input.dataset.field === "name" ? input.value.trim() : parseInputValue(input);
  });

  product.displayName = product.name || productLabel(index);
  return product;
}

function normalizePer100(value, basisWeight) {
  if (value === null || basisWeight === null || basisWeight <= 0) {
    return null;
  }

  return (value / basisWeight) * 100;
}

function calculateMetrics(product) {
  const metrics = {};

  metrics.price =
    product.price !== null && product.totalWeight !== null && product.totalWeight > 0
      ? (product.price / product.totalWeight) * 100
      : null;

  METRICS.filter((metric) => metric.key !== "price").forEach((metric) => {
    metrics[metric.key] = normalizePer100(product[metric.key], product.basisWeight);
  });

  return metrics;
}

function formatNumber(value) {
  return new Intl.NumberFormat("ja-JP", {
    maximumFractionDigits: 2
  }).format(value);
}

function findPreferredIndexes(entries, preferred) {
  const values = entries.map((entry) => entry.value);
  const preferredValue =
    preferred === "higher" ? Math.max(...values) : Math.min(...values);
  const tolerance = 1e-9 * Math.max(1, ...values.map(Math.abs));

  return entries
    .filter((entry) => Math.abs(entry.value - preferredValue) <= tolerance)
    .map((entry) => entry.product.index);
}

function createBarRow(entry, unit, maxValue, preferredIndexes) {
  const row = document.createElement("div");
  const isPreferred = preferredIndexes.includes(entry.product.index);
  row.className = `bar-row${isPreferred ? " is-preferred" : ""}`;

  const label = document.createElement("div");
  label.className = "bar-label";

  const name = document.createElement("strong");
  name.textContent = entry.product.displayName;

  const number = document.createElement("span");
  number.textContent = `${formatNumber(entry.value)} ${unit}/100g`;

  const track = document.createElement("div");
  track.className = "bar-track";

  const fill = document.createElement("div");
  fill.className = "bar-fill";
  fill.style.width = `${maxValue === 0 ? 100 : (entry.value / maxValue) * 100}%`;
  fill.style.setProperty("--bar-color", PRODUCT_COLORS[entry.product.index]);

  label.append(name, number);
  track.append(fill);
  row.append(label, track);
  return row;
}

function createResultCard(metric, entries) {
  const preferredIndexes = findPreferredIndexes(entries, metric.preferred);
  const maxValue = Math.max(...entries.map((entry) => entry.value));
  const card = document.createElement("article");
  card.className = "result-card";

  const header = document.createElement("div");
  header.className = "result-card-header";

  const title = document.createElement("h3");
  title.textContent = metric.label;

  const preference = document.createElement("span");
  preference.className = "preference";
  preference.textContent = metric.preferred === "higher" ? "高い商品を強調" : "低い商品を強調";

  const verdict = document.createElement("p");
  verdict.className = "result-verdict";
  const preferredNames = entries
    .filter((entry) => preferredIndexes.includes(entry.product.index))
    .map((entry) => entry.product.displayName);
  verdict.textContent =
    preferredNames.length === entries.length
      ? "すべて同じです"
      : `${preferredNames.join("・")}が${metric.preferred === "higher" ? "最も高い" : "最も低い"}です`;

  header.append(title, preference);
  card.append(header);
  entries.forEach((entry) => {
    card.append(createBarRow(entry, metric.unit, maxValue, preferredIndexes));
  });
  card.append(verdict);
  return card;
}

function renderResults() {
  const products = Array.from({ length: productCount }, (_, index) => readProduct(index));
  const calculated = products.map((product) => ({
    product,
    metrics: calculateMetrics(product)
  }));
  let visibleCount = 0;

  resultList.replaceChildren();

  METRICS.forEach((metric) => {
    const entries = calculated
      .filter((item) => item.metrics[metric.key] !== null)
      .map((item) => ({
        product: item.product,
        value: item.metrics[metric.key]
      }));

    if (entries.length < 2) {
      return;
    }

    resultList.append(createResultCard(metric, entries));
    visibleCount += 1;
  });

  if (visibleCount === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "empty-state";
    emptyState.textContent =
      "比較できる項目がありません。2商品以上で同じ項目を入力してください。";
    resultList.append(emptyState);
    resultsSummary.textContent = "入力がそろっていない項目は表示されません。";
    return;
  }

  resultsSummary.textContent = `${visibleCount}項目を表示中。入力がない商品・項目は除外しています。`;
}

addProductButton.addEventListener("click", addProduct);

productList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove-index]");
  if (!button) {
    return;
  }

  const card = button.closest(".product-card");
  card.remove();
  reindexProductCards();
  updateProductControls();
  resultList.replaceChildren();
  resultsSummary.textContent = "2商品以上で同じ項目を入力すると比較できます。";
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  renderResults();
  resultsSection.scrollIntoView({ block: "start" });
});

clearButton.addEventListener("click", () => {
  rebuildProducts(MIN_PRODUCTS);
  resultList.replaceChildren();
  resultsSummary.textContent = "2商品以上で同じ項目を入力すると比較できます。";
  productList.querySelector('[data-field="name"]').focus();
});

rebuildProducts(MIN_PRODUCTS);
