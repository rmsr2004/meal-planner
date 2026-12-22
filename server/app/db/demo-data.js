const fs = require('node:fs/promises');
const path = require('node:path');
const config = require('../../config.js');
const database = require('./database.js');
const { hashPassword } = require('../features/auth/passwords.js');
const recipesService = require('../features/recipes/recipes-service.js');

const PHOTOS_FOLDER = path.join(__dirname, 'demo-photos');

const DEMO_USER = { username: 'ana', password: 'demo1234', displayName: 'Ana' };

const RECIPES = [
    {
        title: 'Bacalhau à Brás', tags: ['Fish'], timeMin: 45, serves: 4, photo: 'bacalhau-a-bras.jpg',
        ingredients: [
            ingredient('Shredded salt cod', 400, 'g'), ingredient('Potato sticks', 200, 'g'), ingredient('Eggs', 6),
            ingredient('Onions', 2), ingredient('Garlic', 2, 'cloves'), ingredient('Olive oil', 4, 'tbsp'),
            ingredient('Black olives', 50, 'g'),
        ],
        steps: [
            'Sauté the onions and garlic in olive oil until golden.',
            'Add the shredded salt cod and stir for 5 minutes.',
            'Add the potato sticks and beaten eggs, stirring until creamy.',
            'Serve with olives and chopped parsley.',
        ],
    },
    {
        title: 'Caldo verde', tags: ['Soups'], timeMin: 30, serves: 4, photo: 'caldo-verde.jpg',
        ingredients: [
            ingredient('Potatoes', 600, 'g'), ingredient('Spring greens', 150, 'g'), ingredient('Chouriço', 75, 'g'),
            ingredient('Onions', 1), ingredient('Garlic', 2, 'cloves'), ingredient('Olive oil', 3, 'tbsp'),
        ],
        steps: [
            'Boil the potatoes, onion and garlic until soft, then blend.',
            'Add the finely shredded greens and simmer for 5 minutes.',
            'Serve with a slice of chouriço and a drizzle of olive oil.',
        ],
    },
    {
        title: 'Arroz de pato', tags: [], timeMin: 90, serves: 6, photo: 'arroz-de-pato.jpg',
        ingredients: [ingredient('Duck', 1), ingredient('Rice', 500, 'g'), ingredient('Chouriço', 100, 'g'), ingredient('Onions', 1)],
        steps: [
            'Cook the duck in water with the onion, then shred the meat.',
            'Cook the rice in the duck stock.',
            'Layer rice and duck, top with chouriço and bake until crisp.',
        ],
    },
    {
        title: 'Bifanas', tags: [], timeMin: 40, serves: 4, photo: 'bifanas.jpg',
        ingredients: [
            ingredient('Pork steaks', 600, 'g'), ingredient('Garlic', 4, 'cloves'),
            ingredient('White wine', 200, 'ml'), ingredient('Bread rolls', 4),
        ],
        steps: [
            'Marinate the pork in garlic and white wine for 20 minutes.',
            'Fry the steaks, then simmer them in the marinade.',
            'Serve inside the bread rolls.',
        ],
    },
    {
        title: 'Salada de grão', tags: ['Vegetarian', 'Quick'], timeMin: 15, serves: 2, photo: 'salada-de-grao.jpg',
        ingredients: [ingredient('Chickpeas', 1, 'tin'), ingredient('Onions', 1), ingredient('Eggs', 2), ingredient('Olive oil', 2, 'tbsp')],
        steps: [
            'Boil the eggs for 10 minutes and chop them.',
            'Mix the drained chickpeas with chopped onion and eggs.',
            'Season with olive oil, salt and parsley.',
        ],
    },
    {
        title: 'Francesinha', tags: [], timeMin: 60, serves: 2, photo: 'francesinha.jpg',
        ingredients: [
            ingredient('Bread slices', 4), ingredient('Ham', 100, 'g'), ingredient('Sausages', 2),
            ingredient('Beef steak', 200, 'g'), ingredient('Cheese slices', 8), ingredient('Eggs', 2), ingredient('Beer', 330, 'ml'),
        ],
        steps: [
            'Make a sauce with beer, tomato and spices.',
            'Layer bread, ham, sausage and steak, then cover with cheese.',
            'Grill until the cheese melts, top with a fried egg and the sauce.',
        ],
    },
    {
        title: 'Sopa de legumes', tags: ['Vegetarian', 'Soups'], timeMin: 25, serves: 4, photo: 'sopa-de-legumes.jpg',
        ingredients: [ingredient('Carrots', 300, 'g'), ingredient('Potatoes', 300, 'g'), ingredient('Onions', 1), ingredient('Olive oil', 2, 'tbsp')],
        steps: ['Chop the vegetables and boil them for 20 minutes.', 'Blend and season with olive oil and salt.'],
    },
    {
        title: 'Pudim flan', tags: ['Desserts'], timeMin: 70, serves: 6, photo: 'pudim-flan.jpg',
        ingredients: [ingredient('Eggs', 6), ingredient('Milk', 500, 'ml'), ingredient('Sugar', 200, 'g')],
        steps: [
            'Caramelise half of the sugar in the mould.',
            'Whisk eggs, milk and the remaining sugar and pour into the mould.',
            'Bake in a water bath for 50 minutes, then chill before serving.',
        ],
    },
    {
        title: 'Panquecas', tags: ['Quick'], timeMin: 20, serves: 4, photo: 'panquecas.jpg',
        ingredients: [ingredient('Flour', 200, 'g'), ingredient('Milk', 300, 'ml'), ingredient('Eggs', 2), ingredient('Butter', 25, 'g')],
        steps: ['Whisk flour, milk and eggs into a smooth batter.', 'Cook ladlefuls in a buttered pan, 1 minute per side.'],
    },
];

