(() => {
  const tips = document.querySelectorAll(".tech-tip[data-tip]");
  const header = document.querySelector(".site-header");
  const margin = 20;
  const maxWidth = 320;

  function align(element) {
    const rect = element.getBoundingClientRect();
    const viewport = document.documentElement.clientWidth;
    const width = Math.min(maxWidth, viewport - margin * 2);
    const left = Math.min(rect.left, viewport - width - margin);
    element.style.setProperty("--tip-offset", `${left - rect.left}px`);
    element.classList.toggle("tip-below", rect.top < header.offsetHeight + 132);
  }

  tips.forEach((element) => {
    element.addEventListener("pointerenter", () => align(element));
    element.addEventListener("focus", () => align(element));
  });
})();
