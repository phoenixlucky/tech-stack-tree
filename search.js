(() => {
  const trigger = document.querySelector(".search-trigger");
  if (!trigger || !window.HTMLDialogElement) return;

  const dialog = document.createElement("dialog");
  dialog.className = "search-dialog";
  dialog.setAttribute("aria-label", "搜索本页");
  dialog.innerHTML = `
    <form class="search-bar" method="dialog">
      <input type="search" placeholder="搜索本页的标题、技术或说明" aria-label="搜索本页" autofocus>
      <button type="button">关闭</button>
    </form>
    <div class="search-results"></div>`;
  document.body.append(dialog);
  const input = dialog.querySelector("input");
  const results = dialog.querySelector(".search-results");
  trigger.hidden = false;
  if (/Mac/.test(navigator.platform)) trigger.querySelector("kbd").textContent = "⌘ K";

  const entries = Array.from(
    document.querySelectorAll("main :is(h2, h3, h4, [data-tip], .flow-step):not([data-tip] :is(h3, h4))"),
    node => {
      const title = node.querySelector("h3, h4")?.textContent ||
        node.dataset.packageName || node.textContent;
      const label = title.trim().replace(/\s+/g, " ");
      const description = node.dataset.tip || "";
      return { node, label, description, text: (label + " " + description).toLowerCase() };
    }
  );

  function jump(node) {
    dialog.close();
    node.closest("details")?.setAttribute("open", "");
    if (!node.hasAttribute("tabindex")) node.tabIndex = -1;
    node.focus({ preventScroll: true });
    node.scrollIntoView({ block: "center" });
    node.classList.add("search-hit");
    setTimeout(() => node.classList.remove("search-hit"), 2400);
  }

  function render() {
    const query = input.value.trim().toLowerCase();
    const matches = query
      ? entries.filter(entry => entry.text.includes(query))
        .sort((a, b) => a.text.indexOf(query) - b.text.indexOf(query))
      : entries.filter(entry => entry.node.matches("h2"));
    results.replaceChildren();
    for (const { node, label, description } of matches) {
      const button = document.createElement("button");
      button.textContent = label;
      if (description) {
        const detail = document.createElement("small");
        detail.textContent = description;
        button.append(detail);
      }
      button.addEventListener("click", () => jump(node));
      results.append(button);
    }
    if (!matches.length) results.innerHTML = "<p>没有匹配的条目，试试其他关键词</p>";
    results.scrollTop = 0;
  }

  function openSearch() {
    input.value = "";
    render();
    dialog.showModal();
  }

  trigger.addEventListener("click", openSearch);
  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  input.addEventListener("input", render);
  dialog.querySelector("form").addEventListener("submit", event => {
    event.preventDefault();
    results.querySelector("button")?.click();
  });
  document.addEventListener("keydown", event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (!dialog.open) openSearch();
      else input.select();
    }
  });
})();

// Keep the active page visible when the header navigation becomes scrollable.
(() => {
  const nav = document.querySelector(".header-nav");
  const current = nav?.querySelector('[aria-current="page"]');
  if (!current) return;

  function centerCurrentPage() {
    if (nav.scrollWidth <= nav.clientWidth) return;
    const item = current.getBoundingClientRect();
    nav.scrollLeft += item.left - nav.getBoundingClientRect().left + (item.width - nav.clientWidth) / 2;
  }

  centerCurrentPage();
  window.addEventListener("resize", centerCurrentPage);
})();
