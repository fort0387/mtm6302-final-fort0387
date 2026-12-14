# Testing record – Pocket Recipes

Developer: Developer: Khaled · Tested on: Chrome 131 (Windows 11), laptop, 12 décembre 2026
**How to use:** run each test yourself, then write the *real* result in "Actual result" and mark Pass or Fail. Do not fill a row you have not run. If a test fails, fix the code, then add a retest row (same ID + "R") with the date.

Columns: **Starting conditions** → **Action** → **Expected** → **Actual** → **Outcome**

## A. Local site (open index.html with a local server or Live Server)

| ID | Starting conditions | Action | Expected result | Actual result | Outcome |
|----|---------------------|--------|-----------------|---------------|---------|
| T01 | First load, storage cleared (DevTools > Application > Local Storage) | Open the page | 6 sample cards, "Showing 6 recipes", My recipes empty state visible, books empty message, no console errors | | |
| T02 | First load | Search "lentil" | Only Lentil soup shown, count "Showing 1 recipe" | | |
| T03 | First load | Search "xyz" | "No recipes match your search" shown, count 0 | | |
| T04 | Search "lentil" active | Clear the search box | All 6 recipes return | | |
| T05 | First load | Category = Dessert | Only Chocolate chip cookies | | |
| T06 | First load | Show = My recipes | My recipes empty state with Add button | | |
| T07 | First load | Click ☆ Favourite on Pancakes | Button becomes ★ and aria-pressed="true"; saved key appears in Local Storage | | |
| T08 | T07 done | Show = Favourites | Only Pancakes shown | | |
| T09 | T07 done | Refresh page | Pancakes still favourited | | |
| T10 | First load | Click View on Lentil soup | Dialog shows correct ingredients, steps, notes; no Delete button; Close works; Escape closes | | |
| T11 | Empty form | Click Save recipe | Errors for title, category, ingredients, steps; focus moves to Title | | |
| T12 | Form filled, title only spaces | Save | Title error shown (spaces do not count) | | |
| T13 | Form filled, Prep = -5 | Save | Prep error shown, nothing saved | | |
| T14 | Form filled, notes > 250 words | Save | Notes error shown, counter turns error colour | | |
| T15 | Valid form, no photo | Save | Success message, card appears under My recipes, total time = prep + cook, ingredient count correct, form reset, empty state gone | | |
| T16 | T15 done | Refresh | Recipe still there with same details | | |
| T17 | Valid form + photo (large JPG) | Choose photo, then Save | "Resizing photo…" appears then disappears; card shows photo with alt text | | |
| T18 | Photo input | Choose a non-image file (e.g. .pdf) | Error under photo field, input cleared | | |
| T19 | My recipe exists | Open it, click Delete recipe | Recipe removed, Undo bar appears | | |
| T20 | T19 done | Click Undo within 8 s | Recipe back in the same place | | |
| T21 | T19 done | Wait 8+ s | Undo bar disappears; refresh confirms recipe is gone | | |
| T22 | First load | Create book "Weeknight dinners" with no category | Book appears: "No recipes in this book yet." | | |
| T23 | Book exists | Create another book with name "weeknight DINNERS" | Duplicate error, no book created | | |
| T24 | Lentil soup is favourite | Create book with category Dinner | Book contains Lentil soup | | |
| T25 | Book exists | Add recipe to book (dialog) | Recipe listed, count updated; already-added recipes not offered again | | |
| T26 | Book containing a my-recipe | Delete that recipe | Recipe removed from the book too | | |
| T27 | Book exists | Delete book | Book gone, recipes still exist | | |
| T28 | Recipes, favourites, books saved; another app's key exists in Local Storage (e.g. add key "other-app") | Clear all my data > Clear everything | Pocket Recipes data gone, samples remain, empty states return, "other-app" key still present | | |
| T29 | Same | Click Clear then "Keep my data" | Nothing deleted | | |
| T30 | Saved data exists | In DevTools, set the key's value to `{bad json` and refresh | Page loads without crashing, error message shown, app works empty | | |
| T31 | Normal | Save 3 recipes, favourite 2, delete 1, refresh | Counts, stars and books all consistent after refresh | | |
| T32 | Normal | Add the same title twice | Both saved as separate recipes (this is the intended behaviour; note if you decide otherwise) | | |

## B. Keyboard and layout

| ID | Starting conditions | Action | Expected result | Actual result | Outcome |
|----|---------------------|--------|-----------------|---------------|---------|
| K01 | Page loaded | Press Tab from the top | Skip link appears first, focus outline visible on every control | | |
| K02 | Page loaded | Use only keyboard to add a recipe | All fields reachable, Enter/Space work on buttons, success message appears | | |
| K03 | Dialog open | Tab through dialog | Focus stays inside; Escape closes; focus returns to the opener | | |
| K04 | Page loaded | Resize to 360 px wide (DevTools) | No horizontal scroll, 1-column cards, forms usable | | |
| K05 | Page loaded | Resize to 1200 px | 3-column grid | | |

## C. Published site (GitHub Pages)

Repeat at least T01, T15, T16, T17, T28 and K02 on the published URL, after the latest push. Check that all images load.

| ID | Published URL | Date | Result | Outcome |
|----|---------------|------|--------|---------|
| P01 | | | | |

## D. Fixes and retests

| Test ID | What failed | What I changed (file/function) | Retest date | Retest result |
|---------|-------------|--------------------------------|-------------|---------------|
| | | | | |

