const loginPanel = document.getElementById("login-panel");
const editorPanel = document.getElementById("editor-panel");
const loginForm = document.getElementById("login-form");
const loginStatus = document.getElementById("login-status");
const passwordInput = document.getElementById("password");
const navigation = document.getElementById("section-navigation");
const sectionContent = document.getElementById("section-content");
const saveStatus = document.getElementById("save-status");
const updatedAt = document.getElementById("updated-at");
const dialog = document.getElementById("entry-dialog");
const dialogForm = document.getElementById("entry-form");
const dialogFields = document.getElementById("dialog-fields");
const dialogTitle = document.getElementById("dialog-title");

const sections = {
  hero: {
    title: "Hero",
    icon: "⌂",
    description: "Your introduction, headline and homepage image.",
    fields: [
      { key: "greeting", label: "Greeting" },
      { key: "name", label: "Full name" },
      { key: "headline", label: "Professional headline", full: true },
      { key: "subheadlines", label: "Additional roles", type: "lines", help: "Enter one role per line.", full: true },
      { key: "heroImage", label: "Homepage image", type: "image", full: true }
    ]
  },
  about: {
    title: "About",
    icon: "●",
    description: "Your profile photo, biography and resume.",
    fields: [
      { key: "aboutParagraphs", label: "About text", type: "paragraphs", help: "Enter one paragraph per line.", full: true },
      { key: "aboutImage", label: "About section image", type: "image", full: true },
      { key: "resumeUrl", label: "Resume URL", type: "url", full: true }
    ]
  },
  skills: {
    title: "Skills",
    icon: "▣",
    description: "Technologies and tools displayed in your skills section.",
    collection: "skills",
    itemTitle: "skill",
    fields: [
      { key: "name", label: "Skill name" },
      { key: "icon", label: "Icon class or image URL", help: "Example: fab fa-python, or paste an icon image URL." }
    ]
  },
  education: {
    title: "Education",
    icon: "◆",
    description: "Schools, courses and qualifications shown on your portfolio.",
    collection: "education",
    itemTitle: "education",
    fields: [
      { key: "degree", label: "Degree or qualification", full: true },
      { key: "school", label: "School or institution", full: true },
      { key: "period", label: "Period" },
      { key: "details", label: "Details", type: "lines", full: true }
    ]
  },
  projects: {
    title: "Projects",
    icon: "‹ ›",
    description: "Project cards shown on the homepage and projects page.",
    collection: "projects",
    itemTitle: "project",
    fields: [
      { key: "title", label: "Project title", full: true },
      { key: "description", label: "Description", type: "textarea", full: true },
      { key: "image", label: "Project image", type: "image", full: true },
      { key: "category", label: "Project category", help: "Use web, ai, or hardware to match the project filters." },
      { key: "tech", label: "Technologies", type: "lines", help: "Enter one technology per line." },
      { key: "github", label: "Code / GitHub URL", type: "url" },
      { key: "demo", label: "Live demo URL", type: "url" }
    ]
  },
  experience: {
    title: "Experience",
    icon: "▣",
    description: "Work, internships and experience entries.",
    collection: "experience",
    itemTitle: "experience",
    fields: [
      { key: "title", label: "Role or position", full: true },
      { key: "company", label: "Company or organization" },
      { key: "duration", label: "Duration" },
      { key: "details", label: "Responsibilities and highlights", type: "lines", full: true }
    ]
  },
  certifications: {
    title: "Certifications",
    icon: "✿",
    description: "Credentials displayed on the homepage and certifications page.",
    collection: "certifications",
    itemTitle: "certification",
    fields: [
      { key: "title", label: "Certificate title", full: true },
      { key: "description", label: "Description", type: "textarea", full: true },
      { key: "provider", label: "Provider" },
      { key: "issued", label: "Date issued" },
      { key: "credential", label: "Credential ID" },
      { key: "icon", label: "Icon class", help: "Example: fas fa-award" },
      { key: "certificateUrl", label: "Certificate URL", type: "url" },
      { key: "proofUrl", label: "Proof link URL", type: "url" }
    ]
  },
  contact: {
    title: "Contact",
    icon: "▤",
    description: "Contact information displayed on the website.",
    fields: [
      { key: "email", label: "Email address", type: "email" },
      { key: "phone", label: "Phone number", type: "tel" },
      { key: "location", label: "Location", full: true }
    ]
  },
  social: {
    title: "Social links",
    icon: "⌘",
    description: "Your public social profiles and contact links.",
    fields: [
      { key: "linkedinUrl", label: "LinkedIn URL", type: "url" },
      { key: "githubUrl", label: "GitHub URL", type: "url" },
      { key: "twitterUrl", label: "Twitter / X URL", type: "url" }
    ]
  }
};

