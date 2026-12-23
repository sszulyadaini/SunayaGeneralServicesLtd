const root = document.documentElement;
const themeDots = [...document.querySelectorAll('.theme-dot')];
const savedTheme = localStorage.getItem('sunaya-theme') || 'white';

function setTheme(theme) {
  if (theme === 'white') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', theme);
  localStorage.setItem('sunaya-theme', theme);
  themeDots.forEach(dot => dot.classList.toggle('active', dot.dataset.theme === theme));
}

setTheme(savedTheme);
themeDots.forEach(dot => dot.addEventListener('click', () => setTheme(dot.dataset.theme)));

const navShell = document.querySelector('.nav-shell');
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');
const updateNav = () => navShell.classList.toggle('scrolled', window.scrollY > 20);
window.addEventListener('scroll', updateNav, { passive: true });
updateNav();

hamburger.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', String(open));
  hamburger.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
});
document.querySelectorAll('.nav-links a').forEach(link => link.addEventListener('click', () => {
  navLinks.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  hamburger.innerHTML = '<i class="fa-solid fa-bars"></i>';
}));

const slides = [...document.querySelectorAll('.slide')];
const dots = [...document.querySelectorAll('.dot')];
let currentSlide = 0;
let timer;

function showSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle('active', i === currentSlide));
  dots.forEach((dot, i) => {
    dot.classList.toggle('active', i === currentSlide);
    dot.setAttribute('aria-current', i === currentSlide ? 'true' : 'false');
  });
}
function startTimer() {
  clearInterval(timer);
  timer = setInterval(() => showSlide(currentSlide + 1), 5000);
}
document.querySelector('.prev-slide').addEventListener('click', () => { showSlide(currentSlide - 1); startTimer(); });
document.querySelector('.next-slide').addEventListener('click', () => { showSlide(currentSlide + 1); startTimer(); });
dots.forEach((dot, i) => dot.addEventListener('click', () => { showSlide(i); startTimer(); }));
const hero = document.querySelector('.hero');
hero.addEventListener('mouseenter', () => clearInterval(timer));
hero.addEventListener('mouseleave', startTimer);
hero.addEventListener('focusin', () => clearInterval(timer));
hero.addEventListener('focusout', startTimer);
showSlide(0);
startTimer();

const serviceSelect = document.querySelector('#service');
document.querySelectorAll('[data-service]').forEach(button => button.addEventListener('click', () => {
  serviceSelect.value = button.dataset.service;
  setTimeout(() => serviceSelect.focus({ preventScroll: true }), 550);
}));

const servicesSection = document.querySelector('#services');
const serviceCards = [...servicesSection.querySelectorAll('.service-card')];
const servicesDots = [...servicesSection.querySelectorAll('.services-dots button')];
let activeService = 2;
let servicesTimer;
let swipeStartX = 0;

function wrappedOffset(index) {
  let offset = index - activeService;
  if (offset > 2) offset -= 5;
  if (offset < -2) offset += 5;
  return offset;
}

function updateServicesCarousel() {
  const mobile = window.innerWidth < 1024;
  const grid = servicesSection.querySelector('.services-grid');

  serviceCards.forEach((card, index) => {
    const offset = wrappedOffset(index);
    card.classList.toggle('active', index === activeService);
    card.style.zIndex = String(10 - Math.abs(offset));

    if (mobile) {
      const cardWidth = Math.min(window.innerWidth * .82, 340);
      const x = offset * cardWidth * .78;
      const y = Math.abs(offset) * 18;
      const rotation = offset * (Math.abs(offset) === 1 ? 4 : 10);
      const scale = offset === 0 ? 1.06 : .88;
      card.style.opacity = Math.abs(offset) > 1 ? '.42' : '.72';
      card.style.transform = `translateX(calc(-50% + ${x}px)) translateY(${y}px) rotate(${rotation}deg) scale(${scale})`;
    } else {
      const step = Math.min(230, grid.clientWidth / 5);
      const x = offset * step;
      const y = Math.abs(offset) * (Math.abs(offset) === 2 ? 65 : 32);
      const rotation = offset * (Math.abs(offset) === 2 ? 10 : 4);
      const scale = offset === 0 ? 1.06 : .9;
      card.style.opacity = '1';
      card.style.transform = `translateX(calc(-50% + ${x}px)) translateY(${y}px) rotate(${rotation}deg) scale(${scale})`;
    }
  });

  servicesDots.forEach((dot, index) => {
    dot.classList.toggle('active', index === activeService);
    dot.setAttribute('aria-current', index === activeService ? 'true' : 'false');
  });
}

