const nav = document.querySelector('nav');
const logo = document.querySelector('.logo a');
const menu = document.querySelector('.hamburger-menu');
const main = document.querySelector('main');
const windowResize = window.matchMedia('(max-width: 1175px), (hover: none) and (pointer: coarse)');

// checks if the window resizes to stop inert from blocking clicks on the page
windowResize.addEventListener('change', () => {
    if(nav.classList.contains('menu-open') && !windowResize.matches) {
        toggleHamburgerMenu();
    };
});

menu.addEventListener('click', toggleHamburgerMenu);

// toggles the hamburger menu, along with disabling scroll when menu is open
function toggleHamburgerMenu() {
    nav.classList.toggle('menu-open');
    document.body.classList.toggle('no-scroll');

    // holds the value of whether the menu is open or not in order for the relevant code to run
    const menuOpen = nav.classList.contains('menu-open');

    // disables the contents of main along with the logo if the hamburger menu is open
    main.inert = menuOpen;
    logo.inert = menuOpen;

    // checks if menu is open or closed, sets the aria-expanded attribute accordingly and checks if the esc key was pressed
    if (menuOpen) {
        document.addEventListener('keydown', escapeKeyPress);
        menu.setAttribute('aria-expanded', 'true');
    } else {
        document.removeEventListener('keydown', escapeKeyPress);
        menu.setAttribute('aria-expanded', 'false');
    };
};

// listens for escape key while the hamburger menu is open
function escapeKeyPress(e) {
    if (e.key === 'Escape') {
        toggleHamburgerMenu();
    };
};