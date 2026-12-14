/* Pocket Recipes - script.js (final)
   Vanilla JavaScript. No libraries, no inline event attributes, no network requests.
   Sections: 1 Data | 2 DOM | 3 Helpers | 4 Storage | 5 Rendering | 6 Recipes |
             7 Photo | 8 Favourites, details, delete | 9 Books | 10 Clear data | 11 Events | 12 Startup */

"use strict";

/* ========== 1. DATA (variables and objects) ========== */

const STORAGE_KEY = "pocketRecipes.v1";
const MAX_NOTE_WORDS = 250;
const MAX_TITLE_LENGTH = 80;
const MAX_BOOK_NAME_LENGTH = 40;
const MAX_MINUTES = 1440;
const MAX_PHOTO_WIDTH = 800;
const MAX_PHOTO_FILE_BYTES = 10 * 1024 * 1024;
const SUCCESS_MS = 4000;
const UNDO_MS = 8000;

// Builds a recipe object and calculates total time and ingredient count.
function makeRecipe(data) {
  const prep = data.prep || 0;
  const cook = data.cook || 0;
  const ingredients = data.ingredients || [];
  return {
    id: data.id,
    title: data.title,
    category: data.category,
    prep,
    cook,
    totalTime: prep + cook,
    ingredientCount: ingredients.length,
    ingredients,
    steps: data.steps || [],
    notes: data.notes || "",
    photo: data.photo || "",
    image: data.image || "",
    imageAlt: data.imageAlt || "",
    isSample: Boolean(data.isSample)
  };
}

const SAMPLE_RECIPES = [
  makeRecipe({
    id: "s1", title: "Banana oatmeal", category: "Breakfast", prep: 5, cook: 10, isSample: true,
    image: "images/oatmeal.jpg",
    imageAlt: "Bowl of oatmeal topped with blueberries, raspberries, strawberries, banana slices and chia seeds",
    ingredients: ["1 cup rolled oats", "2 cups milk", "1 banana", "1 tsp cinnamon", "1 tbsp honey"],
    steps: ["Simmer the oats and milk for 8 minutes, stirring often.", "Stir in the cinnamon and honey.", "Top with sliced banana."],
    notes: "Add berries or chia seeds if you have them."
  }),
  makeRecipe({
    id: "s2", title: "Lentil soup", category: "Dinner", prep: 10, cook: 25, isSample: true,
    image: "images/lentil.jpg",
    imageAlt: "White bowl of lentil soup topped with chopped herbs, with slices of bread behind it",
    ingredients: ["1 cup lentils", "1 onion", "2 garlic cloves", "1 carrot", "1 tsp cumin", "4 cups vegetable stock", "1 lemon", "Salt"],
    steps: ["Soften the onion, garlic and carrot in a pot.", "Add cumin, lentils and stock. Simmer 20 minutes.", "Blend lightly, add lemon juice and salt."],
    notes: "Good with crusty bread."
  }),
  makeRecipe({
    id: "s3", title: "Spaghetti with meat sauce", category: "Dinner", prep: 10, cook: 15, isSample: true,
    image: "images/pasta.jpg",
    imageAlt: "Plate of spaghetti with meat sauce, basil and grated cheese",
    ingredients: ["250 g spaghetti", "300 g ground beef", "1 onion", "2 cups tomato sauce", "Fresh basil", "Grated cheese"],
    steps: ["Cook the spaghetti in salted water.", "Brown the beef and onion, then add the tomato sauce and simmer.", "Serve the sauce over the pasta with basil and cheese."],
    notes: ""
  }),
  makeRecipe({
    id: "s4", title: "Chocolate chip cookies", category: "Dessert", prep: 15, cook: 15, isSample: true,
    image: "images/cookies.jpg",
    imageAlt: "Stack of chocolate chip cookies",
    ingredients: ["1 cup butter", "3/4 cup sugar", "3/4 cup brown sugar", "2 eggs", "1 tsp vanilla", "2 1/4 cups flour", "1 tsp baking soda", "1/2 tsp salt", "2 cups chocolate chips"],
    steps: ["Cream the butter and both sugars, then beat in the eggs and vanilla.", "Mix in the flour, baking soda and salt, then fold in the chocolate chips.", "Bake spoonfuls at 190 C (375 F) for 10 to 12 minutes."],
    notes: "Let them cool on the tray for 5 minutes."
  }),
  makeRecipe({
    id: "s5", title: "Classic hummus", category: "Snacks", prep: 10, cook: 0, isSample: true,
    image: "images/hummus.jpg",
    imageAlt: "Bowl of hummus swirled with olive oil, paprika and parsley",
    ingredients: ["1 can chickpeas", "1/4 cup tahini", "2 tbsp lemon juice", "1 garlic clove", "3 tbsp olive oil", "Salt"],
    steps: ["Drain the chickpeas and put everything in a blender.", "Blend until smooth, adding a splash of water if needed.", "Serve with olive oil on top."],
    notes: "Keeps 4 days in the fridge."
  }),
  makeRecipe({
    id: "s6", title: "Fluffy pancakes", category: "Breakfast", prep: 10, cook: 10, isSample: true,
    image: "images/pancakes.jpg",
    imageAlt: "Stack of pancakes with butter and syrup on a white plate",
    ingredients: ["1 1/2 cups flour", "1 tbsp sugar", "1 tbsp baking powder", "1/2 tsp salt", "1 1/4 cups milk", "1 egg", "3 tbsp melted butter"],
    steps: ["Whisk the dry ingredients, then the wet ingredients, and combine without over-mixing.", "Cook spoonfuls on a hot buttered pan until bubbles form.", "Flip and cook until golden."],
    notes: ""
  })
];

