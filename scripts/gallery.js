const header = document.querySelector('header');
const navElements = document.querySelectorAll('nav a');
const gallery = document.querySelector('.gallery');
const galleryImgs = document.querySelectorAll('.gallery img');
const overlay = document.querySelector('.overlay');
const lightboxImg = document.querySelector('.lightbox img');
const previousBtn = document.querySelector('.previous');
const nextBtn = document.querySelector('.next');
let imgBounceBack;

// adds a bounce back animation to the first and last images in the lightbox
function imgBounce(bounceDistance) {
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    };

    clearTimeout(imgBounceBack);

    // the bounce distance is dictated by the values passed in to the imgBounce function using the parameters
    lightboxImg.style.transform = `translateX(${bounceDistance}px)`;

    imgBounceBack = setTimeout(() => {
        lightboxImg.style.transform = '';
    }, 300);
};

// keeps track of which image was clicked
let currentImg = 0;

// creates new image variables in order to preload them when the lightbox is active
let preloadPreviousImg = new Image();
let preloadNextImg = new Image();

// creates an array of the images within the gallery
const galleryImgArray = Array.from(galleryImgs);

// sets the lightbox images src and srcset in order to provide the appropriate image
function setLightboxImg() {
    const img = galleryImgArray[currentImg];
    lightboxImg.src = img.src;
    lightboxImg.srcset = img.srcset;
    lightboxImg.alt = img.alt;
};

/*
    displays the lightbox along with disabling the scroll while lightbox is open,
    also disables the buttons on the first and last lightbox images, and disables focus on elements outside the lightbox
*/

function openLightBox(e) {
    // checks if the target is an image within the gallery
    if(e.target.tagName === 'IMG') {
        document.body.classList.add('lightbox-no-scroll');

        // disables everything inside the header and gallery while the lightbox is open
        header.inert = true;
        gallery.inert = true;

        // stores the value of the current image that was clicked on from the array
        currentImg = galleryImgArray.indexOf(e.target);

        setLightboxImg();
        preloadAdjacentImgs();
        
        overlay.classList.add('active');
        lightboxImg.classList.add('active');

        // only displays the lightbox buttons once the lightbox img is loaded
        lightboxImg.onload = lightboxBtns;
    };
};

// hides one of the lightbox buttons depending on the position of the image within the array
function lightboxBtns() {
    if(currentImg === 0) {
        previousBtn.classList.remove('active');
    } else {
        previousBtn.classList.add('active');
    };

    if(currentImg === galleryImgArray.length - 1) {
        nextBtn.classList.remove('active');
    } else {
        nextBtn.classList.add('active');
    };
};

// preloads the adjacent photos within the lightbox
function preloadAdjacentImgs() {
    if (currentImg > 0) {
        preloadPreviousImg.sizes = lightboxImg.sizes;
        preloadPreviousImg.srcset = galleryImgArray[currentImg - 1].srcset;
        preloadPreviousImg.src = galleryImgArray[currentImg - 1].src;
    };

    if (currentImg < galleryImgArray.length - 1) {
        preloadNextImg.sizes = lightboxImg.sizes;
        preloadNextImg.srcset = galleryImgArray[currentImg + 1].srcset;
        preloadNextImg.src = galleryImgArray[currentImg + 1].src;
    };
};

// closes the lightbox, also resets values and remove classes
function closeLightbox () {
    header.inert = false;
    gallery.inert = false;
    document.body.classList.remove('lightbox-no-scroll');
    overlay.classList.remove('active');
    lightboxImg.style.transform = '';
    lightboxImg.classList.remove('active');
    lightboxImg.removeAttribute('srcset');
    lightboxImg.removeAttribute('src');
    lightboxImg.removeAttribute('alt');
    previousBtn.classList.remove('active');
    nextBtn.classList.remove('active');

    // checks if the user has a pointer device and if so then it adds focus onto the last image that it was on
    if(window.matchMedia('(hover: hover)').matches) {
        const img = galleryImgArray[currentImg];
        img.focus();
    };

    // clears the timeout when the lightbox is closed
    clearTimeout(imgBounceBack);
};