let content = null;
let activeSection = "hero";
let editingItemIndex = -1;
let updatedTimestamp = "";
let isReordering = false;

function showStatus(message, state = "") {
  saveStatus.textContent = message;
  saveStatus.className = `save-status ${state}`;
}

function showLoginError(message) {
  loginStatus.textContent = message;
}

async function request(path, options = {}) {
  const response = await fetch(path, {
    credentials: "same-origin",
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers }
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "The request failed.");
  return result;
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function updateTimestamp(value) {
  updatedTimestamp = value ? new Date(value).toLocaleString() : "";
  updatedAt.textContent = updatedTimestamp ? `Last saved: ${updatedTimestamp}` : "";
}

async function saveContent(successMessage = "Changes saved") {
  showStatus("Saving changes…");
  try {
    const result = await request("/api/admin", {
      method: "PUT",
      body: JSON.stringify({ content })
    });
    updateTimestamp(result.updatedAt);
    showStatus(successMessage, "success");
  } catch (error) {
    showStatus(error.message, "error");
    throw error;
  }
}

function renderNavigation() {
  navigation.replaceChildren();
  for (const [key, section] of Object.entries(sections)) {
    const button = createElement("button", `nav-item${key === activeSection ? " active" : ""}`);
    button.type = "button";
    button.dataset.section = key;
    button.append(createElement("span", "nav-icon", section.icon), document.createTextNode(section.title));
    navigation.append(button);
  }
}

function createField(field, value, prefix = "field") {
  const wrapper = createElement("div", `field${field.full ? " full" : ""}`);
  const inputId = `${prefix}-${field.key}`;
  const label = createElement("label", "", field.label);
  label.htmlFor = inputId;
  wrapper.append(label);

  if (field.type === "image") {
    const control = createElement("div", "image-control");
    const input = document.createElement("input");
    input.id = inputId;
    input.type = "url";
    input.dataset.key = field.key;
    input.value = value || "";
    input.placeholder = "Paste an image URL or upload a file";
    const picker = document.createElement("input");
    picker.type = "file";
    picker.accept = "image/jpeg,image/png,image/webp";
    picker.hidden = true;
    const uploadButton = createElement("button", "upload-button", "↑  Upload image");
    uploadButton.type = "button";
    uploadButton.addEventListener("click", () => picker.click());
    picker.addEventListener("change", () => uploadImage(picker, input, uploadButton, preview));
    control.append(input, uploadButton, picker);
    const preview = createElement("div", "image-preview");
    renderImagePreview(preview, input.value);
    input.addEventListener("input", () => renderImagePreview(preview, input.value));
    wrapper.append(control, preview);
  } else {
    const isMultiline = ["textarea", "lines", "paragraphs"].includes(field.type);
    const input = document.createElement(isMultiline ? "textarea" : "input");
    input.id = inputId;
    input.dataset.key = field.key;
    if (!isMultiline) input.type = field.type || "text";
    input.value = Array.isArray(value)
      ? field.type === "paragraphs" ? value.join("\n\n") : value.join("\n")
      : value || "";
    input.autocomplete = "off";
    if (field.type === "url") input.placeholder = "https://";
    if (field.type === "lines") input.rows = 4;
    if (field.type === "paragraphs") input.rows = 5;
    if (field.type === "textarea") input.rows = 5;
    wrapper.append(input);
  }

  if (field.help) wrapper.append(createElement("p", "field-help", field.help));
  return wrapper;
}

function renderImagePreview(preview, url) {
  preview.replaceChildren();
  if (url && isAllowedImageUrl(url)) {
    const image = document.createElement("img");
    image.src = url;
    image.alt = "Selected image preview";
    image.onerror = () => {
      preview.replaceChildren(createElement("span", "", "Image preview unavailable. Check the URL or upload another image."));
    };
    preview.append(image, createElement("span", "", "Image preview"));
  } else {
    preview.append(createElement("span", "", "No image selected. Paste a URL or upload an image from your computer."));
  }
}

function isAllowedImageUrl(value) {
  if (typeof value !== "string" || !value.trim() || value.startsWith("//")) return false;
  try {
    const url = new URL(value, window.location.origin);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}

async function uploadImage(fileInput, urlInput, button, preview) {
  const file = fileInput.files?.[0];
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    showStatus("Choose a JPG, PNG or WebP image.", "error");
    fileInput.value = "";
    return;
  }
  if (file.size > 3 * 1024 * 1024) {
    showStatus("Image must be 3 MB or smaller.", "error");
    fileInput.value = "";
    return;
  }

  button.disabled = true;
  button.textContent = "Uploading…";
  showStatus("Uploading image…");
  try {
    const result = await request("/api/upload", {
      method: "POST",
      body: JSON.stringify({
        fileName: file.name,
        contentType: file.type,
        data: await fileToBase64(file)
      })
    });
    urlInput.value = result.url;
    urlInput.dispatchEvent(new Event("input", { bubbles: true }));
    renderImagePreview(preview, result.url);
    showStatus("Image uploaded. Save the content form to publish it.", "success");
  } catch (error) {
    showStatus(error.message, "error");
  } finally {
    button.disabled = false;
    button.textContent = "↑  Upload image";
    fileInput.value = "";
  }
}

function getFieldValue(field, rawValue) {
  if (field.type === "lines") {
    return rawValue.split(/\r?\n/).map(value => value.trim()).filter(Boolean);
  }
  if (field.type === "paragraphs") {
    return rawValue.split(/\r?\n\s*\r?\n/).map(value => value.trim()).filter(Boolean);
  }
  return rawValue.trim();
}

function renderFormSection(key, section) {
  const form = document.createElement("form");
  form.className = "form-card";
  form.dataset.formSection = key;
  const grid = createElement("div", "form-grid");
  for (const field of section.fields) {
    grid.append(createField(field, content[field.key], `section-${key}`));
  }
  const actions = createElement("div", "form-actions");
  const submit = createElement("button", "button primary", "Save changes");
  submit.type = "submit";
  actions.append(submit);
  form.append(grid, actions);
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      for (const field of section.fields) {
        const input = form.querySelector(`[data-key="${field.key}"]`);
        content[field.key] = getFieldValue(field, input.value);
      }
      await saveContent(`${section.title} updated`);
    } catch {
      // saveContent shows the request error in the shared status area.
    } finally {
      button.disabled = false;
    }
  });
  return form;
}