// Application state (saved to Local Storage, except lastDeleted).
const state = {
  myRecipes: [],
  favouriteIds: [],
  books: []
};

const filters = { text: "", category: "", source: "all" };

let lastDeleted = null;
let pendingPhoto = "";
let isPhotoLoading = false;
let currentDetailId = null;
let bookTargetId = null;
let bookDialog = null;
let successTimer = null;
let undoTimer = null;

/* ========== 2. DOM ELEMENTS ========== */

const byId = (id) => document.getElementById(id);

const els = {
  filterForm: byId("filter-form"),
  search: byId("search"),
  categoryFilter: byId("category-filter"),
  sourceFilter: byId("source-filter"),
  resultCount: byId("result-count"),
  sampleList: byId("sample-list"),
  myList: byId("my-list"),
  emptyMy: byId("empty-my"),
  emptySearch: byId("empty-search"),
  loading: byId("loading"),
  addForm: byId("add-form"),
  title: byId("title"),
  category: byId("category"),
  prep: byId("prep"),
  cook: byId("cook"),
  ingredients: byId("ingredients"),
  steps: byId("steps"),
  notes: byId("notes"),
  notesCount: byId("notes-count"),
  photo: byId("photo"),
  messageSuccess: byId("message-success"),
  messageError: byId("message-error"),
  bookForm: byId("book-form"),
  bookName: byId("book-name"),
  bookCategory: byId("book-category"),
  bookList: byId("book-list"),
  clearBtn: byId("clear-btn"),
  confirmDialog: byId("confirm-dialog"),
  confirmYes: byId("confirm-yes"),
  confirmCancel: byId("confirm-cancel"),
  detailDialog: byId("detail-dialog"),
  detailTitle: byId("detail-title"),
  detailClose: byId("detail-close"),
  detailDelete: document.querySelector("#detail-dialog .danger"),
  undoBar: byId("undo-bar"),
  undoBtn: byId("undo-btn")
};

/* ========== 3. HELPERS ========== */

// Creates an element safely (text is never parsed as HTML).
function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([key, value]) => {
    if (key === "text") node.textContent = value;
    else if (key === "class") node.className = value;
    else node.setAttribute(key, value);
  });
  children.forEach((child) => node.append(child));
  return node;
}

function plural(count, word) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

