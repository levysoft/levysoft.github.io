const state = {
  projects: [],
  activeCategory: "Tutti",
  query: ""
};

const elements = {
  featuredGrid: document.querySelector("#featuredGrid"),
  projectsGrid: document.querySelector("#projectsGrid"),
  categoryFilters: document.querySelector("#categoryFilters"),
  searchInput: document.querySelector("#searchInput"),
  resetFilters: document.querySelector("#resetFilters"),
  activeSummary: document.querySelector("#activeSummary"),
  emptyState: document.querySelector("#emptyState"),
  totalProjects: document.querySelector("#totalProjects"),
  totalCategories: document.querySelector("#totalCategories"),
  totalFeatured: document.querySelector("#totalFeatured"),
  template: document.querySelector("#projectCardTemplate")
};

const statusClassMap = {
  "Live": "live",
  "Experiment": "prototype",
  "Prototype": "prototype",
  "Archive": "archive",
  "Archived": "archive",
  "Work in Progress": "wip",
  "WIP": "wip"
};

init();

async function init() {
  try {
    const response = await fetch("projects.json", { cache: "no-store" });

    if (!response.ok) {
      throw new Error(`Errore caricamento projects.json: ${response.status}`);
    }

    state.projects = await response.json();
    state.projects = normalizeProjects(state.projects);

    renderStats();
    renderFilters();
    renderFeatured();
    renderProjects();

    elements.searchInput.addEventListener("input", handleSearch);
    elements.resetFilters.addEventListener("click", resetFilters);
  } catch (error) {
    console.error(error);
    showLoadError();
  }
}

function normalizeProjects(projects) {
  return projects
    .map((project, index) => ({
      id: project.id || `project-${index + 1}`,
      title: project.title || "Progetto senza titolo",
      description: project.description || "Descrizione non ancora inserita.",
      category: project.category || "Altro",
      tags: Array.isArray(project.tags) ? project.tags : [],
      status: project.status || "Prototype",
      year: project.year || "",
      demo: project.demo || "",
      repo: project.repo || "",
      image: project.image || "",
      featured: Boolean(project.featured)
    }))
    .sort((a, b) => a.title.localeCompare(b.title, "it"));
}

function renderStats() {
  const categories = new Set(state.projects.map(project => project.category));
  const featured = state.projects.filter(project => project.featured);

  elements.totalProjects.textContent = state.projects.length;
  elements.totalCategories.textContent = categories.size;
  elements.totalFeatured.textContent = featured.length;
}

function renderFilters() {
  const categories = ["Tutti", ...new Set(state.projects.map(project => project.category))];

  elements.categoryFilters.innerHTML = "";

  categories.forEach(category => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-chip";
    button.textContent = category;
    button.dataset.category = category;
    button.setAttribute("role", "listitem");

    if (category === state.activeCategory) {
      button.classList.add("is-active");
    }

    button.addEventListener("click", () => {
      state.activeCategory = category;
      updateFilterButtons();
      renderProjects();
    });

    elements.categoryFilters.appendChild(button);
  });
}

function updateFilterButtons() {
  document.querySelectorAll(".filter-chip").forEach(button => {
    button.classList.toggle("is-active", button.dataset.category === state.activeCategory);
  });
}

function renderFeatured() {
  const featured = state.projects.filter(project => project.featured).slice(0, 3);

  elements.featuredGrid.innerHTML = "";

  if (!featured.length) {
    elements.featuredGrid.innerHTML = `<div class="empty-state"><h3>Nessun progetto in evidenza</h3><p>Imposta "featured": true in projects.json.</p></div>`;
    return;
  }

  featured.forEach(project => {
    elements.featuredGrid.appendChild(createProjectCard(project));
  });
}

function renderProjects() {
  const filteredProjects = getFilteredProjects();

  elements.projectsGrid.innerHTML = "";

  filteredProjects.forEach(project => {
    elements.projectsGrid.appendChild(createProjectCard(project));
  });

  elements.emptyState.hidden = filteredProjects.length !== 0;
  renderActiveSummary(filteredProjects.length);
}

