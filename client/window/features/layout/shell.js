const shell = document.querySelector('#shell');
const userBadge = shell.querySelector('.user-badge');
const userMenu = shell.querySelector('.user-menu-popup');

function setupShell({ onLogout }) {
    userBadge.addEventListener('click', (event) => {
        event.stopPropagation();
        setMenuOpen(userMenu.hidden);
    });
    document.addEventListener('click', () => setMenuOpen(false));
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            setMenuOpen(false);
        }
    });

    shell.querySelector('#log-out').addEventListener('click', () => {
        setMenuOpen(false);
        onLogout();
    });
}

function setMenuOpen(open) {
    userMenu.hidden = !open;
    userBadge.setAttribute('aria-expanded', String(open));
}

function showUserBadge(user) {
    shell.querySelector('.avatar').textContent = user.displayName.charAt(0).toUpperCase();
    shell.querySelector('.user-name').textContent = user.displayName;
}
