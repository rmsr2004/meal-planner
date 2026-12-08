import bcrypt from 'bcryptjs';
import { connectDb, closeDb } from './db.js';
import { weekStartOf } from './utils/week.js';

const DEMO_USER = { username: 'ana', password: 'demo1234', displayName: 'Ana' };

const ing = (name, quantity, unit = '') => ({ name, quantity, unit });

const RECIPES = [
    {
        title: 'Bacalhau à Brás', tags: ['Fish'], timeMin: 45, serves: 4,
        ingredients: [
            ing('Shredded salt cod', 400, 'g'), ing('Potato sticks', 200, 'g'), ing('Eggs', 6),
            ing('Onions', 2), ing('Garlic', 2, 'cloves'), ing('Olive oil', 4, 'tbsp'), ing('Black olives', 50, 'g'),
        ],
        steps: [
            'Sauté the onions and garlic in olive oil until golden.',
            'Add the shredded salt cod and stir for 5 minutes.',
            'Add the potato sticks and beaten eggs, stirring until creamy.',
            'Serve with olives and chopped parsley.',
        ],
    },
    {
        title: 'Caldo verde', tags: ['Soups'], timeMin: 30, serves: 4,
        ingredients: [
            ing('Potatoes', 600, 'g'), ing('Spring greens', 150, 'g'), ing('Chouriço', 75, 'g'),
            ing('Onions', 1), ing('Garlic', 2, 'cloves'), ing('Olive oil', 3, 'tbsp'),
        ],
        steps: [
            'Boil the potatoes, onion and garlic until soft, then blend.',
            'Add the finely shredded greens and simmer for 5 minutes.',
            'Serve with a slice of chouriço and a drizzle of olive oil.',
        ],
    },
    {
        title: 'Arroz de pato', tags: [], timeMin: 90, serves: 6,
        ingredients: [ing('Duck', 1), ing('Rice', 500, 'g'), ing('Chouriço', 100, 'g'), ing('Onions', 1)],
        steps: [
            'Cook the duck in water with the onion, then shred the meat.',
            'Cook the rice in the duck stock.',
            'Layer rice and duck, top with chouriço and bake until crisp.',
        ],
    },
    {
        title: 'Bifanas', tags: [], timeMin: 40, serves: 4,
        ingredients: [ing('Pork steaks', 600, 'g'), ing('Garlic', 4, 'cloves'), ing('White wine', 200, 'ml'), ing('Bread rolls', 4)],
        steps: [
            'Marinate the pork in garlic and white wine for 20 minutes.',
            'Fry the steaks, then simmer them in the marinade.',
            'Serve inside the bread rolls.',
        ],
    },
    {
        title: 'Salada de grão', tags: ['Vegetarian', 'Quick'], timeMin: 15, serves: 2,
        ingredients: [ing('Chickpeas', 1, 'tin'), ing('Onions', 1), ing('Eggs', 2), ing('Olive oil', 2, 'tbsp')],
        steps: [
            'Boil the eggs for 10 minutes and chop them.',
            'Mix the drained chickpeas with chopped onion and eggs.',
            'Season with olive oil, salt and parsley.',
        ],
    },
    {
        title: 'Francesinha', tags: [], timeMin: 60, serves: 2,
        ingredients: [
            ing('Bread slices', 4), ing('Ham', 100, 'g'), ing('Sausages', 2), ing('Beef steak', 200, 'g'),
            ing('Cheese slices', 8), ing('Eggs', 2), ing('Beer', 330, 'ml'),
        ],
        steps: [
            'Make a sauce with beer, tomato and spices.',
            'Layer bread, ham, sausage and steak, then cover with cheese.',
            'Grill until the cheese melts, top with a fried egg and the sauce.',
        ],
    },
    {
        title: 'Sopa de legumes', tags: ['Vegetarian', 'Soups'], timeMin: 25, serves: 4,
        ingredients: [ing('Carrots', 300, 'g'), ing('Potatoes', 300, 'g'), ing('Onions', 1), ing('Olive oil', 2, 'tbsp')],
        steps: ['Chop the vegetables and boil them for 20 minutes.', 'Blend and season with olive oil and salt.'],
    },
    {
        title: 'Pudim flan', tags: ['Desserts'], timeMin: 70, serves: 6,
        ingredients: [ing('Eggs', 6), ing('Milk', 500, 'ml'), ing('Sugar', 200, 'g')],
        steps: [
            'Caramelise half of the sugar in the mould.',
            'Whisk eggs, milk and the remaining sugar and pour into the mould.',
            'Bake in a water bath for 50 minutes, then chill before serving.',
        ],
    },
    {
        title: 'Panquecas', tags: ['Quick'], timeMin: 20, serves: 4,
        ingredients: [ing('Flour', 200, 'g'), ing('Milk', 300, 'ml'), ing('Eggs', 2), ing('Butter', 25, 'g')],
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

async function seed() {
    const db = await connectDb();
    const now = new Date();

    await db.collection('users').updateOne(
        { username: DEMO_USER.username },
        {
            $setOnInsert: {
                username: DEMO_USER.username,
                displayName: DEMO_USER.displayName,
                passwordHash: await bcrypt.hash(DEMO_USER.password, 10),
                createdAt: now,
            },
        },
        { upsert: true },
    );
    const user = await db.collection('users').findOne({ username: DEMO_USER.username });

    const recipeIds = {};
    for (const recipe of RECIPES) {
        const filter = { authorId: user._id, title: recipe.title };
        await db.collection('recipes').updateOne(
            filter,
            { $setOnInsert: { ...filter, ...recipe, photoUrl: null, createdAt: now } },
            { upsert: true },
        );
        recipeIds[recipe.title] = (await db.collection('recipes').findOne(filter))._id;
    }

    const weekStart = weekStartOf(now);
    await db.collection('plans').updateOne(
        { userId: user._id, weekStart },
        {
            $setOnInsert: {
                userId: user._id,
                weekStart,
                slots: PLAN.map(([day, meal, title]) => ({ day, meal, recipeId: recipeIds[title] })),
            },
        },
        { upsert: true },
    );

    console.log(`Demo data ready: user "${DEMO_USER.username}", ${RECIPES.length} recipes, plan for week ${weekStart}`);
}

try {
    await seed();
} catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
} finally {
    await closeDb();
}