function makeId(prefix) {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

function countWords(text) {
  const trimmed = text.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

function splitLines(text) {
  return text.split("\n").map((line) => line.trim()).filter((line) => line !== "");
}

// Returns a whole number of minutes, 0 for an empty field, or null if invalid.
function parseMinutes(value) {
  if (value.trim() === "") return 0;
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0 || number > MAX_MINUTES) return null;
  return number;
}

function getAllRecipes() {
  return [...SAMPLE_RECIPES, ...state.myRecipes];
}

function getRecipeById(id) {
  return getAllRecipes().find((recipe) => recipe.id === id);
}

function isFavourite(id) {
  return state.favouriteIds.includes(id);
}

function getRecipeImage(recipe) {
  return recipe.isSample ? recipe.image : recipe.photo;
}

function getRecipeAlt(recipe) {
  return recipe.isSample ? recipe.imageAlt : `Photo of ${recipe.title}`;
}

// Temporary messages
function hideMessages() {
  clearTimeout(successTimer);
  els.messageSuccess.hidden = true;
  els.messageError.hidden = true;
}

function showSuccess(text) {
  hideMessages();
  els.messageSuccess.textContent = text;
  els.messageSuccess.hidden = false;
  successTimer = setTimeout(() => { els.messageSuccess.hidden = true; }, SUCCESS_MS);
}

function showError(text) {
  hideMessages();
  els.messageError.textContent = text;
  els.messageError.hidden = false;
}

// Field-level validation messages
function addDescribedBy(input, id) {
  const ids = (input.getAttribute("aria-describedby") || "").split(" ").filter(Boolean);
  if (!ids.includes(id)) ids.push(id);
  input.setAttribute("aria-describedby", ids.join(" "));
}

function showFieldError(input, message) {
  const errorId = `${input.id}-error`;
  let error = byId(errorId);
  if (!error) {
    error = h("p", { class: "field-error", id: errorId });
    input.insertAdjacentElement("afterend", error);
  }
  error.textContent = message;
  error.hidden = false;
  input.setAttribute("aria-invalid", "true");
  addDescribedBy(input, errorId);
}

function clearFieldError(input) {
  const error = byId(`${input.id}-error`);
  if (error) error.hidden = true;
  input.removeAttribute("aria-invalid");
}

function clearFormErrors(form) {
  form.querySelectorAll("input, select, textarea").forEach(clearFieldError);
}

/* ========== 4. LOCAL STORAGE ========== */

function isValidRecipe(recipe) {
  return recipe !== null && typeof recipe === "object" &&
    typeof recipe.id === "string" && typeof recipe.title === "string" &&
    Array.isArray(recipe.ingredients) && Array.isArray(recipe.steps);
}

function isValidBook(book) {
  return book !== null && typeof book === "object" &&
    typeof book.id === "string" && typeof book.name === "string" &&
    Array.isArray(book.recipeIds);
}

// Returns false only if saved data existed but could not be read.
function loadState() {
  let raw = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    return false;
  }
  if (raw === null) return true; // first visit: nothing saved yet

  try {
    const saved = JSON.parse(raw);
    if (Array.isArray(saved.myRecipes)) {
      state.myRecipes = saved.myRecipes.filter(isValidRecipe).map((recipe) => makeRecipe({ ...recipe, isSample: false }));
    }
    if (Array.isArray(saved.favouriteIds)) {
      state.favouriteIds = saved.favouriteIds.filter((id) => typeof id === "string");
    }
    if (Array.isArray(saved.books)) {
      state.books = saved.books.filter(isValidBook);
    }
    return true;
  } catch (error) {
    return false; // corrupted JSON: keep empty defaults
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    return false;
  }
}

/* ========== 5. RENDERING ========== */

function createCard(recipe) {
  const favButton = h("button", { type: "button", class: "fav" });
  updateFavButton(favButton, recipe.id);

  const body = h("div", { class: "body" },
    h("h4", { text: recipe.title }),
    h("p", { class: "meta", text: `${recipe.category} · ${recipe.totalTime} min · ${plural(recipe.ingredientCount, "ingredient")}` }),
    h("div", { class: "actions" },
      favButton,
      h("button", { type: "button", class: "view", text: "View" })
    )
  );

  const card = h("li", { class: "card", "data-id": recipe.id, "data-category": recipe.category });
  const src = getRecipeImage(recipe);
  if (src) card.append(h("img", { src, alt: getRecipeAlt(recipe) }));
  card.append(body);
  return card;
}

function updateFavButton(button, id) {
  const fav = isFavourite(id);
  button.setAttribute("aria-pressed", String(fav));
  button.textContent = `${fav ? "★" : "☆"} Favourite`;
}