function itemSummary(item, section) {
  if (section.collection === "skills") return item.icon || "Skill";
  if (section.collection === "projects") return `${item.description || ""}${item.image ? ` · ${item.image}` : ""}`;
  if (section.collection === "certifications") return `${item.description || ""}${item.provider ? ` · ${item.provider}` : ""}`;
  if (section.collection === "education") return `${item.school || ""}${item.period ? ` · ${item.period}` : ""}`;
  if (section.collection === "experience") return `${item.company || ""}${item.duration ? ` · ${item.duration}` : ""}`;
  return "";
}

async function moveCollectionItem(section, fromIndex, insertionIndex) {
  const items = content[section.collection];
  const toIndex = insertionIndex > fromIndex ? insertionIndex - 1 : insertionIndex;
  if (isReordering || fromIndex === toIndex || fromIndex < 0 || fromIndex >= items.length) return;

  const previousItems = [...items];
  const [item] = items.splice(fromIndex, 1);
  items.splice(toIndex, 0, item);
  isReordering = true;
  showStatus("Saving new item order…");
  try {
    await saveContent(`${section.title} order updated`);
    renderSection(activeSection);
  } catch {
    items.splice(0, items.length, ...previousItems);
  } finally {
    isReordering = false;
  }
}

function renderCollection(section) {
  const heading = createElement("div", "page-heading collection-heading");
  const intro = document.createElement("div");
  intro.append(
    createElement("h2", "section-title", `Manage ${section.title.toLowerCase()}`),
    createElement("p", "section-subtitle", `${section.description} Drag items by their handle to change their order.`)
  );
  const addButton = createElement("button", "button primary", "+  Add new");
  addButton.type = "button";
  addButton.addEventListener("click", () => openItemDialog(section, -1));
  heading.append(intro, addButton);

  const list = createElement("div", "item-grid");
  const items = content[section.collection];
  if (!items.length) {
    list.append(createElement("div", "empty-state", `No ${section.collection} added yet. Use Add new to create one.`));
  }
  items.forEach((item, index) => {
    const card = createElement("article", "item-card");
    const summary = createElement("div", "item-summary");
    if (section.collection === "projects" && item.image && isAllowedImageUrl(item.image)) {
      const image = document.createElement("img");
      image.src = item.image;
      image.alt = "";
      summary.append(image);
    }
    const title = item.title || item.name || item.degree || item.label || "Untitled";
    summary.append(createElement("h3", "", title), createElement("p", "", itemSummary(item, section)));
    const actions = createElement("div", "item-actions");
    const dragButton = createElement("button", "icon-button drag-handle", "⠿");
    dragButton.type = "button";
    dragButton.draggable = true;
    dragButton.title = "Drag to reorder";
    dragButton.setAttribute("aria-label", `Move ${title}. Use the up and down arrow keys to reorder.`);
    dragButton.addEventListener("keydown", event => {
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      event.preventDefault();
      const direction = event.key === "ArrowUp" ? -1 : 1;
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= content[section.collection].length) return;
      void moveCollectionItem(section, index, direction < 0 ? targetIndex : targetIndex + 1);
    });
    const editButton = createElement("button", "icon-button", "✎");
    editButton.type = "button";
    editButton.setAttribute("aria-label", `Edit ${title}`);
    editButton.addEventListener("click", () => openItemDialog(section, index));
    const deleteButton = createElement("button", "icon-button delete", "⌫");
    deleteButton.type = "button";
    deleteButton.setAttribute("aria-label", `Delete ${title}`);
    deleteButton.addEventListener("click", () => deleteItem(section, index));
    actions.append(dragButton, editButton, deleteButton);
    card.dataset.itemIndex = index;
    card.append(summary, actions);
    list.append(card);
  });
  let draggedIndex = null;
  list.addEventListener("dragstart", event => {
    if (isReordering) {
      event.preventDefault();
      return;
    }
    const handle = event.target.closest(".drag-handle");
    const card = handle?.closest(".item-card");
    if (!card) return;
    draggedIndex = Number(card.dataset.itemIndex);
    card.classList.add("is-dragging");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(draggedIndex));
  });
  list.addEventListener("dragover", event => {
    const card = event.target.closest(".item-card");
    if (draggedIndex === null || !card || Number(card.dataset.itemIndex) === draggedIndex) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    list.querySelectorAll(".drop-before, .drop-after").forEach(element => {
      element.classList.remove("drop-before", "drop-after");
    });
    const placement = event.clientY < card.getBoundingClientRect().top + card.offsetHeight / 2
      ? "drop-before"
      : "drop-after";
    card.classList.add(placement);
  });
  list.addEventListener("drop", event => {
    const card = event.target.closest(".item-card");
    if (draggedIndex === null || !card) return;
    event.preventDefault();
    const targetIndex = Number(card.dataset.itemIndex);
    const placement = event.clientY < card.getBoundingClientRect().top + card.offsetHeight / 2 ? 0 : 1;
    void moveCollectionItem(section, draggedIndex, targetIndex + placement);
    draggedIndex = null;
  });
  list.addEventListener("dragend", () => {
    draggedIndex = null;
    list.querySelectorAll(".is-dragging, .drop-before, .drop-after").forEach(element => {
      element.classList.remove("is-dragging", "drop-before", "drop-after");
    });
  });
  return [heading, list];
}

