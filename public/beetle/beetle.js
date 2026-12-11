(() => {
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const photoCards = Array.from(document.querySelectorAll("#photoGrid .photo-card"));

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      photoCards.forEach((card) => {
        const match = cat === "all" || card.dataset.category === cat;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  // Collect lightbox items by group (gallery vs receipts)
  const groups = { gallery: [], receipts: [] };
  document.querySelectorAll("#photoGrid .photo-card").forEach((card) => {
    const img = card.querySelector("img");
    const cap = card.querySelector("figcaption");
    if (img) groups.gallery.push({ src: img.src, alt: img.alt, caption: cap ? cap.textContent : img.alt });
  });
  document.querySelectorAll(".receipt-card").forEach((card) => {
    const img = card.querySelector("img");
    const cap = card.querySelector("figcaption");
    if (img) groups.receipts.push({ src: img.src, alt: img.alt, caption: cap ? cap.textContent : img.alt });
  });

  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightboxImg");
  const lbCap = document.getElementById("lightboxCaption");
  const lbCounter = document.getElementById("lightboxCounter");
  const lbClose = document.getElementById("lbClose");
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");

  let activeGroup = "gallery";
  let activeIndex = 0;
  let touchStartX = 0;

  function renderLightbox() {
    const items = groups[activeGroup];
    if (!items || !items.length) return;
    activeIndex = (activeIndex + items.length) % items.length;
    const item = items[activeIndex];
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbCap.textContent = item.caption;
    lbCounter.textContent = `${activeIndex + 1} / ${items.length}`;
  }

  function openLightbox(group, index) {
    activeGroup = group;
    activeIndex = Number(index) || 0;
    renderLightbox();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-lightbox-group]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openLightbox(trigger.dataset.lightboxGroup, trigger.dataset.lightboxIndex);
    });
  });

  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", () => { activeIndex -= 1; renderLightbox(); });
  lbNext.addEventListener("click", () => { activeIndex += 1; renderLightbox(); });
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") { activeIndex -= 1; renderLightbox(); }
    if (e.key === "ArrowRight") { activeIndex += 1; renderLightbox(); }
  });

  lightbox.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  lightbox.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 45) {
      activeIndex += dx < 0 ? 1 : -1;
      renderLightbox();
    }
  }, { passive: true });
})();
