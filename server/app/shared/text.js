function removeAccents(text) {
    return text.normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

module.exports = { removeAccents };
