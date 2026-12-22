# Requirements — Meal Planner

## 1. Overview

Meal Planner is a desktop app (Electron) for planning a week of meals from recipes and generating a shopping list from that plan. Data lives on a Node.js + MongoDB server, so the same account works on any device.

- **Client (`/client`):** Electron app; talks to the server over HTTP and receives JSON.
- **Server (`/server`):** Node.js REST API using the native `http` module + MongoDB, deployed on the department VM (see section 5).
- **Libraries:** only `mongodb` and `electron` (course rule). Everything else uses Node/browser built-ins (e.g. `node:crypto`).

**Conventions**

- `F<n>`: feature. `FR-F<n>.<m>`: frontend requirement. `BR-F<n>.<m>`: backend requirement.
- Priority (MoSCoW): **Must**, **Should**, **Could**.
- Progress: tick a requirement (`- [x]`) when it is implemented and merged to `main`. Acceptance criteria are ticked once verified in the running app.
- Mockup references use the page numbers printed on `docs/Meal-Planner-Mockups.pdf`.
- Unless stated otherwise, every endpoint requires an authenticated user (session token in the `Authorization: Bearer <token>` header).

---

## 2. Features

### F1 — Authentication & account (Priority: Must)

**User story:** As a user, I want to create an account, log in and log out, so my recipes and plans are mine and follow me across devices.

Mockup: Login (p. 2); user badge at the bottom of the sidebar (p. 3–8).

**Frontend**

- [x] FR-F1.1 Login screen with username and password fields and a **Log in** button.
- [x] FR-F1.2 "Create an account" link opens a registration form (username, password, password confirmation). *No mockup yet; follows the login screen's style.*
- [x] FR-F1.3 Show the server's validation errors inline (e.g. "Wrong username or password", "Username already taken").
- [x] FR-F1.4 Store the session token so the user stays logged in after restarting the app.
- [x] FR-F1.5 **Logout:** clicking the user badge (avatar + name, bottom-left of the sidebar) opens a small menu with **Log out**. Logging out clears the stored token and returns to the login screen.
- [x] FR-F1.6 *(Should)* **Continue with GitHub** button starts GitHub OAuth login.

**Backend**

- [x] BR-F1.1 `POST /auth/register` creates a user. Usernames are unique. Passwords are stored hashed with `crypto.scrypt` and a random salt, never in plain text.
- [x] BR-F1.2 `POST /auth/login` creates a random session token (`crypto.randomBytes`), stores it in the `sessions` collection and returns it with basic user info.
- [x] BR-F1.3 `GET /auth/me` returns the current user (used to restore the session on startup).
- [x] BR-F1.4 `POST /auth/logout` deletes the session on the server. Sessions expire after 7 days (TTL index on `sessions.createdAt`).
- [x] BR-F1.5 *(Should)* GitHub OAuth flow creates or links a user from the GitHub account.
- Data: `users { _id, username, displayName, passwordHash, githubId?, createdAt }`, `sessions { token, userId, createdAt }`

**Acceptance criteria**

- [x] A user can register, log in, close the app, reopen it, and still be logged in.
- [x] A wrong password shows an error and does not log in.
- [x] Log out in the user menu returns to the login screen, and protected screens are no longer reachable.

---

### F2 — Discover recipes (Priority: Must)

**User story:** As a user, I want to browse and search recipes so I can find something to cook.

Mockup: Discover (p. 3).

**Frontend**

- [x] FR-F2.1 Grid of recipe cards showing photo, title, total time and servings.
- [x] FR-F2.2 Search box that matches recipe titles **or ingredient names**.
- [x] FR-F2.3 Tag filter chips: All, Vegetarian, Quick, Soups, Fish, Desserts. One chip is active at a time, and **All** is the default.
- [x] FR-F2.4 Clicking a card opens the recipe detail (F3).
- [x] FR-F2.5 **New recipe** button opens the recipe form (F6).
- [x] FR-F2.6 Empty state when no recipe matches.

**Backend**

- [x] BR-F2.1 `GET /recipes?search=&tag=` returns recipe summaries, filtered by title/ingredient text and tag.
- [x] BR-F2.2 Recipes from all users appear in Discover. Editing and deleting stay limited to the author (F5).

**Acceptance criteria**

- [x] Searching "eggs" lists recipes that contain eggs even if "eggs" isn't in the title.
- [x] Selecting "Fish" shows only recipes tagged Fish.

---

### F3 — Recipe detail (Priority: Must)

**User story:** As a user, I want to see a recipe's ingredients and steps, add it to my week, save it as a favourite, and share it.

Mockup: Recipe detail (p. 6).

**Frontend**

