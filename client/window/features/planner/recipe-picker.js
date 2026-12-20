const recipePicker = document.querySelector('#recipe-picker');
const pickerTitle = recipePicker.querySelector('.picker-title');
const pickerSearch = recipePicker.querySelector('.picker-search');
const pickerMessage = recipePicker.querySelector('.picker-message');
const pickerList = recipePicker.querySelector('.picker-list');

let pickerRecipes = null;
let resolvePick = null;

function setupRecipePicker() {
    pickerSearch.addEventListener('input', renderPickerList);
    recipePicker.querySelector('#close-picker').addEventListener('click', () => recipePicker.close());
    recipePicker.addEventListener('close', () => finishPick(null));
}

function pickRecipe(token, title) {
    pickerTitle.textContent = title;
    pickerSearch.value = '';
    pickerRecipes = null;
    pickerList.replaceChildren();
    showPickerMessage('Loading your recipes…');
    recipePicker.showModal();
    loadPickerRecipes(token);
    return new Promise((resolve) => {
        resolvePick = resolve;
    });
}

function finishPick(recipe) {
    if (!resolvePick) {
        return;
    }
    const resolve = resolvePick;
    resolvePick = null;
    resolve(recipe);
}

function showPickerMessage(text) {
    pickerMessage.textContent = text;
    pickerMessage.hidden = false;
}

async function loadPickerRecipes(token) {
    try {
        const [own, favourites] = await Promise.all([getOwnRecipes(token), getFavouriteRecipes(token)]);
        pickerRecipes = mergeRecipes(own.recipes, favourites.recipes);
        renderPickerList();
    } catch (problem) {
        showPickerMessage(problem.message);
    }
}

function mergeRecipes(ownRecipes, favouriteRecipes) {
    const ownIds = new Set(ownRecipes.map((recipe) => recipe.id));
    const otherFavourites = favouriteRecipes.filter((recipe) => !ownIds.has(recipe.id));
    return [...ownRecipes, ...otherFavourites].sort((a, b) => a.title.localeCompare(b.title, 'en'));
}

function renderPickerList() {
    if (!pickerRecipes) {
        return;
    }

    const search = simplify(pickerSearch.value.trim());
    const matches = pickerRecipes.filter((recipe) => simplify(recipe.title).includes(search));
    pickerList.replaceChildren(...matches.map(createPickerItem));

    if (pickerRecipes.length === 0) {
        showPickerMessage('You have no recipes or favourites yet.');
    } else if (matches.length === 0) {
        showPickerMessage('No recipes match your search.');
    } else {
        pickerMessage.hidden = true;
    }
}

function simplify(text) {
    return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

function createPickerItem(recipe) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'picker-item';
    button.append(createText('picker-item-title', recipe.title), createText('picker-item-time', `${recipe.timeMin} min`));
    button.addEventListener('click', () => {
        finishPick(recipe);
        recipePicker.close();
    });

    const item = document.createElement('li');
    item.append(button);
    return item;
}
