# Eco Footprint Calculator

Site: https://progervadim.github.io/eco-footprint-calculator/#calculator

A responsive, dark-themed carbon footprint calculator for individuals, schools, and companies. The app estimates annual carbon footprint per person in kg CO₂e and identifies the top three reduction actions with the highest estimated impact.

## Features

- Single-page calculator
- Audience selection: Individual, School, Company
- Transport inputs for car, electric car, motorcycle, bus, train, metro, bicycle, walking, and flights
- Food model with diet type and food waste level
- Electricity model based on people sharing usage and approximate monthly kWh level
- Electronics spending input
- Plastic waste level input
- Normalized impact rating: Low, Moderate, High, Very high
- Canvas-based pie chart
- Category percentage breakdown
- Top three recommendations with estimated kg CO₂e savings
- Mobile-first responsive layout
- Accessible form labels, keyboard navigation, and skip link
- Works on GitHub Pages

## Project structure

```text
eco-footprint-calculator/
├── index.html
├── styles.css
├── script.js
└── README.md
```

## How to run locally

Open `index.html` directly in your browser.

You can also use a simple local server:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## How to upload to GitHub

```bash
git init
git add .
git commit -m "Initial eco footprint calculator"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/eco-footprint-calculator.git
git push -u origin main
```

## How to enable GitHub Pages

1. Open the repository on GitHub.
2. Go to **Settings**.
3. Open **Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/root` folder.
6. Save the settings.

The site will be available through the GitHub Pages link shown in the Pages settings.

## Calculation note

This calculator uses simplified approximate emission factors and lifestyle assumptions. It is intended for educational, awareness, and planning purposes, not for certified carbon accounting.