- [x] FR-F3.1 Show photo, title, tags, time, servings, author ("By Ana"), the ingredient list with quantities, and numbered method steps.
- [x] FR-F3.2 **Add to plan:** choose a day (Mon–Sun of the current planner week) and a meal (Breakfast/Lunch/Dinner), then confirm. If the slot is already taken, ask before replacing it.
- [x] FR-F3.3 **Favourite** toggles on and off, and the button shows the current state.
- [x] FR-F3.4 **Share:** a Share button copies the recipe's link to the clipboard and shows a short "Link copied" confirmation.
- [x] FR-F3.5 Opening a shared link takes the user to that recipe in the app (after logging in, if needed).
- [x] FR-F3.6 "← Discover" back link returns to the previous screen.

**Backend**

- [x] BR-F3.1 `GET /recipes/:id` returns the full recipe.
- [x] BR-F3.2 `PUT /me/favourites/:recipeId` and `DELETE /me/favourites/:recipeId` add and remove a favourite.
- [x] BR-F3.3 Adding to the plan uses the planner endpoint (BR-F4.2).
- [x] BR-F3.4 Share link format: `mealplanner://recipes/<id>`. The Electron app registers the `mealplanner://` protocol, so the link opens the app at that recipe.
- Data: `favourites { _id, userId, recipeId, createdAt }`, unique on `(userId, recipeId)`.

**Acceptance criteria**

- [x] Add to plan with Thursday/Dinner makes the recipe appear in that slot in the Planner.
- [ ] Share copies a link. Pasting it into a browser or a terminal `open`/`xdg-open` command opens the recipe in the app.
- [x] Favourite survives restarting the app and appears under My recipes → Favourites.

---

### F4 — Weekly planner (Priority: Must)

**User story:** As a user, I want to lay out breakfast, lunch and dinner for each day of the week.

Mockup: Planner (p. 4).

**Frontend**

- [x] FR-F4.1 Grid of 7 days (Mon–Sun) × 3 meals (Breakfast, Lunch, Dinner). Filled slots show the recipe title and time.
- [x] FR-F4.2 Header shows the week range (e.g. "Nov 23 – 29"), with **‹ / ›** buttons to move between weeks. It opens on the current week.
- [x] FR-F4.3 An empty slot shows **+ Add**, which opens a recipe picker (search your own recipes and favourites).
- [x] FR-F4.4 A filled slot can be opened (recipe detail), replaced or removed. Dragging its meal to another slot of the week moves it there; dropping it on a planned meal swaps the two.
- [x] FR-F4.5 Footer stats: "X of 21 meals planned" and "N different ingredients".
- [x] FR-F4.6 **Generate shopping list** builds the list for the shown week and opens it (F5).

**Backend**

- [x] BR-F4.1 `GET /plans/:weekStart` returns the plan for the week starting on that Monday (`YYYY-MM-DD`), or an empty plan.
- [x] BR-F4.2 `PUT /plans/:weekStart/slots/:day/:meal` with `{ recipeId }` sets a slot. `DELETE` on the same path clears it. `POST /plans/:weekStart/moves` with `{ from, to }` moves or swaps two slots in one step.
- Data: `plans { _id, userId, weekStart, slots: [{ day, meal, recipeId }] }`, unique on `(userId, weekStart)`.

**Acceptance criteria**

- [x] Plans for different weeks are independent, and navigating back shows the earlier plan unchanged.
- [x] Footer counts update immediately after adding or removing a meal.

---

### F5 — Shopping list (Priority: Must)

**User story:** As a user, I want one shopping list with every ingredient for the week added up, so I shop once.

Mockup: Shopping list (p. 5).

**Frontend**

- [x] FR-F5.1 Header shows the week it belongs to ("Week of Nov 23 – 29 · generated from your planner").
- [x] FR-F5.2 Items are grouped by category (Fruit and veg, Fish and meat, Store cupboard, Eggs and dairy, Other), each with its total quantity.
- [x] FR-F5.3 Clicking an item marks it as bought (struck through). Clicking again unmarks it.
- [x] FR-F5.4 Progress card shows "X of Y items bought" with a progress bar.
- [x] FR-F5.5 "Included recipes" lists each recipe with how many times it's planned (e.g. "Caldo verde × 2").

**Backend**

- [x] BR-F5.1 `GET /shopping-list/:weekStart` aggregates the ingredients of every planned meal, **summing quantities of the same ingredient with the same unit** (e.g. 2 × 400 g salt cod → 800 g).
- [x] BR-F5.2 Each ingredient maps to a category. Unknown ingredients go to "Other".
- [x] BR-F5.3 `PUT /shopping-list/:weekStart/items/:ingredient` with `{ bought: true|false }` stores the bought state per user and week.
- [x] BR-F5.4 If the plan changes, the list is recomputed. Bought state is kept for ingredients that are still on the list.

**Acceptance criteria**

- [x] Planning the same recipe twice doubles its ingredients on the list.
- [x] Bought items stay ticked after restarting the app.

---

### F6 — My recipes: create, edit, delete (Priority: Must)

**User story:** As a user, I want to manage the recipes I created and find my favourites.

