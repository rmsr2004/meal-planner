const deleteDialog = document.querySelector('#delete-recipe');
const deleteTitle = deleteDialog.querySelector('.delete-title');
const deleteWarning = deleteDialog.querySelector('.delete-warning');
const cancelDelete = deleteDialog.querySelector('#cancel-delete');
const confirmDelete = deleteDialog.querySelector('#confirm-delete');

let recipeToDelete = null;

function setupDeleteDialog({ onDeleted }) {
    cancelDelete.addEventListener('click', () => deleteDialog.close());
    confirmDelete.addEventListener('click', () => sendDelete(onDeleted));
    deleteDialog.addEventListener('cancel', (event) => {
        if (confirmDelete.disabled) {
            event.preventDefault();
        }
    });
}

function openDeleteDialog(token, recipe) {
    recipeToDelete = { token, id: recipe.id };
    deleteTitle.textContent = `Delete ${recipe.title}?`;
    deleteWarning.textContent = formatDeleteWarning(recipe.planCount);
    hideFormError(deleteDialog);
    deleteDialog.showModal();
}

async function sendDelete(onDeleted) {
    const { token, id } = recipeToDelete;
    hideFormError(deleteDialog);
    setDeleting(true);
    try {
        await deleteRecipe(token, id);
        deleteDialog.close();
        onDeleted();
    } catch (problem) {
        showFormError(deleteDialog, problem.message);
    } finally {
        setDeleting(false);
    }
}

function setDeleting(deleting) {
    cancelDelete.disabled = deleting;
    confirmDelete.disabled = deleting;
}

function formatDeleteWarning(planCount) {
    if (planCount === 0) {
        return 'You cannot undo this.';
    }
    const usage = planCount === 1 ? '1 weekly plan and will be removed from it' : `${planCount} weekly plans and will be removed from them`;
    return `This recipe is used in ${usage}. You cannot undo this.`;
}
