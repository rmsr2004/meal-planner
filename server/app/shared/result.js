function success(value) {
    return { success: true, value };
}

function failure(error) {
    return { success: false, error };
}

module.exports = { success, failure };
