(() => {
  const data = window.DEMO_DATA;
  const siteFilter = document.getElementById("siteFilter");
  const sectorFilter = document.getElementById("sectorFilter");

  function selectedRows() {
    return data.rows.filter((row) =>
      (siteFilter.value === "all" || row.site === siteFilter.value) &&
      (sectorFilter.value === "all" || row.sector === sectorFilter.value)
    );
  }

  function renderMetrics(rows) {
    const expected = rows.length;
    const submitted = rows.filter((row) => row.submitted).length;
    const weekly = rows.reduce((sum, row) => sum + row.week, 0);
    const achieved = rows.reduce((sum, row) => sum + row.achieved, 0);
    const target = rows.reduce((sum, row) => sum + row.target, 0);
    const flags = rows.reduce((sum, row) => sum + row.flags, 0);
    const completeness = expected ? Math.round((submitted / expected) * 100) : 0;
    const progress = target ? Math.round((achieved / target) * 100) : 0;
    const cards = [
      ["Reporting completeness", `${completeness}%`, `${submitted} of ${expected} sample reports`, "✓"],
      ["Activities this week", weekly.toLocaleString(), "Synthetic weekly total", "↗"],
      ["Target progress", `${progress}%`, `${achieved} of ${target} sample units`, "◎"],
      ["Data quality flags", flags.toLocaleString(), "Example items for review", "!" ]
    ];
    document.getElementById("metrics").innerHTML = cards.map(([label, value, caption, mark]) => `
      <article class="metric-card">
        <span class="metric-mark" aria-hidden="true">${mark}</span>
        <p class="metric-label">${label}</p>
        <p class="metric-value">${value}</p>
        <p class="metric-caption">${caption}</p>
      </article>`).join("");
  }

  function renderTrend() {
    const max = Math.max(...data.weeks.map((week) => week.value), 1);
    document.getElementById("trendChart").innerHTML = data.weeks.map((week) => {
      const height = Math.max(6, Math.round((week.value / max) * 100));
      return `<div class="bar-group"><span class="bar-value">${week.value}</span><div class="bar" style="height:${height}%"></div><span class="bar-label">${week.label}</span></div>`;
    }).join("");
  }

  function renderQuality(rows) {
    const flags = rows.reduce((sum, row) => sum + row.flags, 0);
    const missing = rows.filter((row) => !row.submitted).length;
    const items = [
      ["Missing report submissions", missing],
      ["Records flagged for review", flags],
      ["Example checks in this view", data.checks.length]
    ];
    document.getElementById("qualityCount").textContent = String(missing + flags);
    document.getElementById("qualityList").innerHTML = items.map(([label, count]) =>
      `<div class="quality-item"><span>${label}</span><strong>${count}</strong></div>`
    ).join("");
  }

  function renderTable(rows) {
    document.getElementById("rowCount").textContent = `${rows.length} rows`;
    const body = document.getElementById("indicatorRows");
    if (!rows.length) {
      body.innerHTML = '<tr><td colspan="6" class="empty-row">No synthetic records match these filters.</td></tr>';
      return;
    }
    body.innerHTML = rows.map((row) => {
      const progress = Math.min(100, Math.round((row.achieved / row.target) * 100));
      const statusClass = row.status === "Review" ? "status review" : "status";
      return `<tr>
        <td>${row.site}</td><td>${row.sector}</td><td>${row.measure}</td>
        <td>${row.week}</td>
        <td><div class="progress-cell"><span>${progress}%</span><span class="progress-track"><span class="progress-fill" style="display:block;width:${progress}%"></span></span></div></td>
        <td><span class="${statusClass}">${row.status}</span></td>
      </tr>`;
    }).join("");
  }

  function render() {
    const rows = selectedRows();
    renderMetrics(rows);
    renderTrend();
    renderQuality(rows);
    renderTable(rows);
  }

  siteFilter.addEventListener("change", render);
  sectorFilter.addEventListener("change", render);
  render();
})();