function setActiveService(index) {
  activeService = (index + serviceCards.length) % serviceCards.length;
  updateServicesCarousel();
  restartServicesTimer();
}

function restartServicesTimer() {
  clearInterval(servicesTimer);
  servicesTimer = setInterval(() => setActiveService(activeService + 1), 4500);
}

serviceCards.forEach((card, index) => {
  card.addEventListener('click', event => {
    if (event.target.closest('.card-link')) return;
    setActiveService(index);
  });
});
servicesDots.forEach((dot, index) => dot.addEventListener('click', () => setActiveService(index)));
servicesSection.querySelector('.services-prev').addEventListener('click', () => setActiveService(activeService - 1));
servicesSection.querySelector('.services-next').addEventListener('click', () => setActiveService(activeService + 1));

servicesSection.querySelector('.services-carousel').addEventListener('mouseenter', () => clearInterval(servicesTimer));
servicesSection.querySelector('.services-carousel').addEventListener('mouseleave', restartServicesTimer);
servicesSection.querySelector('.services-carousel').addEventListener('focusin', () => clearInterval(servicesTimer));
servicesSection.querySelector('.services-carousel').addEventListener('focusout', restartServicesTimer);

const servicesGrid = servicesSection.querySelector('.services-grid');
servicesGrid.addEventListener('touchstart', event => { swipeStartX = event.changedTouches[0].clientX; }, { passive: true });
servicesGrid.addEventListener('touchend', event => {
  const distance = event.changedTouches[0].clientX - swipeStartX;
  if (Math.abs(distance) > 45) setActiveService(activeService + (distance < 0 ? 1 : -1));
}, { passive: true });
window.addEventListener('resize', updateServicesCarousel);
updateServicesCarousel();
restartServicesTimer();

const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) {
    entry.target.classList.add('visible');
    revealObserver.unobserve(entry.target);
  }
}), { threshold: .14 });
document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));

const statObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (!entry.isIntersecting) return;
  const element = entry.target;
  const target = Number(element.dataset.count);
  const suffix = element.dataset.suffix || '';
  const start = performance.now();
  const animate = now => {
    const progress = Math.min((now - start) / 900, 1);
    element.textContent = Math.floor(target * progress) + suffix;
    if (progress < 1) requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
  statObserver.unobserve(element);
}), { threshold: .5 });
document.querySelectorAll('[data-count]').forEach(stat => statObserver.observe(stat));

const form = document.querySelector('#contactForm');
const status = document.querySelector('#formStatus');

function requestSummary() {
  const data = new FormData(form);
  return `Name: ${data.get('fullName')}\nEmail: ${data.get('email')}\nPhone Number: ${data.get('phone')}\nService: ${data.get('service')}\nMessage: ${data.get('message')}`;
}

function validateForm() {
  let valid = true;
  form.querySelectorAll('[required]').forEach(field => {
    const invalid = !field.value.trim() || (field.type === 'email' && !field.validity.valid);
    field.classList.toggle('error', invalid);
    if (invalid) valid = false;
  });
  if (!valid) {
    status.textContent = 'Please complete all required fields with valid information.';
  } else {
    status.textContent = '';
  }
  return valid;
}

form.querySelectorAll('[required]').forEach(field => {
  field.addEventListener('input', () => {
    field.classList.remove('error');
    if (status.textContent === 'Please complete all required fields with valid information.') status.textContent = '';
  });
});

document.querySelector('#emailSubmit').addEventListener('click', () => {
  if (!validateForm()) return;
  const subject = `Service request: ${form.elements.service.value}`;
  window.location.href = `mailto:Sunayageneralservicesltd@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(requestSummary())}`;
  status.textContent = 'Your email application should open with the request prepared.';
});

document.querySelector('#whatsappSubmit').addEventListener('click', () => {
  if (!validateForm()) return;
  window.open(`https://wa.me/2348137107141?text=${encodeURIComponent(requestSummary())}`, '_blank', 'noopener,noreferrer');
  status.textContent = 'WhatsApp should open with your request prepared.';
});
