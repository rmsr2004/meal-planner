const { removeAccents } = require('../../shared/text.js');

const FALLBACK_CATEGORY = 'Other';

const INGREDIENTS_BY_CATEGORY = {
    'Fruit and veg': [
        'apple', 'apricot', 'asparagus', 'aubergine', 'avocado', 'banana', 'basil', 'beetroot', 'bell pepper', 'berries',
        'blueberries', 'broccoli', 'cabbage', 'carrot', 'cauliflower', 'celery', 'cherries', 'chilli', 'coriander', 'courgette',
        'cucumber', 'eggplant', 'fig', 'garlic', 'ginger', 'grape', 'green bean', 'green pepper', 'greens', 'kale', 'leek', 'lemon',
        'lettuce', 'lime', 'mango', 'melon', 'mint', 'mushroom', 'onion', 'orange', 'parsley', 'pea', 'peach', 'pear',
        'peppers', 'pineapple', 'plum', 'potato', 'pumpkin', 'raspberries', 'red pepper', 'shallot', 'spinach', 'squash',
        'strawberries', 'sweetcorn', 'tomato', 'turnip', 'watercress', 'yellow pepper', 'zucchini',
        'abacate', 'abacaxi', 'abóbora', 'agrião', 'agriões', 'aipo', 'alface', 'alho', 'ameixa', 'ananás',
        'batata', 'beringela', 'beterraba', 'brócolos', 'cebola', 'cebolinho', 'cenoura', 'cereja', 'coentros', 'cogumelo',
        'couve', 'ervilha', 'espargos', 'espinafre', 'fava', 'feijão verde', 'figo', 'framboesa', 'gengibre',
        'grelos', 'hortelã', 'kiwi', 'laranja', 'lima', 'limão', 'limões', 'maçã', 'manga', 'manjericão', 'melancia', 'melão',
        'milho', 'mirtilo', 'morango', 'nabiça', 'nabo', 'pepino', 'pera', 'pêssego', 'pimento', 'pimentos', 'rabanete',
        'repolho', 'rúcula', 'salsa', 'tomate', 'uva',
    ],
    'Fish and meat': [
        'anchovies', 'bacon', 'beef', 'chicken', 'chorizo', 'chouriço', 'clam', 'cod', 'duck', 'fish', 'ham', 'hake', 'lamb',
        'mackerel', 'meat', 'mince', 'mussel', 'octopus', 'pork', 'prawn', 'rabbit', 'salmon', 'salt cod', 'sardine', 'sausage',
        'sea bass', 'shrimp', 'squid', 'steak', 'trout', 'tuna', 'turkey', 'veal',
        'alheira', 'amêijoa', 'atum', 'bacalhau', 'bife', 'borrego', 'camarão', 'camarões', 'carne', 'cavala', 'choco',
        'coelho', 'costeleta', 'dourada', 'entrecosto', 'fiambre', 'frango', 'galinha', 'gambas', 'linguiça', 'lombo', 'lula',
        'mexilhão', 'mexilhões', 'morcela', 'pato', 'peixe', 'peru', 'pescada', 'polvo', 'porco', 'presunto', 'robalo',
        'salmão', 'salsicha', 'sardinha', 'toucinho', 'truta', 'vaca', 'vitela',
    ],
    'Store cupboard': [
        'baking powder', 'bay leaf', 'bay leaves', 'bean', 'beef stock', 'beer', 'biscuit', 'black pepper', 'bread', 'breadcrumbs',
        'chicken stock', 'chickpea', 'chocolate', 'cinnamon', 'cocoa', 'coconut milk', 'coffee', 'couscous', 'cumin', 'fish sauce',
        'fish stock', 'flour', 'garlic powder', 'honey', 'jam', 'ketchup', 'lentil', 'mayonnaise', 'mustard', 'noodle', 'nutmeg',
        'oats', 'oil', 'olive', 'olive oil', 'oregano', 'paprika', 'pasta', 'peanut butter', 'pepper', 'potato sticks', 'quinoa',
        'rice', 'salt', 'salt and pepper', 'soy sauce', 'spaghetti', 'stock', 'sugar', 'tinned tomato', 'tomato paste',
        'tomato sauce', 'vanilla', 'vinegar', 'wine', 'yeast',
        'açúcar', 'alho em pó', 'amêndoa', 'arroz', 'aveia', 'azeite', 'azeitona', 'batata palha', 'baunilha', 'bolacha',
        'cacau', 'café', 'caldo', 'caldo de carne', 'caldo de galinha', 'caldo de legumes', 'caldo de peixe', 'canela',
        'cerveja', 'cominhos', 'compota', 'esparguete', 'farinha', 'farinha de milho', 'feijão', 'feijões',
        'fermento', 'grão', 'grão de bico', 'leite condensado', 'leite de coco', 'lentilha', 'louro', 'maionese',
        'manteiga de amendoim', 'massa', 'massa de pimentão', 'mel', 'molho de soja', 'molho de tomate', 'mostarda', 'noz',
        'noz moscada', 'óleo', 'orégãos', 'pão', 'pão ralado', 'pães', 'pimenta', 'polpa de tomate', 'sal', 'tomate pelado',
        'vinagre', 'vinho',
    ],
    'Eggs and dairy': [
        'butter', 'cheese', 'cream', 'crème fraîche', 'egg', 'feta', 'milk', 'mozzarella', 'parmesan', 'yoghurt', 'yogurt',
        'iogurte', 'leite', 'manteiga', 'nata', 'ovo', 'parmesão', 'queijo', 'requeijão',
    ],
};

const CATEGORIES = [...Object.keys(INGREDIENTS_BY_CATEGORY), FALLBACK_CATEGORY];

const KNOWN_INGREDIENTS = Object.entries(INGREDIENTS_BY_CATEGORY)
    .flatMap(([category, names]) => names.map((name) => ({ name: removeAccents(name), category })))
    .sort((a, b) => b.name.length - a.name.length);

function findCategory(ingredientName) {
    const plainName = removeAccents(ingredientName);
    const words = plainName.toLowerCase().split(/[^\p{L}]+/u).join(' ');
    const mostSpecific = KNOWN_INGREDIENTS.find(({ name }) => mentions(words, name));
    return mostSpecific?.category ?? FALLBACK_CATEGORY;
}

function mentions(words, name) {
    return [name, `${name}s`, `${name}es`].some((form) => ` ${words} `.includes(` ${form} `));
}

module.exports = { CATEGORIES, findCategory };
