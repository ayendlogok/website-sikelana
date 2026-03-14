document.addEventListener("DOMContentLoaded", async () => {
  const stats = window.dashboardHandler
    ? await window.dashboardHandler.getStats()
    : {
        summary: { rataRata: 0, layakTinggi: 0, layakSedang: 0 },
        kecamatanData: { labels: [], scores: [] },
        genderData: { labels: [], percentages: [] },
      };
  const elRata = document.getElementById("stat-rata-rata");
  const elTinggi = document.getElementById("stat-tinggi");
  const elSedang = document.getElementById("stat-sedang");
  if (elRata) elRata.textContent = stats.summary.rataRata;
  if (elTinggi) elTinggi.textContent = stats.summary.layakTinggi + "%";
  if (elSedang) elSedang.textContent = stats.summary.layakSedang + "%";
  const ctxKecamatan = document
    .getElementById("kecamatanChart")
    ?.getContext("2d");
  if (ctxKecamatan) {
    new Chart(ctxKecamatan, {
      type: "bar",
      data: {
        labels: stats.kecamatanData.labels,
        datasets: [
          {
            label: "Skor Pencapaian",
            data: stats.kecamatanData.scores,
            backgroundColor: "#3b82f6",
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { display: true, color: "#f1f5f9" },
            ticks: { font: { size: 10 } },
          },
          x: {
            grid: { display: false },
            ticks: { font: { size: 10 } },
          },
        },
      },
    });
  }
  const ctxGender = document.getElementById("genderChart")?.getContext("2d");
  if (ctxGender) {
    new Chart(ctxGender, {
      type: "doughnut",
      data: {
        labels: stats.genderData.labels,
        datasets: [
          {
            data: stats.genderData.percentages,
            backgroundColor: ["#3b82f6", "#fbbf24", "#10b981", "#f472b6"],
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "bottom" },
        },
        cutout: "70%",
      },
    });
  }
});
