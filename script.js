// Theme toggle (remembers choice, follows system by default)
const root = document.documentElement;
let saved = null;
try { saved = localStorage.getItem("theme"); } catch (e) {}
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
root.dataset.theme = saved || (prefersDark ? "dark" : "light");
document.getElementById("theme").onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
};

// Mobile menu
const menu = document.getElementById("menu");
document.getElementById("burger").onclick = () => menu.classList.toggle("open");
menu.querySelectorAll("a").forEach(a => a.onclick = () => menu.classList.remove("open"));

// Highlight current section in nav + reveal sections on scroll
const links = [...menu.querySelectorAll("a")];
const navIO = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id));
  });
}, { rootMargin: "-40% 0px -55% 0px" });
const revealIO = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("show"); revealIO.unobserve(e.target); } });
}, { threshold: 0.05 });
document.querySelectorAll("main section").forEach(s => { s.classList.add("reveal"); navIO.observe(s); revealIO.observe(s); });
// make sure the hero is visible immediately
document.querySelector(".hero").classList.add("show");

document.getElementById("year").textContent = new Date().getFullYear();
