// North Star Bakery: preorder list and product filter
// This file runs on every page.

// ---------- Data ----------

const products = [
  { id: "sourdough", name: "Country sourdough loaf", category: "breads" },
  { id: "seeded-wheat", name: "Seeded wheat loaf", category: "breads" },
  { id: "white-loaf", name: "Soft white loaf", category: "breads" },
  { id: "signature-loaf", name: "North Star Signature Loaf", category: "breads" },
  { id: "croissant", name: "Butter croissant", category: "pastries" },
  { id: "cinnamon-roll", name: "Cinnamon roll", category: "pastries" },
  { id: "turnover", name: "Fruit turnover", category: "pastries" },
  { id: "cookies", name: "Cookie", category: "pastries" },
  { id: "cookie-box", name: "Neighborhood Cookie Box", category: "pastries" },
  { id: "celebration-cake", name: "Six inch celebration cake", category: "cakes" },
  { id: "layer-cake", name: "Layer cake", category: "cakes" },
  { id: "sheet-cake", name: "Sheet cake or cupcake tray", category: "cakes" }
];

const categories = [
  { id: "all", label: "Show All" },
  { id: "breads", label: "Breads" },
  { id: "pastries", label: "Pastries" },
  { id: "cakes", label: "Cakes" }
];

const storageKeys = {
  list: "northStarPreorderList",
  filter: "northStarProductFilter"
};

const maxQuantity = 24;

// ---------- Browser storage ----------

function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("This browser would not save the data.", error);
  }
}

function loadData(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return saved === null ? fallback : saved;
  } catch (error) {
    return fallback;
  }
}

// ---------- Preorder list ----------

function findProduct(id) {
  return products.find((product) => product.id === id);
}

// The list is an array of objects, such as { id: "croissant", quantity: 6 }
function getList() {
  const saved = loadData(storageKeys.list, []);
  if (!Array.isArray(saved)) {
    return [];
  }
  return saved.filter((item) => item && findProduct(item.id));
}

function saveList(list) {
  saveData(storageKeys.list, list);
}

function isOnList(id) {
  return getList().some((item) => item.id === id);
}

function toggleProduct(id) {
  const list = getList();
  if (isOnList(id)) {
    saveList(list.filter((item) => item.id !== id));
  } else {
    list.push({ id: id, quantity: 1 });
    saveList(list);
  }
  updatePage();
}

function setQuantity(id, value) {
  const wholeNumber = Math.round(Number(value)) || 1;
  const quantity = Math.min(Math.max(wholeNumber, 1), maxQuantity);
  const list = getList();
  const match = list.find((item) => item.id === id);
  if (match) {
    match.quantity = quantity;
    saveList(list);
  }
  return quantity;
}

function clearList() {
  saveList([]);
  updatePage();
}

function countLabel(count) {
  return count === 1 ? "1 item" : count + " items";
}

// ---------- Updating the page ----------

function addProductButtons() {
  document.querySelectorAll("[data-product]").forEach((element) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "button small-button";
    button.dataset.toggle = element.dataset.product;
    button.addEventListener("click", () => toggleProduct(element.dataset.product));
    element.append(button);
  });
}

function updateProductButtons() {
  document.querySelectorAll("[data-toggle]").forEach((button) => {
    const id = button.dataset.toggle;
    const added = isOnList(id);
    button.textContent = added ? "Remove from My List" : "Add to My List";
    button.classList.toggle("added", added);
    button.setAttribute("aria-label", button.textContent + ": " + findProduct(id).name);
  });
}

function updateNavCount() {
  const link = document.querySelector('nav a[href="contact.html"]');
  const count = getList().length;
  link.textContent = "Contact and Preorders" + (count > 0 ? " (" + count + ")" : "");
}

function updateStatus() {
  const status = document.querySelector("#list-status");
  if (status) {
    status.textContent = "Your preorder list has " + countLabel(getList().length) + ".";
  }
}

function buildListRow(item) {
  const product = findProduct(item.id);
  const row = document.createElement("li");

  const label = document.createElement("label");
  label.htmlFor = "quantity-" + item.id;
  label.textContent = product.name;

  const quantity = document.createElement("input");
  quantity.type = "number";
  quantity.id = "quantity-" + item.id;
  quantity.min = 1;
  quantity.max = maxQuantity;
  quantity.value = item.quantity;
  quantity.addEventListener("change", () => {
    quantity.value = setQuantity(item.id, quantity.value);
  });

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "button small-button added";
  remove.textContent = "Remove";
  remove.setAttribute("aria-label", "Remove " + product.name);
  remove.addEventListener("click", () => {
    toggleProduct(item.id);
    document.querySelector("#my-list").focus();
  });

  row.append(label, quantity, remove);
  return row;
}

function updateListPanel() {
  const container = document.querySelector("#list-items");
  if (!container) {
    return;
  }
  const list = getList();
  container.replaceChildren(...list.map(buildListRow));
  document.querySelector("#list-empty").hidden = list.length > 0;
  document.querySelector("#list-actions").hidden = list.length === 0;
}

function updatePage() {
  updateProductButtons();
  updateNavCount();
  updateStatus();
  updateListPanel();
}

// ---------- Product filter ----------

function applyFilter(categoryId) {
  document.querySelectorAll("[data-category]").forEach((section) => {
    section.hidden = categoryId !== "all" && section.dataset.category !== categoryId;
  });
  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === categoryId));
  });
}

function setUpFilter() {
  const container = document.querySelector("#filter-buttons");
  if (!container) {
    return;
  }

  categories.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-button";
    button.dataset.filter = category.id;
    button.textContent = category.label;
    button.addEventListener("click", () => {
      saveData(storageKeys.filter, category.id);
      applyFilter(category.id);
    });
    container.append(button);
  });

  const saved = loadData(storageKeys.filter, "all");
  const isValid = categories.some((category) => category.id === saved);
  applyFilter(isValid ? saved : "all");
}

// ---------- Start ----------

function startPreorderList() {
  document.querySelectorAll(".needs-js").forEach((element) => {
    element.hidden = false;
  });
  addProductButtons();
  setUpFilter();

  const clearButton = document.querySelector("#clear-list");
  if (clearButton) {
    clearButton.addEventListener("click", () => {
      clearList();
      document.querySelector("#my-list").focus();
    });
  }

  updatePage();
}

startPreorderList();
