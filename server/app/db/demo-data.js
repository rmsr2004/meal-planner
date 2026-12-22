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
    {
        title: 'Polvo à lagareiro', tags: ['Fish'], timeMin: 80, serves: 4, photo: 'polvo-a-lagareiro.jpg',
        ingredients: [
            ingredient('Octopus', 1500, 'g'), ingredient('Potatoes', 800, 'g'), ingredient('Onions', 1),
            ingredient('Garlic', 6, 'cloves'), ingredient('Olive oil', 10, 'tbsp'), ingredient('Bay leaves', 2),
        ],
        steps: [
            'Simmer the octopus with the onion and bay leaves for 45 minutes, until tender.',
            'Boil the potatoes in their skins, then crush them lightly.',
            'Roast the octopus and potatoes with the garlic and olive oil at 200 °C for 20 minutes.',
        ],
    },
    {
        title: 'Amêijoas à Bulhão Pato', tags: ['Fish', 'Quick'], timeMin: 20, serves: 2, photo: 'ameijoas-a-bulhao-pato.jpg',
        ingredients: [
            ingredient('Clams', 1000, 'g'), ingredient('Garlic', 4, 'cloves'), ingredient('Olive oil', 4, 'tbsp'),
            ingredient('White wine', 100, 'ml'), ingredient('Coriander', 1, 'bunch'), ingredient('Lemons', 1),
        ],
        steps: [
            'Rinse the purged clams and discard any that stay open when tapped.',
            'Fry the sliced garlic in olive oil, without letting it brown.',
            'Add the clams and wine, cover and cook for 5 minutes, then discard any that stay closed.',
            'Stir in the chopped coriander and lemon juice and serve at once.',
        ],
    },
    {
        title: 'Salada de atum com feijão-frade', tags: ['Fish', 'Quick'], timeMin: 15, serves: 2, photo: 'salada-de-atum.jpg',
        ingredients: [
            ingredient('Black-eyed beans', 1, 'tin'), ingredient('Tuna', 2, 'tins'), ingredient('Eggs', 2),
            ingredient('Onions', 1), ingredient('Olive oil', 3, 'tbsp'), ingredient('Vinegar', 1, 'tbsp'),
        ],
        steps: [
            'Boil the eggs for 10 minutes, then peel and quarter them.',
            'Mix the drained beans and tuna with the finely chopped onion.',
            'Season with olive oil, vinegar and salt, and top with the eggs.',
        ],
    },
    {
        title: 'Canja de galinha', tags: ['Soups'], timeMin: 60, serves: 4, photo: 'canja-de-galinha.jpg',
        ingredients: [
            ingredient('Chicken legs', 600, 'g'), ingredient('Rice', 100, 'g'), ingredient('Carrots', 200, 'g'),
            ingredient('Onions', 1), ingredient('Lemons', 1), ingredient('Mint', 1, 'bunch'),
        ],
        steps: [
            'Simmer the chicken with the onion and carrots in 2 litres of salted water for 40 minutes.',
            'Take out the chicken, shred the meat and discard the skin and bones.',
            'Cook the rice in the broth for 12 minutes, then return the meat to the pan.',
            'Serve with lemon juice and mint leaves.',
        ],
    },
    {
        title: 'Creme de abóbora', tags: ['Vegetarian', 'Soups'], timeMin: 35, serves: 4, photo: 'creme-de-abobora.jpg',
        ingredients: [
            ingredient('Pumpkin', 800, 'g'), ingredient('Potatoes', 200, 'g'), ingredient('Onions', 1),
            ingredient('Garlic', 2, 'cloves'), ingredient('Ginger', 10, 'g'), ingredient('Olive oil', 3, 'tbsp'),
        ],
        steps: [
            'Soften the onion, garlic and ginger in olive oil.',
            'Add the diced pumpkin and potatoes, cover with water and simmer for 20 minutes.',
            'Blend until smooth and season with salt.',
        ],
    },
    {
        title: 'Carne de porco à alentejana', tags: [], timeMin: 75, serves: 4, photo: 'carne-de-porco-a-alentejana.jpg',
        ingredients: [
            ingredient('Pork loin', 800, 'g'), ingredient('Clams', 500, 'g'), ingredient('Potatoes', 800, 'g'),
            ingredient('Garlic', 4, 'cloves'), ingredient('White wine', 200, 'ml'), ingredient('Paprika', 1, 'tbsp'),
            ingredient('Olive oil', 6, 'tbsp'), ingredient('Coriander', 1, 'bunch'),
        ],
        steps: [
            'Dice the pork and marinate it in the garlic, wine and paprika for 30 minutes.',
            'Dice the potatoes and fry them in half of the olive oil until golden.',
            'Drain the pork, keeping the marinade, and brown it in the remaining olive oil.',
            'Add the marinade and the purged clams, cover and cook until the clams open.',
            'Fold in the potatoes and sprinkle with chopped coriander.',
        ],
    },
    {
        title: 'Omelete de cogumelos', tags: ['Vegetarian', 'Quick'], timeMin: 15, serves: 2, photo: 'omelete-de-cogumelos.jpg',
        ingredients: [
            ingredient('Eggs', 5), ingredient('Mushrooms', 200, 'g'), ingredient('Butter', 20, 'g'), ingredient('Parsley', 1, 'bunch'),
        ],
        steps: [
            'Fry the sliced mushrooms in butter until their liquid evaporates.',
            'Pour in the beaten eggs and cook on a low heat until almost set.',
            'Sprinkle with chopped parsley, fold in half and serve.',
        ],
    },
    {
        title: 'Arroz doce', tags: ['Desserts'], timeMin: 50, serves: 6, photo: 'arroz-doce.jpg',
        ingredients: [
            ingredient('Rice', 200, 'g'), ingredient('Milk', 1000, 'ml'), ingredient('Sugar', 150, 'g'),
            ingredient('Eggs', 2), ingredient('Lemons', 1), ingredient('Cinnamon', 2, 'tsp'),
        ],
        steps: [
            'Boil the rice in 400 ml of water with a strip of lemon peel until the water is absorbed.',
            'Add the hot milk little by little, stirring for 25 minutes, then stir in the sugar.',
            'Off the heat, mix in the egg yolks, then cook gently for 2 minutes without boiling.',
            'Pour into a dish and decorate with cinnamon.',
        ],
    },
    {
        title: 'Bolo de laranja', tags: ['Desserts'], timeMin: 55, serves: 8, photo: 'bolo-de-laranja.jpg',
        ingredients: [
            ingredient('Oranges', 2), ingredient('Eggs', 4), ingredient('Sugar', 250, 'g'),
            ingredient('Flour', 250, 'g'), ingredient('Sunflower oil', 100, 'ml'), ingredient('Baking powder', 2, 'tsp'),
        ],
        steps: [
            'Whisk the eggs and sugar until pale, then add the oil and the juice and zest of the oranges.',
            'Fold in the flour and baking powder.',
            'Bake in a greased tin at 180 °C for 40 minutes.',
        ],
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
