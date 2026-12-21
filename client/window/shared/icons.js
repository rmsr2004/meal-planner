const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

function createServings(serves) {
    const servings = document.createElement('span');
    servings.className = 'servings';
    servings.title = `Serves ${serves}`;
    servings.append(createIcon('people'), createText('visually-hidden', 'Serves '), String(serves));
    return servings;
}

function createIcon(name) {
    const drawing = document.createElementNS(SVG_NAMESPACE, 'use');
    drawing.setAttribute('href', `#icon-${name}`);

    const icon = document.createElementNS(SVG_NAMESPACE, 'svg');
    icon.setAttribute('class', 'icon');
    icon.setAttribute('aria-hidden', 'true');
    icon.append(drawing);
    return icon;
}
