const menuToggle = document.querySelector('.header__toggle');
const menu = document.querySelector('.header__menu');

function setMenu(open) {
    menu.classList.toggle('header__menu--open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute(
        'aria-label',
        open ? 'Close navigation menu' : 'Open navigation menu'
    );
}

menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    setMenu(!isOpen);
});

menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        setMenu(false);
    });
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' &&
        menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuToggle.focus();
    }
});

window.matchMedia('(min-width: 768px)')
    .addEventListener('change', () => {
        setMenu(false);
    });

const header = document.querySelector('.header');

function updateHeader() {
    header.classList.toggle(
        'header--scrolled',
        window.scrollY > 50
    );
}

window.addEventListener('scroll', updateHeader, {
    passive: true
});

updateHeader();