// Global variables
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];

// DOM Elements
const header = document.getElementById('header');
const preloader = document.getElementById('preloader');
const backToTop = document.getElementById('back-to-top');
const cartCountElements = document.querySelectorAll('.cart-count');
const wishlistCountElements = document.querySelectorAll('.wishlist-count');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Hide Preloader
    if (preloader) {
        setTimeout(() => {
            preloader.style.opacity = '0';
            setTimeout(() => preloader.style.display = 'none', 500);
        }, 1000);
    }

    updateCartCount();
    updateWishlistCount();
    initWhatsApp();
    injectCommonElements();
    initMenuAndSearch();
    initNewsletterPopup();
});



// Inject Common UI Elements
function injectCommonElements() {
    // Mobile Menu
    const mobileMenu = document.createElement('div');
    mobileMenu.className = 'mobile-menu';
    mobileMenu.id = 'mobile-menu';
    mobileMenu.innerHTML = `
        <i class="fa-solid fa-xmark close-menu" style="position: absolute; top: 30px; right: 30px; font-size: 24px; cursor: pointer;"></i>
        <ul style="margin-top: 50px;">
            <li><a href="index.html">Home</a></li>
            <li><a href="shop.html">Shop</a></li>
            <li><a href="about.html">About</a></li>
            <li><a href="contact.html">Contact</a></li>
        </ul>
    `;
    
    const overlay = document.createElement('div');
    overlay.className = 'menu-overlay';
    overlay.id = 'menu-overlay';

    // Search Overlay
    const searchOverlay = document.createElement('div');
    searchOverlay.className = 'search-overlay';
    searchOverlay.id = 'search-overlay';
    searchOverlay.innerHTML = `
        <i class="fa-solid fa-xmark close-search"></i>
        <input type="text" placeholder="Search for products, categories..." id="global-search-input">
        <p style="margin-top: 20px; color: var(--text-light);">Press Enter to Search</p>
    `;

    document.body.appendChild(mobileMenu);
    document.body.appendChild(overlay);
    document.body.appendChild(searchOverlay);

    // Newsletter Popup
    const newsletter = document.createElement('div');
    newsletter.className = 'newsletter-popup';
    newsletter.id = 'newsletter-popup';
    newsletter.innerHTML = `
        <i class="fa-solid fa-xmark close-newsletter" style="position: absolute; top: 20px; right: 20px; cursor: pointer;"></i>
        <h2 style="margin-bottom: 15px;">Unlock 10% OFF!</h2>
        <p style="margin-bottom: 30px; color: var(--text-light);">Subscribe to our newsletter and get a discount on your first order.</p>
        <div style="display: flex; flex-direction: column; gap: 15px;">
            <input type="email" placeholder="Your Email Address" style="padding: 15px; border: 1px solid var(--border); border-radius: 8px;">
            <button class="btn btn-primary" onclick="closeNewsletter()">Subscribe Now</button>
        </div>
    `;
    const nlOverlay = document.createElement('div');
    nlOverlay.className = 'newsletter-overlay';
    nlOverlay.id = 'newsletter-overlay';
    
    document.body.appendChild(newsletter);
    document.body.appendChild(nlOverlay);
}

function initNewsletterPopup() {
    if (localStorage.getItem('newsletter-subscribed')) return;

    setTimeout(() => {
        const nl = document.getElementById('newsletter-popup');
        const overlay = document.getElementById('newsletter-overlay');
        if (nl) {
            nl.style.display = 'block';
            overlay.style.display = 'block';
            setTimeout(() => nl.classList.add('active'), 10);
        }
    }, 5000); // Show after 5 seconds

    const closeBtn = document.querySelector('.close-newsletter');
    if (closeBtn) closeBtn.addEventListener('click', closeNewsletter);
}

function closeNewsletter() {
    const nl = document.getElementById('newsletter-popup');
    const overlay = document.getElementById('newsletter-overlay');
    nl.classList.remove('active');
    setTimeout(() => {
        nl.style.display = 'none';
        overlay.style.display = 'none';
    }, 500);
    localStorage.setItem('newsletter-subscribed', 'true');
}

