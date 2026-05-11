const sortBtn = document.getElementById("sortBtn");
const sortMenu = document.getElementById("sortMenu");
const sortLabel = document.getElementById("sortLabel");
const cardsContainer = document.getElementById("cards");
const filterButtons = document.querySelectorAll(".chip");
const viewButtons = document.querySelectorAll(".view-btn");
const homeCount = document.getElementById("homeCount");
const toast = document.getElementById("toast");
let currentFilter = "liked";
let selectedAgent = null;
let selectedCalendly = null;
let selectedTime = null;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2400);
}

function goToPage(pageId) {
  document.querySelectorAll(".page").forEach((page) => page.classList.remove("active-page"));
  document.getElementById(pageId).classList.add("active-page");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function sortCards(sortType) {
  const cards = Array.from(document.querySelectorAll(".home-card"));
  cards.sort((a, b) => {
    const valueA = Number(a.dataset[sortType]);
    const valueB = Number(b.dataset[sortType]);
    if (sortType === "date") return valueA - valueB;
    if (sortType === "price") return valueA - valueB;
    return valueB - valueA;
  });
  cards.forEach((card) => cardsContainer.appendChild(card));
  applyFilter(currentFilter);
}

function applyFilter(filter) {
  currentFilter = filter;
  let visibleCount = 0;
  document.querySelectorAll(".home-card").forEach((card) => {
    const tags = card.dataset.tags.split(" ");
    const shouldShow = filter === "all" || tags.includes(filter);
    card.classList.toggle("hidden", !shouldShow);
    if (shouldShow) visibleCount += 1;
  });
  homeCount.textContent = visibleCount;
}

sortBtn.addEventListener("click", () => {
  sortMenu.classList.toggle("open");
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".sort-wrap")) sortMenu.classList.remove("open");
});

sortMenu.querySelectorAll("button").forEach((button) => {
  button.addEventListener("click", () => {
    const sortType = button.dataset.sort;
    sortLabel.textContent = button.textContent.replace("✓", "").trim();
    sortCards(sortType);
    sortMenu.classList.remove("open");
    sortMenu.querySelectorAll("button").forEach((item) => {
      item.textContent = item.textContent.replace("✓", "").trim();
    });
    button.textContent = `✓ ${sortLabel.textContent}`;
  });
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    applyFilter(button.dataset.filter);
  });
});

viewButtons.forEach((button) => {
  button.addEventListener("click", () => {
    viewButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    cardsContainer.classList.toggle("list", button.dataset.view === "list");
  });
});

document.querySelectorAll("[data-url]").forEach((button) => {
  button.addEventListener("click", () => {
    window.location.href = button.dataset.url;
  });
});

document.querySelectorAll("[data-page]").forEach((button) => {
  button.addEventListener("click", () => goToPage(button.dataset.page));
});

document.querySelectorAll("[data-action='download']").forEach((button) => {
  button.addEventListener("click", () => {
    const visibleCards = Array.from(document.querySelectorAll(".home-card:not(.hidden)"));
    const summary = visibleCards.map((card) => {
      const price = card.querySelector("h3").textContent.trim();
      const address = card.querySelector(".address").textContent.trim();
      const note = card.querySelector(".note-box p").textContent.trim();
      return `${price}\n${address}\nNote: ${note}`;
    }).join("\n\n");
    const blob = new Blob([`254 Realty Group - Final Tour Summary\n\n${summary}`], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "254-final-tour-summary.txt";
    link.click();
    URL.revokeObjectURL(url);
    showToast("Summary downloaded");
  });
});

document.querySelectorAll("[data-action='favorite']").forEach((button) => {
  button.addEventListener("click", () => {
    button.classList.toggle("active");
    button.textContent = button.classList.contains("active") ? "♥" : "♡";
    showToast("Favorite updated");
  });
});

document.querySelectorAll("[data-note-image]").forEach((button) => {
  button.addEventListener("click", () => {
    document.getElementById("largeNoteImage").src = button.dataset.noteImage;
    document.getElementById("noteModal").classList.add("active");
  });
});

document.querySelectorAll("[data-edit-note]").forEach((button) => {
  button.addEventListener("click", () => {
    document.getElementById("editNoteProperty").textContent = `Editing notes for ${button.dataset.editNote}`;
    document.getElementById("editModal").classList.add("active");
  });
});

document.querySelectorAll("[data-close-modal]").forEach((button) => {
  button.addEventListener("click", () => {
    button.closest(".modal").classList.remove("active");
  });
});

document.getElementById("saveNoteBtn").addEventListener("click", () => {
  document.getElementById("editModal").classList.remove("active");
  showToast("Note saved");
});

document.querySelectorAll("[data-agent]").forEach((button) => {
  button.addEventListener("click", () => {
    selectedAgent = button.dataset.agent;
    selectedCalendly = button.dataset.calendly;
    selectedTime = null;
    document.getElementById("bookingTitle").textContent = `Book with ${selectedAgent}`;
    document.getElementById("bookingMeta").textContent = "Choose a preferred time window below or open the agent Calendly link.";
    document.getElementById("timeGrid").innerHTML = ["Tue 10:00 AM", "Tue 2:00 PM", "Wed 11:30 AM", "Thu 4:00 PM", "Fri 9:30 AM", "Fri 1:00 PM", "Sat 10:30 AM", "Sat 3:00 PM"]
      .map((time) => `<button class="time-slot" data-time="${time}">${time}</button>`).join("");
    document.getElementById("bookingPanel").classList.add("active");
    document.getElementById("bookingPanel").scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

document.getElementById("timeGrid").addEventListener("click", (event) => {
  if (!event.target.matches("[data-time]")) return;
  document.querySelectorAll("[data-time]").forEach((button) => button.classList.remove("selected"));
  event.target.classList.add("selected");
  selectedTime = event.target.dataset.time;
});

document.getElementById("openCalendly").addEventListener("click", () => {
  if (!selectedAgent) return showToast("Please select an agent first");
  window.open(selectedCalendly, "_blank");
});

document.getElementById("sendTourRequest").addEventListener("click", () => {
  if (!selectedAgent) return showToast("Please select an agent first");
  if (!selectedTime) return showToast("Please select a time window");
  const clientName = document.getElementById("clientName").value || "Client";
  showToast(`Tour request sent for ${clientName} with ${selectedAgent}`);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    document.querySelectorAll(".modal.active").forEach((modal) => modal.classList.remove("active"));
  }
});

applyFilter("liked");