function getFilteredProjects() {
  const query = state.query.trim().toLowerCase();

  return state.projects.filter(project => {
    const matchCategory = state.activeCategory === "Tutti" || project.category === state.activeCategory;

    const searchable = [
      project.title,
      project.description,
      project.category,
      project.status,
      project.year,
      ...project.tags
    ].join(" ").toLowerCase();

    const matchQuery = !query || searchable.includes(query);

    return matchCategory && matchQuery;
  });
}

function renderActiveSummary(count) {
  const categoryText = state.activeCategory === "Tutti" ? "tutte le categorie" : state.activeCategory;
  const queryText = state.query.trim() ? `, ricerca: “${state.query.trim()}”` : "";

  elements.activeSummary.textContent = `${count} progetti mostrati, filtro: ${categoryText}${queryText}.`;
}

function createProjectCard(project) {
  const fragment = elements.template.content.cloneNode(true);
  const card = fragment.querySelector(".project-card");
  const image = fragment.querySelector(".project-image");
  const fallback = fragment.querySelector(".visual-fallback");
  const status = fragment.querySelector(".status-badge");
  const category = fragment.querySelector(".category-pill");
  const year = fragment.querySelector(".year-pill");
  const title = fragment.querySelector("h3");
  const description = fragment.querySelector(".description");
  const tags = fragment.querySelector(".tags");
  const openLink = fragment.querySelector(".open-link");
  const repoLink = fragment.querySelector(".repo-link");

  if (project.image) {
    card.classList.add("has-image");
    image.src = project.image;
    image.alt = `Anteprima del progetto ${project.title}`;
  } else {
    fallback.style.background = createFallbackGradient(project);
  }

  status.textContent = project.status;
  status.classList.add(statusClassMap[project.status] || "prototype");

  category.textContent = project.category;
  year.textContent = project.year || "Lab";

  title.textContent = project.title;
  description.textContent = project.description;

  project.tags.forEach(tag => {
    const tagElement = document.createElement("span");
    tagElement.className = "tag";
    tagElement.textContent = tag;
    tags.appendChild(tagElement);
  });

  configureLink(openLink, project.demo, "Apri demo");
  configureLink(repoLink, project.repo, "Codice");

  return fragment;
}

function configureLink(link, url, label) {
  link.textContent = label;

  if (!url) {
    link.setAttribute("aria-disabled", "true");
    link.style.opacity = "0.45";
    link.style.pointerEvents = "none";
    link.href = "#";
    return;
  }

  link.href = url;
}

function createFallbackGradient(project) {
  const seed = project.title.length + project.category.length + project.tags.join("").length;
  const hueOne = (seed * 37) % 360;
  const hueTwo = (hueOne + 78) % 360;

  return `
    radial-gradient(circle at 20% 25%, hsla(${hueOne}, 92%, 70%, 0.42), transparent 28%),
    radial-gradient(circle at 78% 18%, hsla(${hueTwo}, 92%, 70%, 0.32), transparent 30%),
    linear-gradient(135deg, rgba(255,255,255,0.10), rgba(255,255,255,0.03))
  `;
}

function handleSearch(event) {
  state.query = event.target.value;
  renderProjects();
}

function resetFilters() {
  state.activeCategory = "Tutti";
  state.query = "";
  elements.searchInput.value = "";
  updateFilterButtons();
  renderProjects();
}

function showLoadError() {
  elements.projectsGrid.innerHTML = "";
  elements.emptyState.hidden = false;
  elements.emptyState.innerHTML = `
    <h3>Non riesco a leggere projects.json</h3>
    <p>Su GitHub Pages funzionerà normalmente. In locale apri la cartella con un piccolo server, per esempio: <code>python3 -m http.server</code>.</p>
  `;
}
