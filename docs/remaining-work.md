# Remaining work

What is still missing on `main` as of 2026-12-20 (commit `6ff0836`), from the pull requests, `requirements.md`, the project brief and a test of the app on Linux. Tick an item when it is merged to `main`.

## 1. Recipe detail (F3)

The server side is done. The detail page in the app only has the back link: the items below are ticked in `requirements.md` and described in PR #6 and the README, but their code was never written, so they have to be implemented from scratch.

- [x] **Add to plan (FR-F3.2):** choose a day and a meal of the week shown in the Planner. Ask before replacing a recipe already in that slot. Uses `PUT /plans/:weekStart/slots/:day/:meal`.
- [x] **Favourite (FR-F3.3):** button that turns on and off and shows the current state. Uses `PUT` and `DELETE /me/favourites/:recipeId`; `GET /recipes/:id` already returns `favourite`.
- [x] **Share (FR-F3.4):** copy `mealplanner://recipes/<id>` and show "Link copied".
- [x] **Open shared links (FR-F3.5, BR-F3.4):**
  - register the `mealplanner://` protocol in `client/main.js`;
  - allow only one copy of the app, and pass it the links opened while it is running;
  - open the recipe, after logging in if needed.

## 2. Return to the app after the GitHub login

Today the browser stays on "GitHub login finished. You can close this tab and go back to Meal Planner." The browser should hand control back to the app. This was listed under "Ideas for later" in PR #1.

Depends on the `mealplanner://` protocol and the single copy of the app from section 1.

- [ ] At the end of the login, the page served by `receiveGithubOutcome` (`client/main.js`) opens a `mealplanner://` link, such as `mealplanner://github-done`.
- [ ] The app recognises that link and only brings its window to the front. The one-time code keeps going through `127.0.0.1`, so it never appears in the link.
- [ ] Keep the "go back to Meal Planner" text on the page, for when the browser asks for permission or the link fails.
- [ ] Update "Login with GitHub" in the README.

## 3. Other fixes in the app

- [x] **Favourites in the recipe picker (FR-F4.3):** the Planner picker lists the user's own recipes and favourites, without repeating any.
- [x] **Expired session:** the app goes back to the login screen and shows the message there.
- [x] **Menus:** opening the menu of a planner slot closes the user menu, and the other way round.

## 4. Smaller items

- [x] **Ingredients in Portuguese:** the shopping list categories know the common Portuguese names, with or without accents. Unknown ingredients still go to Other.
- [x] **Malformed recipe id:** every path with a recipe id answers `404`, as for a recipe that does not exist.
- [x] **Recipe photo:** **Remove photo** in the recipe form takes the photo off when the recipe is saved (`DELETE /recipes/:id/photo`).
- [x] **Bought ingredients:** editing or deleting a recipe forgets the bought ingredients that are no longer on the list.

## 5. Documentation required by the project brief

- [ ] README: image of the app.
- [ ] README: link to the live server.
- [ ] README: table with what each student did.
- [ ] README: declaration of the use of GenAI (tools, purpose, parts affected, and how the output was reviewed). The brief makes this mandatory.
- [x] `requirements.md`: untick FR-F3.2 to FR-F3.5, BR-F3.4 and the "Add to plan" and "Favourite" acceptance criteria of F3 until they are done. *No longer needed: section 1 is done, so they stay ticked.*
- [x] README: "Recipe links" describes a feature that does not exist yet. Review it when section 1 is done. *Reviewed: it matches the app.*

## 6. To check by hand

- [ ] Windows: the window controls do not cover the search box or **New recipe** (F7).
- [ ] macOS and Windows: the window can be dragged by its top bar (F7).
- [ ] Login with GitHub from start to end, after section 2.
- [ ] `mealplanner://` links on Windows, macOS and Linux, with the app open and closed. With the app closed, macOS needs a packaged app.

**Later:** test against the server on the department VM.
