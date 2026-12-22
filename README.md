# meal-planner

Meal Planner is a desktop app for keeping recipes and planning the week's meals. It has two parts:

- **`server/`**: a Node.js 22 API built with the native `http` module, which stores its data in MongoDB.
- **`client/`**: an Electron app that talks to the API.

The project only uses the `mongodb` and `electron` libraries. Everything else uses Node's built-in modules.

![Discover screen of Meal Planner, with a grid of recipe photos](docs/images/discover.jpg)

- **Live server:** `http://10.17.0.211:3000`. Open [`/health`](http://10.17.0.211:3000/health) to check that it is up. The address has no page of its own, only the API. It is a private address, so it only opens from the department's network. See the [API](#api).
- **Run the app:** [Running the client](#running-the-client). `pnpm start` connects to the live server.
- **Run everything locally:** [Running the server](#running-the-server).
- **Who did what:** [Contributions](#contributions). **Use of GenAI:** [Use of generative AI](#use-of-generative-ai).

## Project structure

```
client/
  main.js            Electron main process: window, settings, GitHub login receiver
  github-done.html   Page shown in the browser at the end of the GitHub login
  config.cfg         Client settings (see "Configuration")
  window/
    index.html       The single page: login, sidebar and the space for the screens
    renderer.js      Preload: passes settings and the server URL to the page, then starts it
    app.js           Decides which screen is shown
    features/        One folder per feature (auth, layout, ...), with the HTML, CSS and JavaScript of its screen
    shared/          Code used by several features (API calls, forms, weeks, base styles)
server/
  server.js          Starts the HTTP server
  config.cfg         Server settings (see "Configuration")
  app/
    router.js        List of routes
    features/        One folder per feature (auth, health, ...)
    http/            Request and response helpers
    db/              MongoDB connection and demo data
    shared/          Error catalogue and the Result helpers
docs/
  requirements.md    Features and requirements
  remaining-work.md  What was left to do near the end, and what is still to check
  Meal-Planner-Mockups.pdf
.env.example         Template for server/.env
```

## Running the server

### With Docker or Podman (recommended)

The setup in `server/` runs two containers:

- **mongo**: MongoDB 8 on `localhost:27017`, with its data kept in the `mongo-data` volume.
- **server**: the API on `http://localhost:3000`. It loads the demo data on start and reloads itself when the code changes (`node --watch`).

```bash
cd server
docker compose up --build -d
```

With Podman, use `podman-compose` with the same arguments. The source folder is mounted with `:z`, so it also works on systems with SELinux (e.g. Fedora).

Useful commands:

| Command | What it does |
|---|---|
| `docker compose logs -f` | Follow the logs |
| `docker compose restart server` | Restart the API (needed after changing `server/.env`) |
| `docker compose down` | Stop the containers |
| `docker compose down -v` | Stop the containers and delete the MongoDB data |

### Without containers

You need Node.js 22, pnpm and a MongoDB server on `localhost:27017`.

```bash
cd server
pnpm install
pnpm seed      # creates the indexes and the demo data
pnpm start
```

### Demo account

The demo data creates the user **`ana`** with the password **`demo1234`**, together with some recipes, their photos and a weekly plan.

The photos are in `server/app/db/demo-photos`. They come from Wikimedia Commons, reduced to 960 pixels wide:

| Recipe | Photo | Author | Licence |
|---|---|---|---|
| Bacalhau à Brás | [Bacalhau a Bras](https://commons.wikimedia.org/wiki/File:Bacalhau_a_Bras.jpg) | Fpenteado at en.wikipedia | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Caldo verde | [Caldo verde - Jul 2008](https://commons.wikimedia.org/wiki/File:Caldo_verde_-_Jul_2008.jpg) | Therese C | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Arroz de pato | [Arroz de Pato (4948416093)](https://commons.wikimedia.org/wiki/File:Arroz_de_Pato_%284948416093%29.jpg) | ricardo from London | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Bifanas | [Bifana on a plate](https://commons.wikimedia.org/wiki/File:Bifana_on_a_plate.jpg) | Alberto González | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Salada de grão | [Colorful healthy Chickpea Salad - 49859083608](https://commons.wikimedia.org/wiki/File:Colorful_healthy_Chickpea_Salad_-_49859083608.jpg) | FitTasteTic | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) |
| Francesinha | [Francesinha encaixados porto portugal](https://commons.wikimedia.org/wiki/File:Francesinha_encaixados_porto_portugal.jpg) | Ih8connecticut | [CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| Sopa de legumes | [Vegetable soup 6](https://commons.wikimedia.org/wiki/File:Vegetable_soup_6.jpg) | Gannu03 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Pudim flan | [Homemade Flan](https://commons.wikimedia.org/wiki/File:Homemade_Flan.jpg) | Cary Bass | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5) |
| Panquecas | [Pancakes on plate, July 2023](https://commons.wikimedia.org/wiki/File:Pancakes_on_plate,_July_2023.jpg) | Infrogmation of New Orleans | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |

## Running the client

```bash
cd client
pnpm install
pnpm start:local   # uses the server on http://localhost:3000
pnpm start         # uses the deployed server (LIVE_SERVER_URL)
```

The page only works inside Electron, because it gets its settings from the preload (`renderer.js`).

## Lazy loading

- **Screens:** at startup the app only loads the login, the sidebar and the shared code. The HTML, CSS and JavaScript of each screen (Discover, Planner, Shopping list, My recipes, recipe detail and recipe form) are loaded the first time it is opened, and kept for the next times. Discover is the first screen, so it is loaded right after logging in. If a file fails to load, the app shows a message, and opening the screen again retries. `features/layout/screen-loader.js` lists the files of each screen and loads them.
- **Recipe photos:** they use the browser's `loading="lazy"`, so photos far from the visible part of the page are only downloaded when the user scrolls near them.

To see it, open the developer tools (`Ctrl+Shift+I`, or `Cmd+Option+I` on macOS), choose the **Network** tab and open a screen for the first time.

## Configuration

Settings that can change live in a `config.cfg` file in each part, in `KEY=value` format. Secrets never go in `config.cfg`.

### Server: `server/config.cfg`

| Key | Meaning |
|---|---|
| `PORT` | Port the API listens on |
| `PUBLIC_URL` | Address of the API as seen from the browser and the app; used to build the GitHub callback URL and the recipe photo URLs |
| `MAX_BODY_BYTES` | Largest accepted request body |
| `MAX_PHOTO_BYTES` | Largest accepted recipe photo (5 MB) |
| `MONGO_URL`, `MONGO_TIMEOUT_MS` | MongoDB connection string and how long to wait for it |
| `SESSION_LIFETIME_SECONDS` | How long a login lasts (7 days) |
| `USERNAME_MIN_LENGTH`, `USERNAME_MAX_LENGTH` | Username length rules |
| `PASSWORD_MIN_LENGTH`, `PASSWORD_MAX_LENGTH` | Password length rules |
| `SEARCH_MAX_LENGTH` | Longest accepted search text in Discover |
| `OAUTH_URL_GITHUB`, `API_URL_GITHUB` | GitHub addresses |
| `LOGIN_LIFETIME_SECONDS_GITHUB` | How long a GitHub login can take before it expires |
| `REQUEST_TIMEOUT_MS_GITHUB` | Timeout for each request to GitHub |
| `MAX_USERNAME_ATTEMPTS_GITHUB` | How many usernames to try (`ana`, `ana-2`, ...) for a new GitHub user |

Values are read in this order, and the first one found wins:

1. The process environment (e.g. `environment:` in `docker-compose.yml`)
2. `server/.env`
3. `server/config.cfg`

### Server secrets: `server/.env`

Secrets are only read from the environment or from `server/.env`, which is listed in `.gitignore` and must never be committed. Start from the template:

```bash
cp .env.example server/.env   # from the root of the repository
```

```
CLIENT_ID_GITHUB=...
CLIENT_SECRET_GITHUB=...
```

Without these two values the server still runs, but **Continue with GitHub** answers that GitHub login is not available.

### Client: `client/config.cfg`

| Key | Meaning |
|---|---|
| `LIVE_SERVER_URL` | Server used by `pnpm start` |
| `LOCAL_SERVER_URL` | Server used by `pnpm start:local` |
| `LOGIN_TIMEOUT_MS_GITHUB` | How long the app waits for the GitHub login to finish |
| `WINDOW_WIDTH`, `WINDOW_HEIGHT`, `WINDOW_MIN_WIDTH`, `WINDOW_MIN_HEIGHT` | Window size |
| `SESSION_STORAGE_KEY` | Name under which the session token is kept |
| `USERNAME_MIN_LENGTH`, `USERNAME_MAX_LENGTH`, `PASSWORD_MIN_LENGTH`, `MAX_PHOTO_BYTES` | Checks done before calling the server; keep them equal to the server's |

## Login with GitHub

**Continue with GitHub** opens the GitHub page in the system browser:

1. The app opens a temporary server on `127.0.0.1` and opens `/auth/github/start` in the browser.
2. The server redirects to GitHub. After the user authorises, GitHub sends them back to `/auth/github/callback`.
3. The server checks the login, finds or creates the user, and sends a one-time code to the app's temporary server.
4. The app trades the code for a session token with `POST /auth/github/exchange`.
5. The page left in the browser opens `mealplanner://github-done`, which only brings the app to the front: the one-time code is never in that link. The browser may ask for permission first. If the link doesn't open, the page has an **Open Meal Planner** link, and the tab can be closed at any time.

To enable it, create a GitHub OAuth App (*GitHub → Settings → Developer settings → OAuth Apps*) for each place the server runs:

| Where | Homepage URL | Authorization callback URL |
|---|---|---|
| Local | `http://localhost:3000` | `http://localhost:3000/auth/github/callback` |
| Deployed | the server's `PUBLIC_URL` | `<PUBLIC_URL>/auth/github/callback` |

Put its Client ID and a Client secret in `server/.env` (locally) or in the repository secrets (deployed). The callback URL must match `PUBLIC_URL` exactly; otherwise GitHub shows "The redirect_uri is not associated with this application".

## Recipe links

**Share** on a recipe copies a link like `mealplanner://recipes/<id>`. When the app starts, it registers itself as the handler for `mealplanner://` links. Opening a link (from a browser, or with `open` on macOS, `xdg-open` on Linux or `start` on Windows) brings the app to that recipe, after logging in if needed. Only one copy of the app runs at a time: if a link starts a second copy, it passes the link to the one already open and quits.

While developing (`pnpm start` or `pnpm start:local`), the app isn't a packaged application yet, so:

- on macOS, links open the recipe while the app is running. When it is closed, macOS opens a plain Electron window instead;
- on Linux, the app writes `~/.local/share/applications/meal-planner.desktop` each time it starts, because the system needs that file to know which app opens the links. It then runs `update-desktop-database` (package `desktop-file-utils`), because browsers installed with Flatpak only find the app through that index. Start the app once before using a link;
- on Windows, links work with the app open or closed;
- on any system, a link can be passed when starting the app: `pnpm start:local mealplanner://recipes/<id>`.

## API

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | `200` when the API and MongoDB are up |
| `POST` | `/auth/register` | Creates an account and logs in |
| `POST` | `/auth/login` | Logs in with username and password; returns a session token |
| `GET` | `/auth/me` | Returns the logged-in user |
| `POST` | `/auth/logout` | Ends the current session |
| `GET` | `/auth/github/start` | Starts the GitHub login (opened in the browser) |
| `GET` | `/auth/github/callback` | Where GitHub sends the user back |
| `POST` | `/auth/github/exchange` | Trades the one-time code for a session token |
| `GET` | `/plans/:weekStart` | Returns the plan for the week starting on that Monday (`YYYY-MM-DD`), or an empty plan |
| `PUT` | `/plans/:weekStart/slots/:day/:meal` | Puts the recipe `{ recipeId }` in a slot, replacing any recipe already there; returns the updated plan |
| `DELETE` | `/plans/:weekStart/slots/:day/:meal` | Clears a slot; returns the updated plan |
| `POST` | `/plans/:weekStart/moves` | Moves the meal in slot `from` to slot `to`, both `{ day, meal }`, swapping the two if `to` is taken; returns the updated plan. `404` if `from` is empty |
| `GET` | `/recipes?search=&tag=` | Lists the recipes of every user, sorted by title. `search` keeps those whose title or ingredients contain every word, ignoring case and accents. `tag` is one of `Vegetarian`, `Quick`, `Soups`, `Fish`, `Desserts` |
| `POST` | `/recipes` | Creates a recipe owned by the logged-in user from `{ title, timeMin, serves, tags, ingredients: [{ name, quantity, unit }], steps }`; returns the full recipe. `tags` and `unit` are optional |
| `GET` | `/recipes/:id` | Returns a recipe with its author, ingredients, steps and whether it is one of the user's favourites |
| `PUT` | `/recipes/:id` | Replaces the details of a recipe with the same fields as `POST /recipes`; only its author may do it (otherwise `403`); returns the full recipe |
| `POST` | `/recipes/:id/photo` | Sets the photo of a recipe, replacing the previous one; only its author may do it (otherwise `403`). The body is the image itself: JPEG, PNG or WebP, up to 5 MB. Returns the full recipe, with the new `photoUrl` |
| `DELETE` | `/recipes/:id/photo` | Removes the photo of a recipe; only its author may do it (otherwise `403`). Returns the full recipe, with `photoUrl` set to `null` |
| `DELETE` | `/recipes/:id` | Deletes a recipe and removes it from every plan and favourites list; only its author may do it (otherwise `403`) |
| `GET` | `/photos/:id` | Returns a recipe photo; needs no login, so that `photoUrl` can be used in an image |
| `GET` | `/me/recipes` | Lists the recipes created by the logged-in user, sorted by title, each with `planCount`: how many weekly plans, of any user, include it |
| `GET` | `/me/favourites` | Lists the favourite recipes of the logged-in user, sorted by title, each with `planCount` as in `/me/recipes` |
| `PUT` | `/me/favourites/:recipeId` | Adds a recipe to the user's favourites |
| `DELETE` | `/me/favourites/:recipeId` | Removes a recipe from the user's favourites |
| `GET` | `/shopping-list/:weekStart` | Returns the shopping list of the week: the ingredients of every planned meal, with the quantities of the same ingredient and unit added up and the items grouped by category (`Fruit and veg`, `Fish and meat`, `Store cupboard`, `Eggs and dairy`, `Other`), and how many times each recipe is planned |
| `PUT` | `/shopping-list/:weekStart/items/:ingredient` | Marks the ingredient, given by its name, as bought or not with `{ bought: true\|false }`; returns the updated shopping list |

Requests that need a login send the token in the `Authorization: Bearer <token>` header. Errors come back as `{ "error": "..." }` with a matching HTTP status.

## Deployment

Every push to `main` (except changes only to docs and `.md` files) runs `.github/workflows/deploy.yml` on the self-hosted runner. The workflow:

1. installs the dependencies;
2. writes `server/.env` from the repository secrets;
3. starts the app against a throwaway database as a smoke test;
4. restarts MongoDB if needed and the server;
5. checks `/health`, and rolls back to the last good version if it fails.

Repository secrets (*Settings → Secrets and variables → Actions*):

| Secret | Required | Value |
|---|---|---|
| `PORT` | yes | Port of the API |
| `MONGO_URL` | yes | MongoDB connection string |
| `PUBLIC_URL` | for GitHub login and recipe photos | e.g. `http://10.17.0.211:3000`, without a trailing `/` |
| `CLIENT_ID_GITHUB` | for GitHub login | Client ID of the deployed OAuth App |
| `CLIENT_SECRET_GITHUB` | for GitHub login | Client secret of the deployed OAuth App |

## Contributions

| Student | GitHub | Work |
|---|---|---|
| Rodrigo Miguel Santos Rodrigues | [rmsr2004](https://github.com/rmsr2004) | Project setup: native `http` server, Docker, deploy workflow and requirements. Features: authentication and GitHub login (F1), weekly planner (F4), shopping list (F5), my recipes and recipe form (F6), desktop window and layout (F7), lazy loading (F8). Also the return to the app after the GitHub login, fixes to the session, menus and recipe picker, and window fixes on Windows and Linux |
| João Afonso dos Santos Simões | [JSimoes04](https://github.com/JSimoes04) | Features: Discover (F2), recipe detail and favourites (F3), with adding to the plan, sharing and `mealplanner://` links. Interface improvements: moving planned meals by drag and drop, with its request on the server, the controls of each planned meal, and the icons |

## Use of generative AI

We used Claude Code (Anthropic) as a support tool. The idea, the features and the decisions about the project are ours.

| Used for | Parts affected |
|---|---|
| Discussing and validating our ideas | Planning of the features, `requirements.md` |
| Finding and fixing errors | Client and server |
| Turning the mockups into HTML and CSS | Screens of the client |
| Writing the deploy pipeline | `.github/workflows/deploy.yml` |
| Writing the settings files and the code that reads them | `config.cfg` and `config.js`, in the client and in the server |
| Writing the demo data and the script that fills the database | `server/app/db/demo-data.js` |
| Implementing the login with GitHub (OAuth 2.0) | `github-service.js` and the GitHub routes in the server, and the GitHub login in the client |
| Writing code of some features, from our requirements and decisions | Authentication (F1), weekly planner (F4), shopping list (F5) and lazy loading (F8) |
| Testing the app | Lazy loading (F8) |
| Writing documentation | README, commit messages and pull requests |

**How we reviewed and adapted the output:** we reviewed and tested all the code that was written, and changed whatever was not the way we wanted.