// lightbox click event listeners for mouse
gallery.addEventListener('click', (e) => {
    openLightBox(e);
});

overlay.addEventListener('click', () => {
    closeLightbox();
});

previousBtn.addEventListener('click', () => {
    currentImg--;

    setLightboxImg();
    lightboxBtns();
    preloadAdjacentImgs();
});

nextBtn.addEventListener('click', () => {
    currentImg++;

    setLightboxImg();
    lightboxBtns();
    preloadAdjacentImgs();
});

// lightbox click event listeners for keyboard
window.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && lightboxImg.classList.contains('active')) {
        closeLightbox();
        return;
    };

    if(e.key === 'ArrowLeft' && lightboxImg.classList.contains('active')) {
        if(currentImg === 0) {
            /*
                if current image is the first one then it adds a bounce back and returns to stop the image going out of bounds,
                it also checks if the key is being held so that it does not repeat
            */
            if(!e.repeat) {
                imgBounce(15);
            };

            // returns so that the current image stays within the range of images inside the gallery
            return;
        };

        currentImg--;

        setLightboxImg();
        lightboxBtns();
        preloadAdjacentImgs();
    } 
    else if(e.key === 'ArrowRight' && lightboxImg.classList.contains('active')) {
        if(currentImg === galleryImgArray.length - 1) {
            /*
                if current image is the last one then it adds a bounce back and returns to stop the image going out of bounds,
                it also checks if the key is being held so that it does not repeat
            */
            if(!e.repeat) {
                imgBounce(-15);
            };

            // returns so that the current image stays within the range of images inside the gallery
            return;
        };

        currentImg++;

        setLightboxImg();
        lightboxBtns();
        preloadAdjacentImgs();
    };
});

gallery.addEventListener('keydown', (e) => {
    if(e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightBox(e);
    };
});

let screenTapStartX;
let screenTapEnd;
let multiTouch = false;

lightboxImg.addEventListener('touchstart', (e) => {
    // checks if the number of fingers on the screen is greater than one, to which it then updates the variable accordingly
    if(e.touches.length > 1) {
        multiTouch = true;
    };

    // the position of the initial tap on the screen on the X-axis
    screenTapStartX = e.touches[0].clientX;

    /*
        added passive : true to try and get better touch performance by allowing for smoother scrolling,
        as this tells the browser that preventDefault() won't be called which allows touch movements to happen faster in the code
    */
}, { passive: true });

lightboxImg.addEventListener('touchend', (e) => {
    // checks if there are any fingers on the screen and returns early
    if(e.touches.length > 0) {
        return;
    };

    /*
        checks if there's more than one finger on screen with multiTouch being true or if the image has been zoomed in,
        with a rounded out scale of 1.01 to which it then changes the variable to false and returns early
    */
    if(window.visualViewport.scale > 1.01 || multiTouch) {
        multiTouch = false;
        return;
    };

    // the position of the where the tap ended on the X-axis
    screenTapEnd = e.changedTouches[0].clientX;

    // checks if the swipe moved at least 100px to the left
    if(screenTapEnd - screenTapStartX <= -100) {
        // if current image is the last one, it then adds a bounce back and returns to stop the image going out of bounds
        if(currentImg === galleryImgArray.length - 1) {
            imgBounce(-15);
            return;
        };

        currentImg++;

        setLightboxImg();
        preloadAdjacentImgs();
    };

    // checks if the swipe moved at least 100px to the right
    if(screenTapEnd - screenTapStartX >= 100) {
        // if current image is the first one, it then adds a bounce back and returns to stop the image going out of bounds
        if(currentImg === 0) {
            imgBounce(15);
            return;
        };

        currentImg--;

        setLightboxImg();
        preloadAdjacentImgs();
    };
});