function renderSection(key) {
  activeSection = key;
  const section = sections[key];
  renderNavigation();
  sectionContent.replaceChildren();

  const heading = createElement("div", "page-heading");
  const intro = document.createElement("div");
  intro.append(
    createElement("p", "eyebrow", "CONTENT STUDIO"),
    createElement("h1", "", section.title),
    createElement("p", "page-description", section.description)
  );
  heading.append(intro);
  sectionContent.append(heading);

  if (section.collection) {
    sectionContent.append(...renderCollection(section));
    return;
  }

  sectionContent.append(
    createElement("h2", "section-title", `Edit ${section.title.toLowerCase()} content`),
    createElement("p", "section-subtitle", section.description),
    renderFormSection(key, section)
  );
}

function openItemDialog(section, index) {
  editingItemIndex = index;
  const isNew = index < 0;
  dialogTitle.textContent = `${isNew ? "Add" : "Edit"} ${section.itemTitle}`;
  dialogFields.replaceChildren();
  const item = isNew ? Object.fromEntries(section.fields.map(field => [field.key, field.type === "lines" ? [] : ""])) : content[section.collection][index];
  for (const field of section.fields) {
    dialogFields.append(createField(field, item[field.key], `dialog-${field.key}`));
  }
  dialog.dataset.collection = section.collection;
  dialog.dataset.section = activeSection;
  dialog.showModal();
}