const PLAN = [
    ['sat', 'breakfast', 'Panquecas'], ['sun', 'breakfast', 'Panquecas'],
    ['mon', 'lunch', 'Salada de grão'], ['tue', 'lunch', 'Caldo verde'], ['wed', 'lunch', 'Salada de grão'],
    ['thu', 'lunch', 'Bifanas'], ['fri', 'lunch', 'Sopa de legumes'], ['sat', 'lunch', 'Francesinha'],
    ['sun', 'lunch', 'Arroz de pato'],
    ['mon', 'dinner', 'Caldo verde'], ['tue', 'dinner', 'Bacalhau à Brás'], ['wed', 'dinner', 'Sopa de legumes'],
    ['thu', 'dinner', 'Bacalhau à Brás'], ['sat', 'dinner', 'Pudim flan'],
];

function ingredient(name, quantity, unit = '') {
    return { name, quantity, unit };
}

async function main() {
    const db = await database.connect();
    const now = new Date();

    await createIndexes(db);

    const user = await insertIfMissing(db.collection('users'), { username: DEMO_USER.username }, {
        displayName: DEMO_USER.displayName,
        passwordHash: await hashPassword(DEMO_USER.password),
        createdAt: now,
    });

    const recipeIds = {};
    for (const { photo, ...recipe } of RECIPES) {
        const saved = await insertIfMissing(db.collection('recipes'), { authorId: user._id, title: recipe.title }, {
            ...recipe,
            photoUrl: null,
            createdAt: now,
        });
        recipeIds[recipe.title] = saved._id;
        if (!saved.photoUrl) {
            await addPhoto(saved, photo);
        }
    }

    const weekStart = currentWeekStart();
    await insertIfMissing(db.collection('plans'), { userId: user._id, weekStart }, {
        slots: PLAN.map(([day, meal, title]) => ({ day, meal, recipeId: recipeIds[title] })),
    });

    console.log(`Demo data ready: user "${DEMO_USER.username}", ${RECIPES.length} recipes, plan for week ${weekStart}`);
}

async function createIndexes(db) {
    await db.collection('users').createIndex({ username: 1 }, { unique: true });
    await db.collection('users').createIndex({ githubId: 1 }, { unique: true, sparse: true });
    await db.collection('sessions').createIndex({ tokenHash: 1 }, { unique: true });
    await db.collection('sessions').createIndex({ createdAt: 1 }, { expireAfterSeconds: config.sessionLifetimeSeconds });
    await db.collection('githubLogins').createIndex({ state: 1 }, { unique: true });
    await db.collection('githubLogins').createIndex({ appCodeHash: 1 }, { unique: true, sparse: true });
    await db.collection('githubLogins').createIndex({ createdAt: 1 }, { expireAfterSeconds: config.github.loginLifetimeSeconds });
    await db.collection('recipes').createIndex({ authorId: 1 });
    await db.collection('recipes').createIndex({ tags: 1 });
    await db.collection('recipes').createIndex({ title: 'text', 'ingredients.name': 'text' });
    await db.collection('photos').createIndex({ recipeId: 1 });
    await db.collection('plans').createIndex({ userId: 1, weekStart: 1 }, { unique: true });
    await db.collection('favourites').createIndex({ userId: 1, recipeId: 1 }, { unique: true });
    await db.collection('shoppingLists').createIndex({ userId: 1, weekStart: 1 }, { unique: true });
}

async function insertIfMissing(collection, filter, document) {
    await collection.updateOne(filter, { $setOnInsert: { ...filter, ...document } }, { upsert: true });
    return collection.findOne(filter);
}

async function addPhoto(recipe, fileName) {
    const file = path.join(PHOTOS_FOLDER, fileName);
    const data = await fs.readFile(file);
    const recipeId = recipe._id.toString();
    const result = await recipesService.setRecipePhoto(recipe.authorId, recipeId, data);
    if (!result.success) {
        throw new Error(`${fileName}: ${result.error.message}`);
    }
}

function currentWeekStart() {
    const today = new Date();
    const monday = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
    monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
    return monday.toISOString().slice(0, 10);
}

main()
    .catch((error) => {
        console.error(`Could not initialize the database: ${error.message}`);
        process.exitCode = 1;
    })
    .finally(() => database.close());
