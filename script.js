"use strict";

// Keep the project list in projects.js; this file handles the interactions.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function element(tag, classes, text) {
  const node = document.createElement(tag);
  if (classes) node.className = classes;
  if (text !== undefined) node.textContent = text;
  return node;
}

function filterProjectList(projects, category, query) {
  const normalized = query.trim().toLowerCase();
  return projects.filter(project => {
    const haystack = [
      project.title, project.type, project.description,
      ...project.features, ...project.technologies
    ].join(" ").toLowerCase();
    return (category === "all" || project.category === category) &&
      haystack.includes(normalized);
  });
}

function externalLink(label, url, title) {
  const link = element("a", "text-link", label);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.setAttribute("aria-label", label + " — " + title + " (opens in a new tab)");
  const arrow = element("span", "", "↗");
  arrow.setAttribute("aria-hidden", "true");
  link.append(arrow);
  return link;
}

function projectLinks(project, includeDetails) {
  const links = element("div", "project-actions");
  if (project.demo) links.append(externalLink("Live demo", project.demo, project.title));
  if (project.github) links.append(externalLink("Source code", project.github, project.title));
  if (includeDetails) {
    const button = element("button", "detail-button", "Project details");
    button.type = "button";
    button.setAttribute("aria-label", "View details for " + project.title);
    button.addEventListener("click", () => showProjectDetails(project.id, button));
    links.append(button);
  }
  return links;
}

function makeImage(project, featured) {
  const img = element("img", "");
  img.src = project.image;
  img.alt = "Screenshot of " + project.title;
  img.width = project.width;
  img.height = project.height;
  img.loading = featured ? "eager" : "lazy";
  img.decoding = "async";
  img.addEventListener("error", () => {
    const placeholder = element("div", "image-unavailable", "Preview unavailable");
    img.replaceWith(placeholder);
  }, { once: true });
  return img;
}

// Project gallery: the featured layout only appears in the unfiltered view.
let activeCategory = "all";
const projectsGrid = $("#projects-grid");
const searchInput = $("#project-search");
const filterButtons = $$(".filter");
const projectCount = $("#project-count");
const noResults = $("#no-results");

function renderProjects() {
  const results = filterProjectList(portfolioProjects, activeCategory, searchInput.value);
  const isDefault = activeCategory === "all" && !searchInput.value.trim();
  const fragment = document.createDocumentFragment();

  for (const project of results) {
    const featured = isDefault && Boolean(project.featured);
    const card = element("article", "project-card" + (featured ? " featured" : ""));
    const preview = element("div", "project-image-wrap");
    preview.append(makeImage(project, featured));
    const content = element("div", "project-content");
    content.append(
      element("p", "project-type", project.type),
      element("h3", "", project.title),
      element("p", "project-description", project.description),
      projectLinks(project, true)
    );
    card.append(preview, content);
    fragment.append(card);
  }
  projectsGrid.replaceChildren(fragment);
  projectCount.textContent = results.length + (results.length === 1 ? " project" : " projects");
  noResults.hidden = results.length !== 0;
  filterButtons.forEach(button => {
    const selected = button.dataset.category === activeCategory;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

for (const button of filterButtons) {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    renderProjects();
  });
}
searchInput.addEventListener("input", renderProjects);
$("#reset-filters").addEventListener("click", () => {
  activeCategory = "all";
  searchInput.value = "";
  renderProjects();
  searchInput.focus();
});
$(".projects-toolbar").hidden = false;
renderProjects();

// Native dialog supports Escape and keyboard focus containment.
const dialog = $("#project-details");
let dialogOpener = null;

function showProjectDetails(id, opener) {
  const project = portfolioProjects.find(item => item.id === id);
  if (!project || dialog.open) return;
  dialogOpener = opener;
  const image = makeImage(project, true);
  image.className = "dialog-image";
  const body = element("div", "dialog-body");
  const title = element("h2", "", project.title);
  title.id = "detail-title";
  const features = element("ul", "");
  project.features.forEach(feature => features.append(element("li", "", feature)));
  body.append(element("p", "project-type", project.type), title,
    element("p", "", project.description), element("h3", "", "What it includes"), features);
  if (project.technologies.length) {
    body.append(element("h3", "", "Technologies"), element("p", "", project.technologies.join(" · ")));
  }
  body.append(projectLinks(project, false));
  $("#detail-content").replaceChildren(image, body);
  dialog.showModal();
  document.body.classList.add("modal-open");
  $("#close-details").focus();
}

$("#close-details").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
dialog.addEventListener("close", () => {
  document.body.classList.remove("modal-open");
  if (dialogOpener?.isConnected) dialogOpener.focus();
  dialogOpener = null;
});

// Mobile menu: disclosure state, click outside, Escape and navigation.
const menuToggle = $(".menu-toggle");
const navbar = $("#main-nav");
function setMenu(open) {
  navbar.classList.toggle("active", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.textContent = open ? "Close" : "Menu";
}
menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
$$("a", navbar).forEach(link => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuToggle.focus();
  }
});
document.addEventListener("click", event => {
  if (!navbar.contains(event.target) && !menuToggle.contains(event.target)) setMenu(false);
});
const mobileBreakpoint = window.matchMedia("(max-width: 760px)");
mobileBreakpoint.addEventListener("change", () => setMenu(false));

// Indicate the currently visible section without forcing scroll behavior.
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of $$("a", navbar)) {
        if (link.hash === "#" + entry.target.id) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    }
  }, { rootMargin: "-18% 0px -65% 0px" });
  $$("main > section").forEach(section => observer.observe(section));
}

// Existing Formspree contact service: no fabricated delivery success.
const contactForm = $("#contact-form");
const submitButton = $("#submit-button");
const formStatus = $("#form-status");
function setFormStatus(message, state) {
  formStatus.textContent = message;
  formStatus.dataset.state = state;
}
contactForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!contactForm.reportValidity() || submitButton.disabled) return;
  submitButton.disabled = true;
  contactForm.setAttribute("aria-busy", "true");
  submitButton.textContent = "Sending…";
  setFormStatus("Sending your inquiry…", "pending");
  try {
    const response = await fetch(contactForm.action, {
      method: "POST",
      body: new FormData(contactForm),
      headers: { Accept: "application/json" }
    });
    if (!response.ok) throw new Error("Contact request failed");
    contactForm.reset();
    setFormStatus("Thank you — your inquiry was sent.", "success");
  } catch {
    setFormStatus("Your message could not be sent. Please try again; your details have been kept.", "error");
  } finally {
    submitButton.disabled = false;
    contactForm.removeAttribute("aria-busy");
    submitButton.replaceChildren("Send inquiry ", element("span", "", "↗"));
    submitButton.lastChild.setAttribute("aria-hidden", "true");
  }
});
$("#year").textContent = String(new Date().getFullYear());
