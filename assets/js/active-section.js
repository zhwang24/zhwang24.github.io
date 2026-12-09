(() => {
  const navigation = document.getElementById("site-nav");
  const masthead = navigation?.closest(".masthead");
  if (!masthead) return;

  const sections = Array.from(navigation.querySelectorAll("a[href*='#']"))
    .filter(link => link.origin === location.origin && link.pathname === location.pathname)
    .map(link => ({ link, target: document.getElementById(link.hash.slice(1)) }))
    .filter(section => section.target);
  if (!sections.length) return;

  const scroller = document.scrollingElement;
  let currentLink;
  let selectedSection;
  let frame = 0;

  function markCurrent(section) {
    if (currentLink === section.link) return;
    currentLink?.removeAttribute("aria-current");
    currentLink = section.link;
    currentLink.setAttribute("aria-current", "location");
  }

  function updateSection() {
    frame = 0;
    const headerBottom = masthead.getBoundingClientRect().bottom;
    const readingLine = headerBottom + 32;
    let section = sections[0];

    for (const candidate of sections) {
      if (candidate.target.getBoundingClientRect().top <= readingLine) {
        section = candidate;
      }
    }

    const maxScroll = scroller.scrollHeight - scroller.clientHeight;
    if (maxScroll <= 0) {
      section = selectedSection || section;
    } else if (scroller.scrollTop >= maxScroll - 2) {
      // Several final sections can share the same scroll position on tall screens.
      const selectedTop = selectedSection?.target.getBoundingClientRect().top;
      section = selectedTop >= headerBottom && selectedTop < scroller.clientHeight
        ? selectedSection
        : sections[sections.length - 1];
    }
    markCurrent(section);
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(updateSection);
  }

  function selectHash() {
    selectedSection = sections.find(section => section.link.hash === location.hash);
    if (selectedSection) markCurrent(selectedSection);
    scheduleUpdate();
  }

  navigation.addEventListener("click", event => {
    if (event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target.closest("a");
    const section = sections.find(candidate => candidate.link === link);
    if (!section) return;
    selectedSection = section;
    markCurrent(section);
  });

  function clearSelection() {
    selectedSection = undefined;
  }

  window.addEventListener("wheel", clearSelection, { passive: true });
  window.addEventListener("touchmove", clearSelection, { passive: true });
  window.addEventListener("pointerdown", clearSelection, { passive: true });
  window.addEventListener("keydown", event => {
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) {
      clearSelection();
    }
  });
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  window.addEventListener("load", scheduleUpdate);
  window.addEventListener("hashchange", selectHash);
  selectHash();
})();
