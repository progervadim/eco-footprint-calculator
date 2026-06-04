const FACTORS = {
  petrolKgPerLiter: 2.31,
  evKgPerKm: 0.07,
  motorcycleKgPerKm: 0.11,
  busKgPerKm: 0.089,
  trainKgPerKm: 0.041,
  metroKgPerKm: 0.035,
  bikeKgPerKm: 0,
  walkKgPerKm: 0,
  electricityKgPerKwh: 0.475,
  electronicsKgPerUsd: 0.45
};

const LEVELS = {
  flights: {
    none: 0,
    low: 250,
    medium: 900,
    high: 2100,
    veryHigh: 4200
  },
  diet: {
    vegan: 1000,
    vegetarian: 1400,
    mixed: 2200,
    highMeat: 3200
  },
  foodWaste: {
    low: 80,
    medium: 180,
    high: 360
  },
  electricityKwh: {
    low: 120,
    average: 250,
    high: 450,
    veryHigh: 700
  },
  plastic: {
    low: 45,
    medium: 110,
    high: 220
  }
};

const COLORS = ["#70f2a4", "#5ad7ff", "#ffd166", "#ff8fab", "#b8a1ff"];
const CATEGORY_ORDER = ["Transport", "Food", "Electricity", "Electronics", "Plastic"];

const form = document.querySelector("#footprintForm");
const totalFootprint = document.querySelector("#totalFootprint");
const impactLevel = document.querySelector("#impactLevel");
const audienceMessage = document.querySelector("#audienceMessage");
const largestCategory = document.querySelector("#largestCategory");
const chartCanvas = document.querySelector("#footprintChart");
const chartLegend = document.querySelector("#chartLegend");
const breakdown = document.querySelector("#categoryBreakdown");
const recommendationsList = document.querySelector("#recommendations");

function getNumber(id) {
  const value = Number(document.querySelector(`#${id}`).value);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

function getSelect(id) {
  return document.querySelector(`#${id}`).value;
}

function annualizeWeekly(value) {
  return value * 52;
}

function calculateTransport() {
  const carKmYear = annualizeWeekly(getNumber("carKm"));
  const fuelUse = getNumber("carFuel");
  const car = carKmYear * (fuelUse / 100) * FACTORS.petrolKgPerLiter;

  const ev = annualizeWeekly(getNumber("evKm")) * FACTORS.evKgPerKm;
  const motorcycle = annualizeWeekly(getNumber("motorcycleKm")) * FACTORS.motorcycleKgPerKm;
  const bus = annualizeWeekly(getNumber("busKm")) * FACTORS.busKgPerKm;
  const train = annualizeWeekly(getNumber("trainKm")) * FACTORS.trainKgPerKm;
  const metro = annualizeWeekly(getNumber("metroKm")) * FACTORS.metroKgPerKm;
  const bike = annualizeWeekly(getNumber("bikeKm")) * FACTORS.bikeKgPerKm;
  const walk = annualizeWeekly(getNumber("walkKm")) * FACTORS.walkKgPerKm;
  const flights = LEVELS.flights[getSelect("flightLevel")];

  return car + ev + motorcycle + bus + train + metro + bike + walk + flights;
}

function calculateFood() {
  return LEVELS.diet[getSelect("dietType")] + LEVELS.foodWaste[getSelect("foodWaste")];
}

function calculateElectricity() {
  const people = Math.max(1, Math.round(getNumber("people")));
  const monthlyKwh = LEVELS.electricityKwh[getSelect("electricityLevel")];
  return (monthlyKwh * 12 * FACTORS.electricityKgPerKwh) / people;
}

function calculateElectronics() {
  return getNumber("electronicsSpend") * 12 * FACTORS.electronicsKgPerUsd;
}

function calculatePlastic() {
  return LEVELS.plastic[getSelect("plasticLevel")];
}

function getImpactLevel(total) {
  if (total < 2500) return { label: "Low impact", className: "low" };
  if (total < 5000) return { label: "Moderate impact", className: "moderate" };
  if (total < 8000) return { label: "High impact", className: "high" };
  return { label: "Very high impact", className: "very-high" };
}

function getAudienceCopy(audience, topCategory) {
  const copies = {
    individual: `For an individual, the biggest opportunity is ${topCategory.toLowerCase()}. Small habit changes here can produce measurable yearly savings.`,
    school: `For a school setting, ${topCategory.toLowerCase()} is the strongest area to discuss in student projects, awareness campaigns, and operational choices.`,
    company: `For a company setting, ${topCategory.toLowerCase()} is the strongest area for internal policy, employee guidance, and procurement decisions.`
  };
  return copies[audience] || copies.individual;
}

function formatKg(value) {
  return Math.round(value).toLocaleString("en-US");
}

function calculateAll() {
  const categories = {
    Transport: calculateTransport(),
    Food: calculateFood(),
    Electricity: calculateElectricity(),
    Electronics: calculateElectronics(),
    Plastic: calculatePlastic()
  };
  const total = Object.values(categories).reduce((sum, value) => sum + value, 0);
  return { categories, total };
}

function drawChart(categories, total) {
  const ctx = chartCanvas.getContext("2d");
  const width = chartCanvas.width;
  const height = chartCanvas.height;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) / 2 - 24;

  ctx.clearRect(0, 0, width, height);

  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.lineWidth = 30;
    ctx.stroke();
    return;
  }

  let startAngle = -Math.PI / 2;
  CATEGORY_ORDER.forEach((category, index) => {
    const value = categories[category];
    const slice = (value / total) * Math.PI * 2;
    const endAngle = startAngle + slice;

    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = COLORS[index];
    ctx.fill();

    startAngle = endAngle;
  });

  ctx.beginPath();
  ctx.arc(centerX, centerY, radius * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = "#0f1720";
  ctx.fill();

  ctx.fillStyle = "#f4fbf7";
  ctx.font = "700 20px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`${formatKg(total)}`, centerX, centerY - 2);

  ctx.fillStyle = "#a5b6ad";
  ctx.font = "600 12px Inter, sans-serif";
  ctx.fillText("kg CO₂e/year", centerX, centerY + 22);
}