function getVisibleRecipes() {
  const text = filters.text.trim().toLowerCase();
  return getAllRecipes().filter((recipe) => {
    const matchesText = text === "" ||
      recipe.title.toLowerCase().includes(text) ||
      recipe.ingredients.some((item) => item.toLowerCase().includes(text));
    const matchesCategory = filters.category === "" || recipe.category === filters.category;
    let matchesSource = true;
    if (filters.source === "sample") matchesSource = recipe.isSample;
    else if (filters.source === "mine") matchesSource = !recipe.isSample;
    else if (filters.source === "favourites") matchesSource = isFavourite(recipe.id);
    return matchesText && matchesCategory && matchesSource;
  });
}

function renderRecipes() {
  const visible = getVisibleRecipes();
  const samples = visible.filter((recipe) => recipe.isSample);
  const mine = visible.filter((recipe) => !recipe.isSample);

  els.sampleList.replaceChildren(...samples.map(createCard));
  els.myList.replaceChildren(...mine.map(createCard));
  els.sampleList.previousElementSibling.hidden = samples.length === 0;
  els.myList.previousElementSibling.hidden = mine.length === 0 && state.myRecipes.length > 0;

  els.resultCount.textContent = `Showing ${plural(visible.length, "recipe")}`;

  const filtersActive = filters.text.trim() !== "" || filters.category !== "";
  const showEmptyMy = state.myRecipes.length === 0 && !filtersActive &&
    (filters.source === "all" || filters.source === "mine");
  els.emptyMy.hidden = !showEmptyMy;
  els.emptySearch.hidden = !(visible.length === 0 && !showEmptyMy);
}

function renderBooks() {
  if (state.books.length === 0) {
    els.bookList.replaceChildren(h("li", { class: "empty" },
      h("p", { text: "You haven't created a book yet." })));
    return;
  }

  const items = state.books.map((book) => {
    const titles = book.recipeIds
      .map((id) => getRecipeById(id))
      .filter(Boolean)
      .map((recipe) => recipe.title);
    const summary = titles.length === 0
      ? "No recipes in this book yet."
      : `${plural(titles.length, "recipe")} · ${titles.join(", ")}`;

    return h("li", { class: "book", "data-id": book.id },
      h("div", {},
        h("strong", { text: book.name }),
        h("p", { class: "meta", text: summary })
      ),
      h("div", { class: "actions" },
        h("button", { type: "button", "data-action": "add", text: "Add recipe" }),
        h("button", { type: "button", class: "danger", "data-action": "delete", text: "Delete book" })
      )
    );
  });
  els.bookList.replaceChildren(...items);
}

function renderAll() {
  renderRecipes();
  renderBooks();
}

/* ========== 6. ADD A RECIPE ========== */

function updateNoteCounter() {
  const words = countWords(els.notes.value);
  els.notesCount.textContent = `${words} / ${MAX_NOTE_WORDS} words`;
  els.notesCount.classList.toggle("field-error", words > MAX_NOTE_WORDS);
}

// Reads and checks the form. Returns the cleaned values and a list of errors.
function validateRecipeForm() {
  const errors = [];
  const title = els.title.value.trim();
  const category = els.category.value;
  const ingredients = splitLines(els.ingredients.value);
  const steps = splitLines(els.steps.value);
  const notes = els.notes.value.trim();
  const prep = parseMinutes(els.prep.value);
  const cook = parseMinutes(els.cook.value);

  if (title === "") errors.push([els.title, "Enter a title for the recipe."]);
  else if (title.length > MAX_TITLE_LENGTH) errors.push([els.title, `Use ${MAX_TITLE_LENGTH} characters or fewer for the title.`]);

  if (category === "") errors.push([els.category, "Choose a category."]);
  if (prep === null) errors.push([els.prep, `Enter a whole number of minutes from 0 to ${MAX_MINUTES}, or leave it empty.`]);
  if (cook === null) errors.push([els.cook, `Enter a whole number of minutes from 0 to ${MAX_MINUTES}, or leave it empty.`]);
  if (ingredients.length === 0) errors.push([els.ingredients, "Enter at least one ingredient, one per line."]);
  if (steps.length === 0) errors.push([els.steps, "Enter at least one step, one per line."]);
  if (countWords(notes) > MAX_NOTE_WORDS) errors.push([els.notes, `Shorten your notes to ${MAX_NOTE_WORDS} words or fewer.`]);
  if (isPhotoLoading) errors.push([els.photo, "Wait for the photo to finish resizing, then save again."]);

  return { errors, values: { title, category, prep, cook, ingredients, steps, notes } };
}

