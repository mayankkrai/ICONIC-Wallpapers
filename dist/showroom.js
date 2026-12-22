const categoryLabels = {
  texture: "Textures",
  floral: "Floral & botanical",
  "3d": "3D & geometric",
  mural: "Murals & kids",
};
const contactNumber = "919266845485";
const pageParams = new URLSearchParams(window.location.search);

function whatsappUrl(message) {
  return `https://wa.me/${contactNumber}?text=${encodeURIComponent(message)}`;
}

function designReference(design) {
  return [`Catalogue PDF: ${design.pdf}`, `Design code: ${design.code}`];
}

function designEnquiry(design) {
  return whatsappUrl([
    "Hello Iconic Wallpapers, I’m interested in this wallpaper design.",
    ...designReference(design),
    `Design: ${design.title}`,
    `Design photo: ${new URL(design.image, "https://iconicdecorwallpaper.com/").href}`,
    "Could you share availability and pricing?",
  ].join("\n"));
}

function element(tag, text, className) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function designImage(design, alt = design.title) {
  const img = new Image();
  img.src = design.image;
  img.alt = alt;
  img.width = design.width;
  img.height = design.height;
  img.loading = "lazy";
  img.decoding = "async";
  return img;
}

const categoryPreview = document.querySelector("[data-catalogue-preview]");
if (categoryPreview) {
  for (const [category, label] of Object.entries(categoryLabels)) {
    const cover = catalogueDesigns.find((design) => design.category === category);
    if (!cover) continue;
    const link = element("a", null, "category-card");
    link.href = `designs.html?category=${category}`;
    link.append(designImage(cover, ""), element("span", label));
    categoryPreview.append(link);
  }
}

const catalogueGrid = document.querySelector("[data-catalogue-grid]");
if (catalogueGrid) initialiseCatalogue(catalogueGrid);

function initialiseCatalogue(grid) {
  const controls = document.querySelector("[data-catalogue-controls]");
  const search = document.querySelector("[data-design-search]");
  const results = document.querySelector("[data-catalogue-results]");
  const more = document.querySelector("[data-catalogue-more]");
  const dialog = document.querySelector(".catalogue-dialog");
  const tabs = Array.from(controls.querySelectorAll("[data-category]"));
  const pageSize = 16;
  const requested = pageParams.get("category");
  let selected = Object.hasOwn(categoryLabels, requested) ? requested : "all";
  let limit = pageSize;

  function showPreview(design) {
    const image = dialog.querySelector("[data-preview-image]");
    image.src = design.image;
    image.alt = design.title;
    dialog.querySelector("#catalogue-dialog-title").textContent = design.title;
    dialog.querySelector("[data-preview-category]").textContent = categoryLabels[design.category];
    dialog.querySelector("[data-preview-code]").textContent = design.code;
    dialog.querySelector("[data-preview-pdf]").textContent = design.pdf;
    dialog.querySelector("[data-preview-whatsapp]").href = designEnquiry(design);
    dialog.querySelector("[data-preview-form]").href = `index.html?design=${encodeURIComponent(design.id)}#visit`;
    dialog.showModal();
  }

  function card(design) {
    const article = element("article", null, "design-card");
    const photo = element("button", null, "design-photo");
    photo.type = "button";
    photo.setAttribute("aria-label", `Preview ${design.title}, design ${design.code}`);
    photo.append(designImage(design));
    photo.addEventListener("click", () => showPreview(design));

    const copy = element("div", null, "design-copy");
    const reference = element("p", `Design ${design.code}`, "design-code");
    const action = element("a", "Enquire on WhatsApp", "text-link");
    action.href = designEnquiry(design);
    action.target = "_blank";
    action.rel = "noopener noreferrer";
    action.setAttribute("aria-label", `Enquire on WhatsApp about ${design.title}, design ${design.code}`);
    copy.append(element("h3", design.title), reference, element("p", design.collection), action);
    article.append(photo, copy);
    return article;
  }

  function render() {
    for (const tab of tabs) tab.setAttribute("aria-pressed", String(tab.dataset.category === selected));
    const words = search.value.toLocaleLowerCase("en-IN").trim().split(/\s+/).filter(Boolean);
    const matches = catalogueDesigns.filter((design) => {
      const terms = `${design.code} ${design.collection} ${design.pdf} ${design.title} ${categoryLabels[design.category]}`.toLocaleLowerCase("en-IN");
      return (selected === "all" || design.category === selected) && words.every((word) => terms.includes(word));
    });
    const visible = matches.slice(0, limit);
    grid.replaceChildren(...visible.map(card));
    results.textContent = matches.length
      ? `Showing ${visible.length} of ${matches.length} ${matches.length === 1 ? "design" : "designs"}`
      : "No designs found. Try another search or style.";
    more.hidden = visible.length === matches.length;
  }

  controls.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-category]");
    if (!tab) return;
    selected = tab.dataset.category;
    limit = pageSize;
    render();
  });
  search.addEventListener("input", () => {
    limit = pageSize;
    render();
  });
  more.addEventListener("click", () => {
    const previousCount = grid.children.length;
    limit += pageSize;
    render();
    grid.children[previousCount]?.querySelector("button").focus();
  });
  controls.hidden = false;
  render();
}

const enquiryForm = document.querySelector("#showroom-enquiry");
if (enquiryForm) initialiseEnquiry(enquiryForm);

function initialiseEnquiry(form) {
  const selection = document.querySelector("#enquiry-design");
  const name = document.querySelector("#enquiry-name");
  const phone = document.querySelector("#enquiry-phone");
  const room = document.querySelector("#enquiry-room");
  const details = document.querySelector("#enquiry-details");
  let design = catalogueDesigns.find((entry) => entry.id === pageParams.get("design"));
  if (design) {
    selection.querySelector("span").textContent = `${design.code} · ${design.pdf}`;
    selection.hidden = false;
  }
  selection.querySelector("button").addEventListener("click", () => {
    design = undefined;
    const url = new URL(window.location.href);
    url.searchParams.delete("design");
    history.replaceState(null, "", url);
    selection.hidden = true;
    name.focus();
  });
  for (const field of [name, phone]) field.addEventListener("input", () => field.setCustomValidity(""));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    name.setCustomValidity(name.value.trim() ? "" : "Enter your name.");
    const digits = phone.value.replace(/\D/g, "");
    const validPhone = /^[+\d() .-]+$/.test(phone.value) && digits.length >= 7 && digits.length <= 15;
    phone.setCustomValidity(validPhone ? "" : "Enter a valid phone number.");
    if (!form.reportValidity()) return;
    const message = [
      "Hello Iconic Wallpapers, I’d like to enquire about wallpaper.",
      `Name: ${name.value.trim()}`,
      `Phone: ${phone.value.trim()}`,
      ...(room.value ? [`Room / space: ${room.value}`] : []),
      ...(design ? designReference(design) : []),
      ...(details.value.trim() ? [`Wall measurements / message: ${details.value.trim()}`] : []),
    ].join("\n");
    window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
  });
  form.hidden = false;
}
