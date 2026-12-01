/* Pocket Recipes - script.js
   MILESTONE 3 STATUS: PLANNED WORK ONLY.
   Everything below is pseudocode in comments. No behaviour is implemented yet,
   so the page loads without errors and nothing here is a working feature. */

"use strict";

/*  1. DATA (variables and objects) 
   const STORAGE_KEY = "pocketRecipes.v1";
   const MAX_NOTE_WORDS = 250;
   const SAMPLE_RECIPES = [ six objects, ids "s1".."s6":
     { id, title, category, prep, cook, ingredients: [..], steps: [..], notes, image, isSample: true } ];
   let state = {
     myRecipes: [],      // user recipes: same shape, isSample false, photo as a data URL (or "")
     favouriteIds: [],   // ids of favourites (sample or mine)
     books: [],          // { id, name, category, recipeIds: [] }
     lastDeleted: null   // { recipe, wasFavourite, bookLinks } kept for Undo
   };
   let filters = { text: "", category: "", source: "all" };
*/

/*  2. DOM ELEMENTS 
   Select once with document.querySelector / getElementById:
   filter form, #search, #category-filter, #source-filter, #result-count,
   #sample-list, #my-list, #empty-my, #empty-search, #loading,
   #add-form and its fields (title, category, prep, cook, ingredients, steps, notes, photo),
   #title-error, #notes-count, #message-success, #message-error,
   #book-form, #book-name, #book-category, #book-list,
   #clear-btn, #confirm-dialog, #confirm-yes, #confirm-cancel,
   #detail-dialog, #detail-close, #undo-bar, #undo-btn.
*/

/*  3. STARTUP 
   function init():
   1. Try to read localStorage[STORAGE_KEY] inside try/catch.
   2. If found, JSON.parse it. If parsing fails, show #message-error and use empty defaults.
   3. Merge the parsed data into state (check each field is an array).
   4. Render the sample cards from SAMPLE_RECIPES (replace the static HTML cards).
   5. Call renderAll() to draw My recipes, favourite stars, books, count and empty states.
   6. Register all event listeners (section 4).
   Call init() at the bottom of the file.
*/

/*  4. EVENT LISTENERS 
   #filter-form "input" and "change"  -> handleFilterChange()
   #filter-form "submit"              -> preventDefault only
   #add-form "submit"                 -> handleAddRecipe(event)
   #notes "input"                     -> updateNoteCounter()
   #photo "change"                    -> handlePhotoChosen()
   #book-form "submit"                -> handleCreateBook(event)
   Click delegation on #sample-list and #my-list:
       .fav  -> toggleFavourite(id)
       .view -> openDetail(id)
   Click delegation on #book-list:
       "Add recipe" -> addRecipeToBook(bookId)   "Delete book" -> deleteBook(bookId)
   #clear-btn click -> confirm-dialog.showModal()
   #confirm-yes -> clearAllData()   #confirm-cancel -> close dialog
   #detail-close -> close dialog    Delete button in detail -> deleteRecipe(id)
   #undo-btn -> undoDelete()
*/

/*  5. CORE INTERACTIONS 

   F1 ADD - handleAddRecipe(event)
   1. event.preventDefault().
   2. Read and trim title, category, ingredients, steps, notes.
   3. If title is empty: set aria-invalid on #title, show #title-error, focus #title, stop.
   4. If category is empty, or ingredients or steps have no non-empty line: show an error next to the field and stop.
   5. Count notes words (split on whitespace). If over 250, show an error and stop.
   6. Convert prep and cook to numbers (empty -> 0, negative -> error).
   7. Split ingredients and steps by line, trim, drop blank lines.
   8. Build the object: id = "u" + Date.now(), title, category, prep, cook,
      totalTime = prep + cook, ingredientCount = ingredients.length, ingredients, steps, notes, photo, isSample false.
   9. Push to state.myRecipes, then saveState().
   10. If saving failed, remove it from state, show #message-error, stop.
   11. renderAll(), reset the form, show #message-success, and hide it after about 4 seconds.

   PHOTO - handlePhotoChosen()
   1. Read the first file. If it is not an image, show an error and clear the input.
   2. Show #loading.
   3. Read the file with FileReader, load it into an Image.
   4. Draw it on a canvas with a maximum width of 800px, then canvas.toDataURL("image/jpeg", 0.7).
   5. Store the result in a variable pendingPhoto. Hide #loading.
   6. On any failure, hide #loading, show #message-error, set pendingPhoto to "".

   F5 VIEW - openDetail(id)
   1. Find the recipe in SAMPLE_RECIPES or state.myRecipes.
   2. Fill title, meta line (category, total time, ingredient count), ingredients, steps, notes in #detail-dialog.
   3. Show the Delete button only when recipe.isSample is false.
   4. Call showModal() and focus the dialog heading.

   F3 FAVOURITE - toggleFavourite(id)
   1. If id is in favouriteIds, remove it; otherwise add it.
   2. Update the button text and aria-pressed.
   3. saveState(). If the Favourites filter is active, call renderAll().

   F2 DELETE - deleteRecipe(id)
   1. Stop if the recipe is a sample recipe.
   2. Save a copy in state.lastDeleted (with its favourite flag and the books that held it).
   3. Remove it from myRecipes, favouriteIds and every book's recipeIds.
   4. saveState(), renderAll(), close the dialog, show #undo-bar for about 8 seconds.
   UNDO (bonus) - undoDelete(): put lastDeleted back where it was, clear lastDeleted, saveState(), renderAll(), hide #undo-bar.

   SEARCH + FILTER - getVisibleRecipes()
   1. Start from sample + my recipes.
   2. Keep those whose title or any ingredient includes filters.text (case-insensitive).
   3. Keep those matching filters.category when it is not empty.
   4. Apply the Show filter: sample, mine, or favourites.
   5. Return the list. renderAll() uses it, updates #result-count,
      shows #empty-search when the list is empty, and shows #empty-my when myRecipes is empty and Show is "mine" or "all".

   F4 BOOKS - handleCreateBook(event)
   1. preventDefault, trim the name. If empty or a duplicate (case-insensitive), show an error and stop.
   2. If a category is chosen, recipeIds = ids of favourites in that category.
   3. Push { id, name, category, recipeIds } to state.books, saveState(), renderBooks(), clear the form, show confirmation.
   addRecipeToBook(bookId): ask which recipe by a select inside a small dialog, add the id if not already there, save, render.
   deleteBook(bookId): remove the book only (recipes stay), save, render.
   Each book shows its recipe count and titles; a book with none shows "No recipes in this book yet."
*/

/*  6. SAVE AND CLEAR 
   saveState(): try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true } catch { return false }
   clearAllData():
   1. localStorage.removeItem(STORAGE_KEY).
   2. Reset state to empty arrays, reset filters and form fields.
   3. renderAll() so sample cards remain and the My recipes empty state returns.
   4. Close #confirm-dialog and show a success message.
*/

/*  7. LOADING AND FAILURE 
   No API is planned, so there are no network requests.
   Loading feedback is only used for photo resizing (section 5).
   Failures handled: storage blocked or full, corrupted saved JSON, invalid image file.
*/