Mockups: My recipes (p. 7), New recipe (p. 8).

**Frontend**

- [x] FR-F6.1 Two tabs with counts: **Created by me · N** and **Favourites · N**.
- [x] FR-F6.2 Each row shows photo, title, tag, time, servings and usage ("In 2 plans" / "Not planned"), with **Edit** and **Delete** buttons (Edit/Delete only on recipes you created).
- [x] FR-F6.3 Delete asks for confirmation and warns if the recipe is used in plans.
- [x] FR-F6.4 Recipe form (new and edit): photo (drag-and-drop or browse), title, time (min), serves, tags, ingredient rows (name + quantity + unit, removable, **+ Add ingredient**), method steps (numbered, **+ Add step**), and **Cancel** / **Save recipe** buttons.
- [x] FR-F6.5 Validate before saving: title required, time and serves are positive numbers, at least one ingredient and one step.

**Backend**

- [x] BR-F6.1 `POST /recipes`, `PUT /recipes/:id`, `DELETE /recipes/:id`. Only the author may edit or delete (otherwise `403`).
- [x] BR-F6.2 `GET /me/recipes` and `GET /me/favourites` for the two tabs, including the "in N plans" count.
- [x] BR-F6.3 Photo upload: `POST /recipes/:id/photo` (image types only, size limit e.g. 5 MB).
- [x] BR-F6.4 Deleting a recipe also removes it from plans and favourites.
- Data: `recipes { _id, authorId, title, timeMin, serves, tags[], photoUrl, ingredients: [{ name, quantity, unit }], steps: [string], createdAt }`

**Acceptance criteria**

- [x] A new recipe appears in Discover and My recipes right after saving.
- [x] A user can't edit or delete someone else's recipe, even by calling the API directly.

---

### F7 — Desktop window & layout (Priority: Must)

**User story:** As a user on macOS, Windows or Linux, I want the app to look right and never hide buttons under the system's window controls.

Applies to every screen.

The mockups put content in both top corners. The "Meal Planner" title sits top-left, where the **macOS** close/minimise/zoom buttons are. Search and **New recipe** sit top-right, where the **Windows/Linux** minimise/maximise/close buttons are. If the app uses a frameless or hidden title bar, those controls would cover the UI.

**Frontend**

- [x] FR-F7.1 Use `titleBarStyle: 'hidden'` (macOS) and `titleBarOverlay` (Windows/Linux) so the content extends into the title bar area. Alternatively, keep the native frame, which avoids the overlap completely.
- [x] FR-F7.2 Reserve a safe area for the window controls on each platform:
  - **macOS:** top-left padding (about 80 px wide × 40 px tall) so the traffic-light buttons don't cover the sidebar title.
  - **Windows/Linux:** top-right space equal to the overlay width (use the CSS `env(titlebar-area-*)` variables or `navigator.windowControlsOverlay`) so the controls don't cover the search box or the New recipe button.
- [x] FR-F7.3 Add a platform class (`platform-darwin`, `platform-win32`, `platform-linux`) to `<body>` via the preload script, so CSS can apply the right spacing.
- [x] FR-F7.4 The top bar area is draggable (`-webkit-app-region: drag`). Buttons and inputs inside it are `no-drag`, so they stay clickable.
- [x] FR-F7.5 The layout works from a minimum window size of 1024 × 700. Recipe cards wrap to fewer columns on narrower windows.

**Acceptance criteria**

- [x] On macOS, the traffic-light buttons don't overlap any text or control.
- [ ] On Windows, the minimise/maximise/close buttons don't overlap the search box or New recipe.
- [x] The window can be dragged by its top bar on every platform.

---

### F8 — Lazy loading (Priority: Should)

**User story:** As a user, I want the app to load only what I open, so it starts with less to load.

Mockup: extra feature marked on Discover (p. 3).

**Frontend**

- [x] FR-F8.1 The HTML, CSS and JavaScript of a screen are loaded the first time it is opened, and not again after that.
- [x] FR-F8.2 If a screen fails to load, show a message; opening it again retries.
- [x] FR-F8.3 Recipe photos far from the visible part of the page are only downloaded when the user scrolls near them.

**Acceptance criteria**

- [x] Before logging in, no file of any screen has been loaded.
- [x] Opening Shopping list for the first time loads its files; opening it again only asks the server for the list.

---

## 3. Non-functional requirements

- **Security:** passwords hashed with `crypto.scrypt`. All endpoints except register/login require a valid session token. Users can only modify their own data. Secrets come from `.env`, never from the repo.
- **Validation:** the server validates every request body and returns `400` with a readable message. It never trusts the client.
- **Errors:** the client shows a friendly message on network or server errors instead of a blank screen.
- **Sync:** all data is stored on the server, so logging in on another device shows the same recipes, plans and list.
- **Performance:** typical screens load in under 1 s on the department network.