function handleAddRecipe(event) {
  event.preventDefault();
  clearFormErrors(els.addForm);
  hideMessages();

  const { errors, values } = validateRecipeForm();
  if (errors.length > 0) {
    errors.forEach(([input, message]) => showFieldError(input, message));
    errors[0][0].focus();
    return;
  }

  const recipe = makeRecipe({
    id: makeId("u"),
    ...values,
    photo: pendingPhoto,
    isSample: false
  });

  state.myRecipes.push(recipe);
  if (!saveState()) {
    state.myRecipes.pop();
    showError("Could not save. Your browser storage may be full or blocked.");
    return;
  }

  renderAll();
  els.addForm.reset();
  pendingPhoto = "";
  updateNoteCounter();
  showSuccess(`“${recipe.title}” was added to My recipes.`);
}

/* ========== 7. PHOTO (loading feedback) ========== */

function resizeImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read"));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("decode"));
      image.onload = () => {
        const scale = Math.min(1, MAX_PHOTO_WIDTH / image.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function handlePhotoChosen() {
  clearFieldError(els.photo);
  pendingPhoto = "";
  const file = els.photo.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    els.photo.value = "";
    showFieldError(els.photo, "Choose an image file (JPG, PNG, WebP or GIF).");
    return;
  }
  if (file.size > MAX_PHOTO_FILE_BYTES) {
    els.photo.value = "";
    showFieldError(els.photo, "That photo is larger than 10 MB. Choose a smaller one.");
    return;
  }

  isPhotoLoading = true;
  els.loading.hidden = false;
  try {
    pendingPhoto = await resizeImageFile(file);
  } catch (error) {
    pendingPhoto = "";
    els.photo.value = "";
    showError("The photo could not be read. Try another image or save without a photo.");
  } finally {
    isPhotoLoading = false;
    els.loading.hidden = true;
  }
}

/* ========== 8. FAVOURITES, DETAILS, DELETE ========== */

function toggleFavourite(id) {
  const wasFavourite = isFavourite(id);
  state.favouriteIds = wasFavourite
    ? state.favouriteIds.filter((favId) => favId !== id)
    : [...state.favouriteIds, id];

  if (!saveState()) {
    state.favouriteIds = wasFavourite
      ? [...state.favouriteIds, id]
      : state.favouriteIds.filter((favId) => favId !== id);
    showError("Could not save your favourite. Your browser storage may be full or blocked.");
    return;
  }

  renderAll();
  const button = document.querySelector(`.card[data-id="${CSS.escape(id)}"] .fav`);
  if (button) button.focus();
}

function openDetail(id) {
  const recipe = getRecipeById(id);
  if (!recipe) return;
  currentDetailId = id;

  const dialog = els.detailDialog;
  els.detailTitle.textContent = recipe.title;
  dialog.querySelector(".meta").textContent =
    `${recipe.category} · ${recipe.totalTime} min total · ${plural(recipe.ingredientCount, "ingredient")}`;
  dialog.querySelector("ul").replaceChildren(...recipe.ingredients.map((item) => h("li", { text: item })));
  dialog.querySelector("ol").replaceChildren(...recipe.steps.map((item) => h("li", { text: item })));

  const hasNotes = recipe.notes !== "";
  dialog.querySelector("ol ~ h3").hidden = !hasNotes;
  const notes = dialog.querySelector("ol ~ p");
  notes.hidden = !hasNotes;
  notes.textContent = recipe.notes;

  els.detailDelete.hidden = recipe.isSample;
  els.detailTitle.setAttribute("tabindex", "-1");
  dialog.showModal();
  els.detailTitle.focus();
}

function closeDetail() {
  els.detailDialog.close();
  currentDetailId = null;
}

function hideUndoBar() {
  clearTimeout(undoTimer);
  els.undoBar.hidden = true;
}

function restoreLastDeleted() {
  if (!lastDeleted) return;
  const { recipe, index, wasFavourite, bookIds } = lastDeleted;
  state.myRecipes.splice(Math.min(index, state.myRecipes.length), 0, recipe);
  if (wasFavourite && !isFavourite(recipe.id)) state.favouriteIds.push(recipe.id);
  state.books.forEach((book) => {
    if (bookIds.includes(book.id) && !book.recipeIds.includes(recipe.id)) book.recipeIds.push(recipe.id);
  });
  lastDeleted = null;
}

function deleteRecipe(id) {
  const index = state.myRecipes.findIndex((recipe) => recipe.id === id);
  if (index === -1) return; // sample recipes cannot be deleted

  lastDeleted = {
    recipe: state.myRecipes[index],
    index,
    wasFavourite: isFavourite(id),
    bookIds: state.books.filter((book) => book.recipeIds.includes(id)).map((book) => book.id)
  };

  state.myRecipes.splice(index, 1);
  state.favouriteIds = state.favouriteIds.filter((favId) => favId !== id);
  state.books.forEach((book) => {
    book.recipeIds = book.recipeIds.filter((recipeId) => recipeId !== id);
  });

  if (!saveState()) {
    restoreLastDeleted();
    showError("Could not delete the recipe. Your browser storage may be full or blocked.");
    return;
  }

  closeDetail();
  renderAll();
  hideMessages();
  els.undoBar.hidden = false;
  clearTimeout(undoTimer);
  undoTimer = setTimeout(() => {
    els.undoBar.hidden = true;
    lastDeleted = null;
  }, UNDO_MS);
}

function undoDelete() {
  if (!lastDeleted) return;
  restoreLastDeleted();
  hideUndoBar();
  if (!saveState()) showError("The recipe is back on screen but could not be saved.");
  renderAll();
}

/* ========== 9. BOOKS ========== */

function handleCreateBook(event) {
  event.preventDefault();
  clearFieldError(els.bookName);
  hideMessages();

  const name = els.bookName.value.trim();
  const category = els.bookCategory.value;
  const isDuplicate = state.books.some((book) => book.name.toLowerCase() === name.toLowerCase());

  if (name === "") {
    showFieldError(els.bookName, "Enter a name for the book.");
  } else if (name.length > MAX_BOOK_NAME_LENGTH) {
    showFieldError(els.bookName, `Use ${MAX_BOOK_NAME_LENGTH} characters or fewer.`);
  } else if (isDuplicate) {
    showFieldError(els.bookName, "You already have a book with that name. Choose a different name.");
  }
  if (els.bookName.getAttribute("aria-invalid") === "true") {
    els.bookName.focus();
    return;
  }

  const recipeIds = category === ""
    ? []
    : getAllRecipes().filter((recipe) => recipe.category === category && isFavourite(recipe.id)).map((recipe) => recipe.id);

  const book = { id: makeId("b"), name, category, recipeIds };
  state.books.push(book);
  if (!saveState()) {
    state.books.pop();
    showError("Could not save the book. Your browser storage may be full or blocked.");
    return;
  }

  renderBooks();
  els.bookForm.reset();
  showSuccess(`Book “${name}” created with ${plural(recipeIds.length, "recipe")}.`);
}

function deleteBook(bookId) {
  const previous = state.books;
  state.books = state.books.filter((book) => book.id !== bookId);
  if (!saveState()) {
    state.books = previous;
    showError("Could not delete the book. Your browser storage may be full or blocked.");
    return;
  }
  renderBooks();
  showSuccess("Book deleted. Your recipes were not deleted.");
}

// A small dialog, built once, to choose which recipe to add to a book.
function ensureBookDialog() {
  if (bookDialog) return bookDialog;

  const select = h("select", { id: "book-recipe-select" });
  const cancel = h("button", { type: "button", id: "book-dialog-cancel", text: "Cancel" });
  const confirm = h("button", { type: "button", class: "btn", id: "book-dialog-confirm", text: "Add to book" });

  bookDialog = h("dialog", { id: "book-dialog", "aria-labelledby": "book-dialog-title" },
    h("h2", { id: "book-dialog-title", text: "Add a recipe to this book" }),
    h("div", { class: "field" },
      h("label", { for: "book-recipe-select", text: "Recipe" }),
      select
    ),
    h("div", { class: "actions" }, cancel, confirm)
  );
  document.body.append(bookDialog);

  cancel.addEventListener("click", () => bookDialog.close());
  confirm.addEventListener("click", () => addRecipeToBook(bookTargetId, select.value));
  return bookDialog;
}

function openBookDialog(bookId) {
  const book = state.books.find((item) => item.id === bookId);
  if (!book) return;

  const available = getAllRecipes().filter((recipe) => !book.recipeIds.includes(recipe.id));
  if (available.length === 0) {
    showError("Every recipe is already in this book.");
    return;
  }

  const dialog = ensureBookDialog();
  bookTargetId = bookId;
  dialog.querySelector("select").replaceChildren(
    ...available.map((recipe) => h("option", { value: recipe.id, text: recipe.title }))
  );
  dialog.querySelector("h2").textContent = `Add a recipe to “${book.name}”`;
  dialog.showModal();
}

function addRecipeToBook(bookId, recipeId) {
  const book = state.books.find((item) => item.id === bookId);
  if (!book || !recipeId || book.recipeIds.includes(recipeId)) return;

  book.recipeIds.push(recipeId);
  if (!saveState()) {
    book.recipeIds.pop();
    bookDialog.close();
    showError("Could not save the book. Your browser storage may be full or blocked.");
    return;
  }

  bookDialog.close();
  renderBooks();
  showSuccess(`Added “${getRecipeById(recipeId).title}” to “${book.name}”.`);
}

/* ========== 10. CLEAR DATA ========== */

function clearAllData() {
  try {
    localStorage.removeItem(STORAGE_KEY); // only this app's key
  } catch (error) {
    els.confirmDialog.close();
    showError("Could not clear your data. Your browser storage may be blocked.");
    return;
  }

  state.myRecipes = [];
  state.favouriteIds = [];
  state.books = [];
  lastDeleted = null;
  pendingPhoto = "";
  filters.text = "";
  filters.category = "";
  filters.source = "all";

  els.filterForm.reset();
  els.addForm.reset();
  els.bookForm.reset();
  clearFormErrors(els.addForm);
  clearFormErrors(els.bookForm);
  updateNoteCounter();
  hideUndoBar();

  renderAll();
  els.confirmDialog.close();
  showSuccess("All your recipes, favourites and books were cleared.");
}

/* ========== 11. EVENT LISTENERS ========== */

function handleFilterChange() {
  filters.text = els.search.value;
  filters.category = els.categoryFilter.value;
  filters.source = els.sourceFilter.value;
  renderRecipes();
}

function handleRecipeListClick(event) {
  const button = event.target.closest("button");
  const card = event.target.closest(".card");
  if (!button || !card) return;

  if (button.classList.contains("fav")) toggleFavourite(card.dataset.id);
  else if (button.classList.contains("view")) openDetail(card.dataset.id);
}

function handleBookListClick(event) {
  const button = event.target.closest("button");
  const book = event.target.closest(".book");
  if (!button || !book) return;

  if (button.dataset.action === "add") openBookDialog(book.dataset.id);
  else if (button.dataset.action === "delete") deleteBook(book.dataset.id);
}

function registerEvents() {
  els.filterForm.addEventListener("input", handleFilterChange);
  els.filterForm.addEventListener("change", handleFilterChange);
  els.filterForm.addEventListener("submit", (event) => event.preventDefault());

  els.addForm.addEventListener("submit", handleAddRecipe);
  els.notes.addEventListener("input", updateNoteCounter);
  els.photo.addEventListener("change", handlePhotoChosen);

  els.bookForm.addEventListener("submit", handleCreateBook);

  els.sampleList.addEventListener("click", handleRecipeListClick);
  els.myList.addEventListener("click", handleRecipeListClick);
  els.bookList.addEventListener("click", handleBookListClick);

  els.clearBtn.addEventListener("click", () => els.confirmDialog.showModal());
  els.confirmYes.addEventListener("click", clearAllData);
  els.confirmCancel.addEventListener("click", () => els.confirmDialog.close());

  els.detailClose.addEventListener("click", closeDetail);
  els.detailDelete.addEventListener("click", () => deleteRecipe(currentDetailId));
  els.undoBtn.addEventListener("click", undoDelete);
}

/* ========== 12. STARTUP ========== */

function init() {
  const loaded = loadState();
  renderAll();
  updateNoteCounter();
  registerEvents();
  if (!loaded) {
    showError("Your saved data could not be read, so the app started empty. Saving again will replace it.");
  }
}

init();