function createHttpError(status, errorMessage) {
    return { status, message: errorMessage };
}

module.exports = createHttpError;
