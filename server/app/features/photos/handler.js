const errors = require('../../shared/errors.js');
const { sendError, sendPhoto } = require('../../http/response.js');
const photosRepository = require('./photos-repository.js');

async function handleGetPhoto(message, response, { id }) {
    const photo = await photosRepository.findById(id);
    if (!photo) {
        sendError(response, errors.PHOTO_NOT_FOUND);
        return;
    }
    sendPhoto(response, photo);
}

module.exports = { handleGetPhoto };