function renderLegend(categories, total) {
  chartLegend.innerHTML = CATEGORY_ORDER.map((category, index) => {
    const percentage = total > 0 ? Math.round((categories[category] / total) * 100) : 0;
    return `
      <div class="legend-item">
        <span class="legend-dot" style="background:${COLORS[index]}"></span>
        <span>${category}: ${percentage}%</span>
      </div>
    `;
  }).join("");
}

function renderBreakdown(categories, total) {
  breakdown.innerHTML = CATEGORY_ORDER.map((category) => {
    const value = categories[category];
    const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
    return `
      <article class="breakdown-card">
        <span class="metric-label">${category}</span>
        <strong>${formatKg(value)}</strong>
        <small>kg CO₂e/year • ${percentage}%</small>
      </article>
    `;
  }).join("");
}

function buildRecommendations(categories) {
  const carKm = getNumber("carKm");
  const fuelUse = getNumber("carFuel");
  const carFootprint = annualizeWeekly(carKm) * (fuelUse / 100) * FACTORS.petrolKgPerLiter;
  const currentDiet = getSelect("dietType");
  const foodWaste = getSelect("foodWaste");
  const electricity = calculateElectricity();
  const electronics = calculateElectronics();
  const plastic = calculatePlastic();
  const flights = LEVELS.flights[getSelect("flightLevel")];

  const options = [
    {
      title: "Reduce car travel by 20%",
      category: "Transport",
      saving: carFootprint * 0.2,
      text: "Replace short car trips with walking, cycling, bus, train, or metro where practical."
    },
    {
      title: "Reduce flying by one level",
      category: "Transport",
      saving: flights * 0.35,
      text: "Choose fewer flights, combine trips, or use train alternatives for shorter routes."
    },
    {
      title: "Shift one step toward a lower-carbon diet",
      category: "Food",
      saving: currentDiet === "highMeat" ? 700 : currentDiet === "mixed" ? 500 : currentDiet === "vegetarian" ? 250 : 120,
      text: "Add more plant-based meals and reduce high-emission foods gradually."
    },
    {
      title: "Cut food waste by one level",
      category: "Food",
      saving: foodWaste === "high" ? 180 : foodWaste === "medium" ? 90 : 30,
      text: "Plan meals, store food better, and use leftovers before buying more."
    },
    {
      title: "Lower electricity use by 15%",
      category: "Electricity",
      saving: electricity * 0.15,
      text: "Switch off unused devices, use efficient lighting, and reduce standby power."
    },
    {
      title: "Buy electronics less often or refurbished",
      category: "Electronics",
      saving: electronics * 0.3,
      text: "Extend device lifetime and choose refurbished products when possible."
    },
    {
      title: "Reduce single-use plastic by 35%",
      category: "Plastic",
      saving: plastic * 0.35,
      text: "Use reusable bottles, bags, and containers for daily purchases."
    }
  ];

  return options
    .filter((item) => item.saving > 10)
    .sort((a, b) => b.saving - a.saving)
    .slice(0, 3);
}

function renderRecommendations(categories) {
  const recommendations = buildRecommendations(categories);
  recommendationsList.innerHTML = recommendations.map((item) => `
    <li>
      <strong>${item.title}</strong><br>
      ${item.text}<br>
      <small>Estimated saving: ${formatKg(item.saving)} kg CO₂e/year • ${item.category}</small>
    </li>
  `).join("");
}

function updateResults(event) {
  event.preventDefault();
  const { categories, total } = calculateAll();
  const impact = getImpactLevel(total);
  const audience = new FormData(form).get("audience");
  const topCategory = Object.entries(categories).sort((a, b) => b[1] - a[1])[0][0];

  totalFootprint.textContent = formatKg(total);
  impactLevel.textContent = impact.label;
  impactLevel.className = `impact-pill ${impact.className}`;
  audienceMessage.textContent = getAudienceCopy(audience, topCategory);
  largestCategory.textContent = `Largest: ${topCategory}`;

  drawChart(categories, total);
  renderLegend(categories, total);
  renderBreakdown(categories, total);
  renderRecommendations(categories);

  document.querySelector("#results").scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetResults() {
  totalFootprint.textContent = "—";
  impactLevel.textContent = "Waiting for input";
  impactLevel.className = "impact-pill";
  audienceMessage.textContent = "Choose an audience type and calculate your result.";
  largestCategory.textContent = "—";
  chartLegend.innerHTML = "";
  breakdown.innerHTML = "";
  recommendationsList.innerHTML = "<li>Calculate your footprint to see recommended actions.</li>";
  drawChart({}, 0);
}

form.addEventListener("submit", updateResults);
form.addEventListener("reset", () => {
  window.setTimeout(resetResults, 0);
});

resetResults();
