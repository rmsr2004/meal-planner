const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const BYTES_PER_MB = 1024 * 1024;

const photoField = document.querySelector('#recipe-photo-field');
const photoInput = photoField.querySelector('input');
const photoPreview = photoField.querySelector('img');

let chosenPhoto = null;

function setupPhotoField({ onChosen, onRefused }) {
    photoInput.addEventListener('change', () => {
        choosePhoto(photoInput.files[0], { onChosen, onRefused });
        photoInput.value = '';
    });

    photoField.addEventListener('dragover', () => photoField.classList.add('dragging'));
    photoField.addEventListener('dragleave', () => photoField.classList.remove('dragging'));
    photoField.addEventListener('drop', (event) => {
        photoField.classList.remove('dragging');
        choosePhoto(event.dataTransfer.files[0], { onChosen, onRefused });
    });
    photoPreview.addEventListener('error', () => showPhotoPreview(null));

    for (const eventName of ['dragover', 'drop']) {
        document.addEventListener(eventName, (event) => event.preventDefault());
    }
}

function resetPhotoField(savedPhotoUrl) {
    chosenPhoto = null;
    showPhotoPreview(savedPhotoUrl);
}

function choosePhoto(file, { onChosen, onRefused }) {
    if (!file) {
        return;
    }
    if (!PHOTO_TYPES.includes(file.type)) {
        onRefused('Photo must be a JPEG, PNG or WebP image.');
        return;
    }
    if (file.size > config.maxPhotoBytes) {
        onRefused(`Photo must be at most ${config.maxPhotoBytes / BYTES_PER_MB} MB.`);
        return;
    }

    chosenPhoto = file;
    const previewUrl = URL.createObjectURL(file);
    showPhotoPreview(previewUrl);
    onChosen();
}

function showPhotoPreview(url) {
    if (photoPreview.src.startsWith('blob:')) {
        URL.revokeObjectURL(photoPreview.src);
    }
    if (url) {
        photoPreview.src = url;
    } else {
        photoPreview.removeAttribute('src');
    }
    photoPreview.hidden = !url;
}
