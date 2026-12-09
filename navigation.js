"use strict";
(() => {
  const bar = document.getElementById("sitebar");
  const main = document.getElementById("main-content");
  const readout = document.getElementById("reading-path");
  if (!bar || !main || !readout) return;
  const mobile = document.getElementById("mobile-toc");
  const links = Array.from(document.querySelectorAll(".toc-nav a[data-section]"));
  const entries = new Map();
  links.forEach(link => {
    const id = link.dataset.section;
    const target = document.getElementById(id);
    if (!target || entries.has(id)) return;
    entries.set(id, {id, target, label: link.textContent.trim(), parent: link.dataset.parent || ""});
  });
  const ordered = [...entries.values()].sort((a,b) => a.target === b.target ? 0 : a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  let current = "", scheduled = false;
  function setBarHeight() {
    document.body.style.setProperty("--sitebar-height", Math.ceil(bar.getBoundingClientRect().height) + "px");
  }
  function show(entry) {
    if (!entry || entry.id === current) return;
    current = entry.id;
    links.forEach(link => {
      if (link.dataset.section === entry.id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
      link.classList.toggle("is-parent", !!entry.parent && link.dataset.section === entry.parent);
    });
    const parent = entries.get(entry.parent);
    const path = [bar.dataset.page, parent && parent.label, entry.label].filter(Boolean).join(" › ");
    readout.textContent = path;
    // Keep the active chapter visible within the sidebar, without scrolling the document.
    const sidebar = document.querySelector(".page-sidebar");
    const active = sidebar && sidebar.querySelector('[aria-current="location"]');
    if (active && sidebar.clientHeight) {
      const a = active.getBoundingClientRect(), b = sidebar.getBoundingClientRect();
      if (a.top < b.top + 10) sidebar.scrollTop -= b.top + 10 - a.top;
      else if (a.bottom > b.bottom - 10) sidebar.scrollTop += a.bottom - b.bottom + 10;
    }
  }
  function update() {
    scheduled = false;
    const threshold = bar.getBoundingClientRect().bottom + 35;
    let active = ordered[0];
    for (const entry of ordered) {
      if (entry.target.getBoundingClientRect().top <= threshold) active = entry;
      else break;
    }
    // A final heading may not reach the top on a short final section.
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8) active = ordered[ordered.length - 1];
    show(active);
  }
  function requestUpdate() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(update); }
  }
  function fromHash() {
    let target;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (_) {}
    if (target) {
      // Links to a subsection belong to their closest listed ancestor.
      let item = target;
      while (item && !entries.has(item.id)) item = item.parentElement;
      if (item) show(entries.get(item.id));
    }
    requestUpdate();
  }
  if (mobile) {
    mobile.addEventListener("click", event => {
      if (event.target.closest("a[href^='#']")) mobile.open = false;
    });
    document.addEventListener("click", event => {
      if (mobile.open && !mobile.contains(event.target)) mobile.open = false;
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && mobile.open) { mobile.open = false; mobile.querySelector("summary").focus(); }
    });
  }
  setBarHeight();
  if ("ResizeObserver" in window) new ResizeObserver(() => { setBarHeight(); requestUpdate(); }).observe(bar);
  window.addEventListener("resize", () => { setBarHeight(); requestUpdate(); });
  window.addEventListener("scroll", requestUpdate, {passive:true});
  window.addEventListener("hashchange", fromHash);
  window.addEventListener("load", requestUpdate);
  fromHash();
})();
