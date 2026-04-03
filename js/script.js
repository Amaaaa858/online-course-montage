// ===== Header Scroll Effect =====
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// ===== Mobile Menu Toggle =====
const mobileToggle = document.getElementById('mobileToggle');
const navLinks = document.getElementById('navLinks');

mobileToggle.addEventListener('click', () => {
    mobileToggle.classList.toggle('active');
    navLinks.classList.toggle('active');
    document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
});

// Close button inside mobile nav overlay
const navClose = document.getElementById('navClose');
navClose.addEventListener('click', () => {
    mobileToggle.classList.remove('active');
    navLinks.classList.remove('active');
    document.body.style.overflow = '';
});

// Close mobile menu on link click
navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', (e) => {
        mobileToggle.classList.remove('active');
        navLinks.classList.remove('active');
        document.body.style.overflow = '';

        e.preventDefault();
        const href = link.getAttribute('href');
        if (href === '#' || href === '') return;

        const target = document.querySelector(href);
        if (target) {
            setTimeout(() => {
                const headerHeight = document.getElementById('header').offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight - 20;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }, 10);
        }
    });
});

// ===== Scroll Animations (Intersection Observer) =====
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

document.querySelectorAll('.fade-up').forEach(el => {
    observer.observe(el);
});

// ===== Countdown Timer =====
function startCountdown() {
    // Set countdown to end of day + 23h 59m 59s
    let totalSeconds = 23 * 3600 + 59 * 60 + 59;

    function updateDisplay() {
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        const hoursEl = document.getElementById('hours');
        const minutesEl = document.getElementById('minutes');
        const secondsEl = document.getElementById('seconds');

        if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
        if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, '0');
        if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, '0');

        if (totalSeconds > 0) {
            totalSeconds--;
        } else {
            totalSeconds = 23 * 3600 + 59 * 60 + 59; // Reset
        }
    }

    updateDisplay();
    setInterval(updateDisplay, 1000);
}

startCountdown();

// ===== Smooth scroll for anchor links =====
// Handled natively by CSS (scroll-behavior: smooth and scroll-padding-top)

// ===== Modal & Form Logic =====
const modal = document.getElementById('purchaseModal');
const closeModalBtn = document.getElementById('closeModal');
const pricingBtns = document.querySelectorAll('.pricing-card .btn');

pricingBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    });
});

function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

closeModalBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});

// Form logic
const purchaseForm = document.getElementById('purchaseForm');
const contactTypeRadios = document.querySelectorAll('input[name="contactType"]');
const contactLabel = document.getElementById('contactLabel');
const contactInfo = document.getElementById('contactInfo');
const userName = document.getElementById('userName');

const nameError = document.getElementById('nameError');
const contactError = document.getElementById('contactError');
const spamError = document.getElementById('spamError');
const formSuccess = document.getElementById('formSuccess');
const submitBtn = purchaseForm.querySelector('.modal-submit');

contactTypeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
        const type = e.target.value;
        if (type === 'telegram') {
            contactLabel.textContent = 'Ваш Telegram';
            contactInfo.placeholder = '@username';
        } else if (type === 'email') {
            contactLabel.textContent = 'Ваш E-mail';
            contactInfo.placeholder = 'email@example.com';
        } else if (type === 'phone') {
            contactLabel.textContent = 'Ваш номер телефона';
            contactInfo.placeholder = '+7 (999) 000-00-00';
        }
        contactInfo.value = '';
        contactError.style.display = 'none';
        contactInfo.focus();
    });
});

purchaseForm.addEventListener('submit', (e) => {
    e.preventDefault();

    let isValid = true;

    // Check spam (5 minutes = 300000 ms)
    const lastSubmit = localStorage.getItem('lastSubmitTime');
    if (lastSubmit) {
        const timeDiff = Date.now() - parseInt(lastSubmit);
        if (timeDiff < 3000) {
            spamError.style.display = 'block';
            return;
        }
    }
    spamError.style.display = 'none';

    // Validate Name (at least 2 letters, no digits/weird spec chars except spaces)
    const nameRegex = /^[a-zA-Zа-яА-ЯёЁ\s\-]{2,}$/;
    if (!nameRegex.test(userName.value.trim())) {
        nameError.style.display = 'block';
        isValid = false;
    } else {
        nameError.style.display = 'none';
    }

    // Validate Contact
    const type = document.querySelector('input[name="contactType"]:checked').value;
    const info = contactInfo.value.trim();

    if (type === 'telegram') {
        // Telegram usernames: @ + 5-32 alphanumeric/underscore characters
        const tgRegex = /^@[a-zA-Z][a-zA-Z0-9_]{4,31}$/;
        if (!tgRegex.test(info)) {
            contactError.textContent = 'Telegram: @username (латиница, минимум 5 символов после @).';
            contactError.style.display = 'block';
            isValid = false;
        } else {
            contactError.style.display = 'none';
        }
    } else if (type === 'email') {
        // Strict email: valid format + known provider domain
        const allowedDomains = [
            'gmail.com', 'googlemail.com',
            'yandex.ru', 'yandex.com', 'ya.ru',
            'mail.ru', 'inbox.ru', 'list.ru', 'bk.ru', 'internet.ru',
            'rambler.ru', 'lenta.ru', 'autorambler.ru', 'myrambler.ru', 'ro.ru',
            'outlook.com', 'hotmail.com', 'live.com', 'msn.com',
            'icloud.com', 'me.com', 'mac.com',
            'yahoo.com', 'yahoo.co.uk', 'yahoo.fr', 'yahoo.de',
            'proton.me', 'protonmail.com', 'pm.me',
            'zoho.com', 'aol.com', 'gmx.com', 'gmx.de',
            'tutanota.com', 'tuta.io',
            'ukr.net', 'i.ua', 'email.ua',
            'fastmail.com', 'hey.com'
        ];
        const emailRegex = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
        const domain = info.split('@')[1]?.toLowerCase();
        if (!emailRegex.test(info) || !domain || !allowedDomains.includes(domain)) {
            contactError.textContent = 'Введите E-mail на известном сервисе (Gmail, Yandex, Mail.ru, Outlook и др.).';
            contactError.style.display = 'block';
            isValid = false;
        } else {
            contactError.style.display = 'none';
        }
    } else if (type === 'phone') {
        // Phone: must contain at least 9 actual digits, optionally with +, -, (), spaces
        const digitsOnly = info.replace(/\D/g, '');
        const phoneFormatRegex = /^[\d\+\-\(\)\s]+$/;
        if (!phoneFormatRegex.test(info) || digitsOnly.length < 9 || digitsOnly.length > 15) {
            contactError.textContent = 'Введите корректный номер телефона (минимум 9 цифр).';
            contactError.style.display = 'block';
            isValid = false;
        } else {
            contactError.style.display = 'none';
        }
    }

    if (isValid) {
        // Success execution
        localStorage.setItem('lastSubmitTime', Date.now().toString());
        submitBtn.style.display = 'none';
        formSuccess.style.display = 'block';

        // Hide success message and close modal after 3.5 seconds
        setTimeout(() => {
            closeModal();
            // Reset to original state
            purchaseForm.reset();
            submitBtn.style.display = 'block';
            formSuccess.style.display = 'none';
        }, 3500);
    }
});