dialogForm.addEventListener("submit", async event => {
  event.preventDefault();
  const section = sections[dialog.dataset.section];
  const item = {};
  for (const field of section.fields) {
    const input = dialogFields.querySelector(`[data-key="${field.key}"]`);
    item[field.key] = getFieldValue(field, input.value);
  }
  const button = dialogForm.querySelector('button[type="submit"]');
  button.disabled = true;
  if (editingItemIndex < 0) content[section.collection].push(item);
  else content[section.collection][editingItemIndex] = item;
  try {
    await saveContent(`${section.itemTitle[0].toUpperCase()}${section.itemTitle.slice(1)} saved`);
    dialog.close();
    renderSection(activeSection);
  } catch {
    if (editingItemIndex < 0) content[section.collection].pop();
  } finally {
    button.disabled = false;
  }
});

async function deleteItem(section, index) {
  const item = content[section.collection][index];
  const title = item.title || item.name || item.degree || item.label || section.itemTitle;
  if (!window.confirm(`Delete "${title}"? This change will be saved to your website.`)) return;
  const [removed] = content[section.collection].splice(index, 1);
  try {
    await saveContent(`${section.itemTitle[0].toUpperCase()}${section.itemTitle.slice(1)} deleted`);
    renderSection(activeSection);
  } catch {
    content[section.collection].splice(index, 0, removed);
  }
}

navigation.addEventListener("click", event => {
  const button = event.target.closest("[data-section]");
  if (button && sections[button.dataset.section]) renderSection(button.dataset.section);
});

document.querySelectorAll("[data-close-dialog]").forEach(button => {
  button.addEventListener("click", () => dialog.close());
});

async function loadContent() {
  showStatus("Loading saved content…");
  try {
    const result = await request("/api/admin");
    content = result.content;
    updateTimestamp(result.updatedAt);
    loginPanel.hidden = true;
    editorPanel.hidden = false;
    renderSection(activeSection);
    showStatus("All changes saved", "success");
  } catch (error) {
    if (error.message.includes("log in")) {
      editorPanel.hidden = true;
      loginPanel.hidden = false;
      passwordInput.focus();
      showStatus("");
      return;
    }
    showLoginError(error.message);
    showStatus(error.message, "error");
  }
}

loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  const button = loginForm.querySelector('button[type="submit"]');
  button.disabled = true;
  showLoginError("");
  try {
    await request("/api/admin", {
      method: "POST",
      body: JSON.stringify({ password: passwordInput.value })
    });
    passwordInput.value = "";
    await loadContent();
  } catch (error) {
    showLoginError(error.message);
  } finally {
    button.disabled = false;
  }
});

document.getElementById("logout-button").addEventListener("click", async () => {
  try {
    await request("/api/admin", { method: "DELETE" });
    content = null;
    editorPanel.hidden = true;
    loginPanel.hidden = false;
    showLoginError("You have been signed out.");
  } catch (error) {
    showStatus(error.message, "error");
  }
});

loadContent();
