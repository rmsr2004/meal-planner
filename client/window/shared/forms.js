function showFormError(form, text) {
    const error = form.querySelector('.form-error');
    error.textContent = text;
    error.hidden = false;
}

function hideFormError(form) {
    form.querySelector('.form-error').hidden = true;
}
