const shell = document.querySelector('#shell');
const userBadge = shell.querySelector('.user-badge');
const userMenu = shell.querySelector('.user-menu-popup');
const avatarImage = shell.querySelector('.avatar-image');
const avatarInitial = shell.querySelector('.avatar-initial');
const navItems = shell.querySelectorAll('.nav-item');
const screens = shell.querySelectorAll('.screen');

function setupShell({ onNavigate, onLogout }) {
    avatarImage.addEventListener('error', () => showAvatarImage(false));

    for (const navItem of navItems) {
        navItem.addEventListener('click', () => {
            showScreen(navItem.dataset.screen);
            onNavigate(navItem.dataset.screen);
        });
    }

    userBadge.addEventListener('click', () => setMenuOpen(userMenu.hidden));
    document.addEventListener('click', (event) => {
        if (!userBadge.contains(event.target)) {
            setMenuOpen(false);
        }
    });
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

function showScreen(name, navName = name) {
    for (const screen of screens) {
        screen.hidden = screen.id !== name;
    }
    if (!findNavItem(navName)) {
        return;
    }
    for (const navItem of navItems) {
        if (navItem.dataset.screen === navName) {
            navItem.setAttribute('aria-current', 'page');
        } else {
            navItem.removeAttribute('aria-current');
        }
    }
}

function shownScreen() {
    return [...screens].find((screen) => !screen.hidden)?.id;
}

function screenTitle(name) {
    return findNavItem(name).textContent;
}

function findNavItem(name) {
    return [...navItems].find((navItem) => navItem.dataset.screen === name);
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
