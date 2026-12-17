const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursorRing');
const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if (cursor && ring && fine) {
  let mx = 0, my = 0, rx = 0, ry = 0, running = false;
  const animRing = () => {
    rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
    ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
    if (Math.abs(mx - rx) > 0.3 || Math.abs(my - ry) > 0.3) requestAnimationFrame(animRing);
    else running = false;
  };
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx + 'px'; cursor.style.top = my + 'px';
    if (!running) { running = true; requestAnimationFrame(animRing); }
  }, { passive: true });
  document.querySelectorAll('a, button, .project-card').forEach(el => {
    el.addEventListener('mouseenter', () => { cursor.style.width='20px'; cursor.style.height='20px'; ring.style.width='60px'; ring.style.height='60px'; });
    el.addEventListener('mouseleave', () => { cursor.style.width='10px'; cursor.style.height='10px'; ring.style.width='36px'; ring.style.height='36px'; });
  });
}
const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) { setTimeout(() => entry.target.classList.add('visible'), i * 80); observer.unobserve(entry.target); }
  });
}, { threshold: 0.12 });
reveals.forEach(el => observer.observe(el));
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
function setNav(open) { navLinks.classList.toggle('open', open); navToggle.classList.toggle('open', open); navToggle.setAttribute('aria-expanded', open); }
navToggle.addEventListener('click', () => setNav(!navLinks.classList.contains('open')));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setNav(false)));
