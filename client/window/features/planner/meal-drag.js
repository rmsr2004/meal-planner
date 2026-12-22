let draggedMeal = null;
let dropSlot = null;

function setupMealDrag(grid, { onDropped }) {
    grid.addEventListener('dragstart', (event) => {
        draggedMeal = event.target.closest('.slot');
        draggedMeal.classList.add('dragged');
        event.dataTransfer.effectAllowed = 'move';
    });
    grid.addEventListener('dragover', (event) => {
        highlightDropSlot(findDropSlot(event.target));
        if (dropSlot) {
            event.preventDefault();
        }
    });
    grid.addEventListener('dragleave', (event) => {
        if (!grid.contains(event.relatedTarget)) {
            highlightDropSlot(null);
        }
    });
    grid.addEventListener('drop', (event) => {
        const slot = findDropSlot(event.target);
        if (slot) {
            onDropped(draggedMeal.dataset, slot.dataset);
        }
    });
    grid.addEventListener('dragend', () => {
        draggedMeal.classList.remove('dragged');
        draggedMeal = null;
        highlightDropSlot(null);
    });
}

function findDropSlot(element) {
    const slot = draggedMeal?.isConnected && element.closest('.slot');
    return slot && slot !== draggedMeal ? slot : null;
}

function highlightDropSlot(slot) {
    dropSlot?.classList.remove('drop-target');
    dropSlot = slot;
    dropSlot?.classList.add('drop-target');
}
