const LARGER_UNITS = { g: 'kg', ml: 'l' };
const UNITS_PER_LARGER_UNIT = 1000;
const PLURAL_UNITS = {
    bottle: 'bottles', bunch: 'bunches', can: 'cans', clove: 'cloves', cup: 'cups', jar: 'jars', pack: 'packs',
    slice: 'slices', tin: 'tins',
};

const shoppingListScreen = document.querySelector('#shopping-list');
const shoppingListWeek = shoppingListScreen.querySelector('.shopping-list-week');
const shoppingListError = shoppingListScreen.querySelector('.form-error');
const shoppingListMessage = shoppingListScreen.querySelector('.shopping-list-message');
const shoppingListLayout = shoppingListScreen.querySelector('.shopping-list-layout');
const shoppingCategories = shoppingListScreen.querySelector('.shopping-categories');
const boughtCount = shoppingListScreen.querySelector('.bought-count');
const boughtProgress = shoppingListScreen.querySelector('.bought-progress');
const includedRecipes = shoppingListScreen.querySelector('.included-recipes');

let shoppingListQuery = null;
let pendingBoughtChanges = Promise.resolve();

function openShoppingList(token, monday) {
    const weekRange = formatWeekRange(monday);
    shoppingListWeek.textContent = `Week of ${weekRange} · generated from your planner`;
    showShoppingListMessage('Loading shopping list…');
    loadShoppingList({ token, weekStart: toIsoDate(monday) });
}

async function loadShoppingList(query) {
    shoppingListQuery = query;
    try {
        const shoppingList = await getShoppingList(query.token, query.weekStart);
        if (query === shoppingListQuery) {
            renderShoppingList(shoppingList);
        }
    } catch (problem) {
        if (query === shoppingListQuery) {
            showShoppingListError(problem.message);
        }
    }
}

function renderShoppingList({ categories, recipes }) {
    if (categories.length === 0) {
        showShoppingListMessage('Nothing to buy yet. Add meals to this week in the Planner.');
        return;
    }

    const categoryCards = categories.map(createCategoryCard);
    const recipeItems = recipes.map(createIncludedRecipe);
    const items = categories.flatMap((category) => category.items);
    shoppingCategories.replaceChildren(...categoryCards);
    includedRecipes.replaceChildren(...recipeItems);
    showProgress(items);
    showOnlyInShoppingList(shoppingListLayout);
}

function createCategoryCard({ name, items }) {
    const title = document.createElement('h2');
    title.className = 'shopping-category-title';
    title.textContent = name;

    const list = document.createElement('ul');
    list.className = 'shopping-items';
    const rows = items.map(createShoppingItem);
    list.append(...rows);

    const card = document.createElement('section');
    card.className = 'shopping-card';
    card.append(title, list);
    return card;
}

function createShoppingItem(item) {
    const quantityText = formatQuantity(item);
    const name = createText('shopping-item-name', item.name);
    const quantity = createText('shopping-item-quantity', quantityText);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'shopping-item';
    button.setAttribute('aria-pressed', String(item.bought));
    button.append(name, quantity);
    button.addEventListener('click', () => toggleBought(item, button));

    const row = document.createElement('li');
    row.append(button);
    return row;
}

function formatQuantity({ quantity, unit }) {
    const largerUnit = LARGER_UNITS[unit];
    if (largerUnit && quantity >= UNITS_PER_LARGER_UNIT) {
        const largerQuantity = formatNumber(quantity / UNITS_PER_LARGER_UNIT);
        return `${largerQuantity} ${largerUnit}`;
    }

    const amount = formatNumber(quantity);
    const unitName = quantity > 1 ? PLURAL_UNITS[unit] ?? unit : unit;
    return `${amount} ${unitName}`.trim();
}

function formatNumber(number) {
    return number.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function createIncludedRecipe({ title, timesPlanned }) {
    const item = document.createElement('li');
    item.textContent = `${title} × ${timesPlanned}`;
    return item;
}

function showProgress(items) {
    const bought = items.filter((item) => item.bought).length;
    boughtCount.textContent = `${bought} of ${items.length} items bought`;
    boughtProgress.max = items.length;
    boughtProgress.value = bought;
}

function toggleBought(item, button) {
    const query = { ...shoppingListQuery };
    shoppingListQuery = query;
    shoppingListError.hidden = true;
    showBought(item, button, !item.bought);
    pendingBoughtChanges = pendingBoughtChanges.then(() => sendBought(query, item, button));
}

function showBought(item, button, bought) {
    item.bought = bought;
    button.setAttribute('aria-pressed', String(bought));
}

async function sendBought(query, item, button) {
    const { name, bought } = item;
    try {
        const shoppingList = await setBought(query.token, query.weekStart, name, bought);
        if (query === shoppingListQuery) {
            renderShoppingList(shoppingList);
        }
    } catch (problem) {
        showBought(item, button, !bought);
        shoppingListError.textContent = problem.message;
        shoppingListError.hidden = false;
    }
}

function showShoppingListMessage(text) {
    shoppingListMessage.textContent = text;
    showOnlyInShoppingList(shoppingListMessage);
}

function showShoppingListError(message) {
    shoppingListError.textContent = message;
    showOnlyInShoppingList(shoppingListError);
}

function showOnlyInShoppingList(view) {
    shoppingListError.hidden = view !== shoppingListError;
    shoppingListMessage.hidden = view !== shoppingListMessage;
    shoppingListLayout.hidden = view !== shoppingListLayout;
}
