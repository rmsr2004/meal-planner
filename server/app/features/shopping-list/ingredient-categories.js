const FALLBACK_CATEGORY = 'Other';

const INGREDIENTS_BY_CATEGORY = {
    'Fruit and veg': [
        'apple', 'apricot', 'asparagus', 'aubergine', 'avocado', 'banana', 'basil', 'beetroot', 'bell pepper', 'berries',
        'blueberries', 'broccoli', 'cabbage', 'carrot', 'cauliflower', 'celery', 'cherries', 'chilli', 'coriander', 'courgette',
        'cucumber', 'eggplant', 'fig', 'garlic', 'ginger', 'grape', 'green bean', 'green pepper', 'greens', 'kale', 'leek', 'lemon',
        'lettuce', 'lime', 'mango', 'melon', 'mint', 'mushroom', 'onion', 'orange', 'parsley', 'pea', 'peach', 'pear',
        'peppers', 'pineapple', 'plum', 'potato', 'pumpkin', 'raspberries', 'red pepper', 'shallot', 'spinach', 'squash',
        'strawberries', 'sweetcorn', 'tomato', 'turnip', 'watercress', 'yellow pepper', 'zucchini',
    ],
    'Fish and meat': [
        'anchovies', 'bacon', 'beef', 'chicken', 'chorizo', 'chouriço', 'clam', 'cod', 'duck', 'fish', 'ham', 'hake', 'lamb',
        'mackerel', 'meat', 'mince', 'mussel', 'octopus', 'pork', 'prawn', 'rabbit', 'salmon', 'salt cod', 'sardine', 'sausage',
        'sea bass', 'shrimp', 'squid', 'steak', 'trout', 'tuna', 'turkey', 'veal',
    ],
    'Store cupboard': [
        'baking powder', 'bay leaf', 'bay leaves', 'bean', 'beef stock', 'beer', 'biscuit', 'black pepper', 'bread', 'breadcrumbs',
        'chicken stock', 'chickpea', 'chocolate', 'cinnamon', 'cocoa', 'coconut milk', 'coffee', 'couscous', 'cumin', 'fish sauce',
        'fish stock', 'flour', 'garlic powder', 'honey', 'jam', 'ketchup', 'lentil', 'mayonnaise', 'mustard', 'noodle', 'nutmeg',
        'oats', 'oil', 'olive', 'olive oil', 'oregano', 'paprika', 'pasta', 'peanut butter', 'pepper', 'potato sticks', 'quinoa',
        'rice', 'salt', 'salt and pepper', 'soy sauce', 'spaghetti', 'stock', 'sugar', 'tinned tomato', 'tomato paste',
        'tomato sauce', 'vanilla', 'vinegar', 'wine', 'yeast',
    ],
    'Eggs and dairy': ['butter', 'cheese', 'cream', 'crème fraîche', 'egg', 'feta', 'milk', 'mozzarella', 'parmesan', 'yoghurt', 'yogurt'],
};

const CATEGORIES = [...Object.keys(INGREDIENTS_BY_CATEGORY), FALLBACK_CATEGORY];

const KNOWN_INGREDIENTS = Object.entries(INGREDIENTS_BY_CATEGORY)
    .flatMap(([category, names]) => names.map((name) => ({ name, category })))
    .sort((a, b) => b.name.length - a.name.length);

function findCategory(ingredientName) {
    const words = ingredientName.toLowerCase().split(/[^\p{L}]+/u).join(' ');
    const mostSpecific = KNOWN_INGREDIENTS.find(({ name }) => mentions(words, name));
    return mostSpecific?.category ?? FALLBACK_CATEGORY;
}

function mentions(words, name) {
    return [name, `${name}s`, `${name}es`].some((form) => ` ${words} `.includes(` ${form} `));
}

module.exports = { CATEGORIES, findCategory };
