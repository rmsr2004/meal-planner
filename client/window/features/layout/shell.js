const shell = document.querySelector('#shell');
const userBadge = shell.querySelector('.user-badge');
const userMenu = shell.querySelector('.user-menu-popup');
const avatarImage = shell.querySelector('.avatar-image');
const avatarInitial = shell.querySelector('.avatar-initial');

function setupShell({ onLogout }) {
    avatarImage.addEventListener('error', () => showAvatarImage(false));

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
    avatarInitial.textContent = user.displayName.charAt(0).toUpperCase();
    if (user.avatarUrl) {
        avatarImage.src = user.avatarUrl;
    } else {
        avatarImage.removeAttribute('src');
    }
    showAvatarImage(Boolean(user.avatarUrl));
    shell.querySelector('.user-name').textContent = firstAndLastName(user.displayName);
    userBadge.title = user.displayName;
}

function showAvatarImage(visible) {
    avatarImage.hidden = !visible;
    avatarInitial.hidden = visible;
}

function firstAndLastName(displayName) {
    const names = displayName.trim().split(/\s+/);
    return names.length > 2 ? `${names[0]} ${names.at(-1)}` : names.join(' ');
}
