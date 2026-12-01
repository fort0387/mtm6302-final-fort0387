# Milestone 3 Progress Note: Pocket Recipes

## Completed Interface Work

The HTML and CSS interface for the Pocket Recipes application has been completed.

- **index.html:** Includes the header and navigation, search bar, category filters, six sample recipe cards, My Recipes section, Add Recipe form (F1), Recipe Details dialog (F5), Recipe Books section (F4), and Clear Data button with a confirmation dialog.
- **css/style.css:** Includes responsive layouts, button and form styling, visible keyboard focus indicators, and message styling. The layout displays one column on mobile, two columns at 600px, and three columns at 960px.
- **js/script.js:** Contains the planned JavaScript steps as comments. JavaScript functionality has not been implemented yet.

## Changes from the Original Plan

- Sample recipe photos are stored as JPG files in the `images/` folder.
- The lentil soup and pasta recipe cards were renamed to match their corresponding photos.
- Recipe images use a 3:2 aspect ratio and CSS `object-fit: cover` to maintain consistent image sizes.
- The recipe details view uses a native HTML `<dialog>` element instead of a separate page. This keeps the application within one `index.html` file.

## Interface States and How to Inspect Them

| Interface State | Element / Location | How to Inspect |
|---|---|---|
| Normal | Published page | Visible by default |
| Empty: No My Recipes | `#empty-my` | Visible by default because My Recipes starts empty |
| Empty: No Search Results | `#empty-search` | Remove the `hidden` attribute using DevTools |
| Success Message | `#message-success` | Remove the `hidden` attribute |
| Error Message | `#message-error` | Remove the `hidden` attribute |
| Field Error | `#title-error` | Remove `hidden` and set `aria-invalid="true"` on `#title` |
| Loading State | `#loading` | Remove the `hidden` attribute |
| Undo Bar | `#undo-bar` | Remove the `hidden` attribute |
| Clear Confirmation | `#confirm-dialog` | Run `document.getElementById("confirm-dialog").showModal()` in the browser console |
| Recipe Details | `#detail-dialog` | Run `document.getElementById("detail-dialog").showModal()` in the browser console |

## Remaining JavaScript Tasks

The following tasks will be implemented in the planned order:

1. Create recipe data objects, load sample recipes, implement local storage, and initialize the application.
2. Create rendering functions for recipe cards, recipe counts, and empty states.
3. Implement F1: Add Recipe functionality, including form validation and the 250-word notes limit.
4. Implement F3: Favourite and unfavourite recipes.
5. Implement F5: Display recipe details in the dialog.
6. Implement search and category filtering, allowing both filters to work together.
7. Implement F2: Delete recipes from My Recipes only, followed by the Undo functionality.
8. Implement photo resizing and browser storage.
9. Implement F4: Recipe Books, including category-based favourites and manually added recipes.
10. Implement the Clear Data button with a confirmation dialog.
11. Complete final functionality testing, responsive testing, and an accessibility review.

## Known Issues and Testing

The following checks have been performed:

- Responsive layout checks at narrow and wide screen sizes.
- Keyboard navigation using the Tab key.
- Form labels and image alternative text checks.
- Browser console checks.
- Published GitHub Pages version check.

**Known issues:**

- The "Weeknight Dinners" recipe book is currently a static example.
- Favourite stars, View buttons, forms, and dialogs are not fully functional because JavaScript behaviour has not yet been implemented.
- The application currently demonstrates the interface and planned interaction states rather than a fully working application.

## Client Feedback and Decisions – Olivia Chartrand

The following requirements and decisions were confirmed with the client:

- Feature numbering: F1 Add Recipe, F2 Delete Recipe, F3 Favourite Recipe, F4 Recipe Books, and F5 View Recipe Details.
- Approximately six sample recipes will be included.
- Sample recipes can be favourited but cannot be deleted.
- The My Recipes section will start empty.
- Recipe cards will display in one column on mobile and multiple columns on larger screens.
- Recipe notes will have a maximum limit of 250 words.
- Total preparation time and ingredient count will be calculated automatically.
- Uploaded photos will be resized and stored in the browser.
- A Clear Data button will be available with a confirmation step.
- An Undo option after deleting a recipe will be included as a bonus feature.
- Recipe Books will work as labels, with the option to include all favourite recipes from a category or manually add recipes.
- Search and category filters will work together.

### Client Communication

**Date the prototype was sent to Olivia:** [Insert actual date]

**Client response:** [Insert Olivia's actual reply, or write "No reply yet" and include the date of your follow-up.]

---

## Next Steps

The next stage is to implement the JavaScript functionality according to the agreed requirements. After implementation, the application will be tested to ensure that all five features work correctly, data is saved in the browser, and the interface remains responsive and accessible.