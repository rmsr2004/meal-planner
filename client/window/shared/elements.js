function createText(className, text) {
    const element = document.createElement('span');
    element.className = className;
    element.textContent = text;
    return element;
}

function createRecipePhoto(photoUrl) {
    const photo = document.createElement('span');
    photo.className = 'recipe-photo';
    if (photoUrl) {
        const image = document.createElement('img');
        image.loading = 'lazy';
        image.src = toReachablePhotoUrl(photoUrl);
        image.alt = '';
        image.addEventListener('error', () => image.remove());
        photo.append(image);
    }
    return photo;
}
