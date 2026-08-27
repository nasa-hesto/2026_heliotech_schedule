(function () {
  "use strict";

  const data = window.HELIOTECH_SCHEDULE;
  const isPosters = document.body.dataset.view === "posters";
  const agenda = document.getElementById("agenda");

  const dayNumber = Number(document.body.dataset.day || 1);
  const period = document.body.dataset.period === "pm" ? "pm" : "am";
  const day = data.days.find((item) => item.number === dayNumber) || data.days[0];
  const rows = isPosters ? [] : day.periods[period];
  const posters = data.posters || [];

  function pageHref(number, part) {
    return number === 1 && part === "am" ? "index.html" : `day${number}-${part}.html`;
  }

  function renderNav() {
    const dayLinks = data.days.map((item) => {
      const active = !isPosters && item.number === day.number;
      const href = isPosters ? pageHref(item.number, "am") : pageHref(item.number, period);
      return `<a href="${href}" ${active ? 'aria-current="page"' : ""}>
        <small>${item.weekday.slice(0, 3)}</small><b>${item.number}</b>
      </a>`;
    }).join("");
    const postersLink = `<a class="nav-posters" href="posters.html" ${isPosters ? 'aria-current="page"' : ""}>
      <small>Board</small><b>P</b>
    </a>`;
    document.getElementById("day-nav").innerHTML = dayLinks + postersLink;

    const periodNav = document.getElementById("period-nav");
    periodNav.innerHTML = isPosters ? "" : ["am", "pm"].map((part) =>
      `<a href="${pageHref(day.number, part)}" ${part === period ? 'aria-current="page"' : ""}>${part === "am" ? "Morning" : "Afternoon"}</a>`
    ).join("");
  }

  function renderAgenda() {
    let lastSession = "";
    agenda.innerHTML = rows.map((row) => {
      const header = row.session !== lastSession && row.kind !== "break"
        ? `<h2 class="session-label"><span>${row.session}</span></h2>` : "";
      if (row.kind !== "break") lastSession = row.session;
      const speaker = [row.speaker, row.institution].filter(Boolean).join(" · ");
      const startMinutes = toMinutes(row.start);
      const endMinutes = toMinutes(row.end);
      return `${header}<article class="agenda-item ${row.kind}" data-start="${startMinutes}" data-end="${endMinutes}">
        <time datetime="${day.isoDate}T${row.start.padStart(5, "0")}:00">${formatTime(row.start)}</time>
        <div class="entry-copy">
          <h3>${escapeHtml(row.title)}<span class="now-label">Now</span></h3>
          ${speaker ? `<p title="${escapeHtml(speaker)}">${escapeHtml(speaker)}</p>` : ""}
        </div>
        <span class="duration">${formatTime(row.end)}</span>
      </article>`;
    }).join("");
    fitAgenda(rows.length);
  }

  function renderPosters() {
    agenda.classList.add("posters");
    agenda.innerHTML = posters.map((poster) =>
      `<article class="poster-item">
        <span class="poster-number">${escapeHtml(String(poster.number))}</span>
        <div class="entry-copy">
          <h3>${escapeHtml(poster.title)}</h3>
          ${poster.author ? `<p title="${escapeHtml(poster.author)}">${escapeHtml(poster.author)}</p>` : ""}
        </div>
      </article>`
    ).join("");
    fitAgenda(posters.length, 0.5);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"]/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
  }

  function toMinutes(value) {
    const [hour, minute] = value.split(":").map(Number);
    return hour * 60 + minute;
  }

  function formatTime(value) {
    if (!value || !value.includes(":")) return "";
    const [hour, minute] = value.split(":").map(Number);
    if (Number.isNaN(hour) || Number.isNaN(minute)) return "";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${String(minute).padStart(2, "0")}`;
  }

  function tick() {
    const now = new Date();
    document.getElementById("clock").textContent = now.toLocaleTimeString([], {
      hour: "numeric", minute: "2-digit"
    });
    if (isPosters) return;
    document.querySelectorAll(".agenda-item.is-now").forEach((el) => el.classList.remove("is-now"));
    const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    if (iso !== day.isoDate) return;
    const minutes = now.getHours() * 60 + now.getMinutes();
    const current = [...document.querySelectorAll(".agenda-item")].find((el) =>
      minutes >= Number(el.dataset.start) && minutes < Number(el.dataset.end)
    );
    if (current) current.classList.add("is-now");
  }

  function fitStage() {
    const stage = document.querySelector(".stage");
    if (window.innerWidth < 720) {
      stage.style.transform = "none";
      return;
    }
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
  }

  function fitAgenda(count, minScale) {
    if (count === undefined) count = rows.length;
    if (minScale === undefined) minScale = 0.68;
    if (window.innerWidth < 720) {
      agenda.style.setProperty("--agenda-scale", "1");
      return;
    }
    let scale = count > 24 ? 0.82 : count > 15 ? 0.9 : 1;
    agenda.style.setProperty("--agenda-scale", scale);
    let guard = 0;
    while ((agenda.scrollHeight > agenda.clientHeight + 2 || agenda.scrollWidth > agenda.clientWidth + 2) && scale > minScale && guard < 40) {
      scale -= 0.02;
      agenda.style.setProperty("--agenda-scale", scale.toFixed(2));
      guard += 1;
    }
  }

  function refit() {
    fitStage();
    if (isPosters) fitAgenda(posters.length, 0.5); else fitAgenda();
  }

  function init() {
    renderNav();
    if (isPosters) {
      document.getElementById("day-number").textContent = "P";
      document.getElementById("weekday").textContent = "Poster Session";
      document.getElementById("date-label").textContent = "Posters";
      document.getElementById("period-label").textContent = `${posters.length} boards`;
      renderPosters();
    } else {
      document.getElementById("day-number").textContent = day.number;
      document.getElementById("weekday").textContent = `${day.weekday} · ${period === "am" ? "Morning program" : "Afternoon program"}`;
      document.getElementById("date-label").textContent = day.displayDate;
      document.getElementById("period-label").textContent = period.toUpperCase();
      renderAgenda();
    }
    fitStage();
    tick();
    document.fonts?.ready.then(refit);
  }

  window.addEventListener("resize", refit);
  setInterval(tick, 30000);
  init();
})();