// Menu & Search Functionality
function initMenuAndSearch() {
    const menuBtn = document.getElementById('menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const menuOverlay = document.getElementById('menu-overlay');
    const closeMenu = document.querySelector('.close-menu');
    const searchBtn = document.getElementById('search-btn');
    const searchOverlay = document.getElementById('search-overlay');
    const closeSearch = document.querySelector('.close-search');

    if (menuBtn) {
        menuBtn.addEventListener('click', () => {
            mobileMenu.classList.add('active');
            menuOverlay.classList.add('active');
        });
    }

    const closeMenuAction = () => {
        mobileMenu.classList.remove('active');
        menuOverlay.classList.remove('active');
    };

    if (closeMenu) closeMenu.addEventListener('click', closeMenuAction);
    if (menuOverlay) menuOverlay.addEventListener('click', closeMenuAction);

    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            searchOverlay.classList.add('active');
            document.getElementById('global-search-input').focus();
        });
    }

    if (closeSearch) {
        closeSearch.addEventListener('click', () => {
            searchOverlay.classList.remove('active');
        });
    }

    // Global Search Input
    const globalSearchInput = document.getElementById('global-search-input');
    if (globalSearchInput) {
        globalSearchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                window.location.href = `shop.html?search=${globalSearchInput.value}`;
            }
        });
    }
}

// Header Scroll Effect
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
        header.style.padding = '5px 0';
        header.style.background = 'rgba(255, 255, 255, 0.95)';
    } else {
        header.classList.remove('scrolled');
        header.style.padding = '15px 0';
        header.style.background = 'rgba(255, 255, 255, 0.8)';
    }

    // Back to Top Visibility
    if (window.scrollY > 500) {
        backToTop.style.display = 'flex';
    } else {
        backToTop.style.display = 'none';
    }
});

// Back to Top Action
if (backToTop) {
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// Cart Functionality
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveCart();
    updateCartCount();
    
    // Success Notification (Simple toast)
    showToast(`${product.name} added to cart!`);
}

function updateCartCount() {
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCountElements.forEach(el => el.textContent = totalItems);
}

// Wishlist Functionality
function toggleWishlist(productId) {
    const index = wishlist.indexOf(productId);
    if (index === -1) {
        wishlist.push(productId);
        showToast('Added to Wishlist!');
    } else {
        wishlist.splice(index, 1);
        showToast('Removed from Wishlist!');
    }
    saveWishlist();
    updateWishlistCount();
    
    // Update UI if on heart icons
    const heartIcons = document.querySelectorAll(`[onclick="toggleWishlist(${productId})"]`);
    heartIcons.forEach(icon => {
        icon.classList.toggle('fa-solid');
        icon.classList.toggle('fa-regular');
        if (icon.classList.contains('fa-solid')) icon.style.color = 'var(--primary)';
        else icon.style.color = '';
    });
}

function updateWishlistCount() {
    const count = wishlist.length;
    wishlistCountElements.forEach(el => {
        el.textContent = count;
        el.style.display = count > 0 ? 'flex' : 'none';
    });
}

function saveWishlist() {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// WhatsApp Integration
function initWhatsApp() {
    const waBtn = document.createElement('div');
    waBtn.innerHTML = `
        <a href="https://wa.me/919876543210?text=Hi, I have a query about your products." target="_blank" 
           style="position: fixed; bottom: 30px; left: 30px; width: 60px; height: 60px; background: #25D366; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 30px; box-shadow: 0 5px 15px rgba(0,0,0,0.2); z-index: 1000; transition: transform 0.3s ease;">
            <i class="fa-brands fa-whatsapp"></i>
        </a>
    `;
    document.body.appendChild(waBtn);
    
    waBtn.addEventListener('mouseenter', () => waBtn.querySelector('a').style.transform = 'scale(1.1)');
    waBtn.addEventListener('mouseleave', () => waBtn.querySelector('a').style.transform = 'scale(1)');
}

// Toast Notification
function showToast(message) {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: var(--secondary);
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        z-index: 9999;
        transform: translateY(100px);
        transition: transform 0.3s ease;
        font-family: 'Outfit', sans-serif;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.style.transform = 'translateY(0)', 100);
    setTimeout(() => {
        toast.style.transform = 'translateY(100px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
