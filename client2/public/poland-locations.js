(() => {
  if (window.__polandLocations) return;
  window.__polandLocations = true;
  const inputs = [...document.querySelectorAll("#location, #missing-location")];
  if (!inputs.length) return;

  const suggest = async (query, signal) => {
    const response = await fetch("/api/places?q=" + encodeURIComponent(query), { signal });
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data.places) ? data.places : [];
  };

  for (const input of inputs) {
    const host = input.closest(".location-control, .input-with-icon") || input.parentElement;
    host.classList.add("pl-location");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "false");
    const list = document.createElement("div");
    list.className = "pl-suggest";
    list.hidden = true;
    list.setAttribute("role", "listbox");
    const listId = (input.id || "location") + "-suggest";
    list.id = listId;
    input.setAttribute("aria-controls", listId);
    host.append(list);

    let timer = 0;
    let request = null;
    let items = [];
    let active = -1;

    const close = () => {
      list.hidden = true;
      input.setAttribute("aria-expanded", "false");
      active = -1;
    };
    const paint = () => {
      list.innerHTML =
        items
          .map(
            (item, index) =>
              `<button type="button" role="option" data-index="${index}" aria-selected="${index === active}"><strong>${item.title}</strong><small>${item.meta}</small></button>`,
          )
          .join("");
      list.hidden = !items.length;
      input.setAttribute("aria-expanded", String(!list.hidden));
    };
    const choose = (index) => {
      const item = items[index];
      if (!item) return;
      input.value = item.value;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      const form = input.form;
      if (form && form.id === "missing-filter") form.requestSubmit();
      close();
    };
    const search = () => {
      const query = input.value.trim();
      if (request) request.abort();
      if (query.length < 2) {
        items = [];
        close();
        return;
      }
      request = new AbortController();
      suggest(query, request.signal)
        .then((next) => {
          items = next;
          active = next.length ? 0 : -1;
          paint();
        })
        .catch((error) => {
          if (error.name !== "AbortError") close();
        });
    };

    input.addEventListener("input", () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(search, 250);
    });
    input.addEventListener("focus", () => {
      if (input.value.trim().length >= 2) search();
    });
    input.addEventListener("keydown", (event) => {
      if (list.hidden) return;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        active =
          event.key === "ArrowDown"
            ? Math.min(items.length - 1, active + 1)
            : Math.max(0, active - 1);
        paint();
      } else if (event.key === "Enter" && active >= 0) {
        event.preventDefault();
        choose(active);
      } else if (event.key === "Escape") {
        close();
      }
    });
    list.addEventListener("mousedown", (event) => {
      const button = event.target.closest("button[data-index]");
      if (!button) return;
      event.preventDefault();
      choose(Number(button.dataset.index));
    });
    document.addEventListener("click", (event) => {
      if (!host.contains(event.target)) close();
    });
  }
})();
