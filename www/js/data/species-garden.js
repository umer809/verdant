// Garden flowers & ornamentals
export const GARDEN = [
  {
    id: "rose", name: "Garden Rose", sci: "Rosa spp.", family: "Rosaceae", type: "Flowering shrub",
    form: "flower", art: { bg: "#2a1014", l1: "#3f6b3c", l2: "#7fa85f", bloom: "#e46a7d" },
    difficulty: "Moderate", light: "Full sun", lightLevel: 4, waterDays: 4, waterText: "2–3 times weekly",
    humidity: "40–60%", temp: "15–27°C", soil: "Rich, well-draining loam", fertilizer: "Every 4 weeks, spring–summer",
    toxic: false, petSafe: true, native: "Asia",
    blurb: "The classic garden bloom. Give roses sun, airflow and consistent deep watering for repeat flowering.",
    tips: ["Water at the base to keep foliage dry and disease-free.", "Deadhead spent blooms to trigger more flowers.", "Prune in late winter while dormant."],
    problems: ["Black spot = wet leaves and poor airflow.", "Yellow leaves = nutrient deficiency or overwatering."],
    tags: ["Fragrant", "Cut flowers"]
  },
  {
    id: "lavender", name: "Lavender", sci: "Lavandula angustifolia", family: "Lamiaceae", type: "Herb",
    form: "flower", art: { bg: "#1b1a2c", l1: "#5a7a4a", l2: "#9bb47c", bloom: "#a58be8" },
    difficulty: "Moderate", light: "Full sun", lightLevel: 4, waterDays: 10, waterText: "Every 10–14 days",
    humidity: "30–50%", temp: "15–30°C", soil: "Gritty, alkaline, free-draining", fertilizer: "Little to none",
    toxic: true, petSafe: false, native: "Mediterranean",
    blurb: "Sun-loving, bee-magnet spikes of purple. The secret is sharp drainage and dry air.",
    tips: ["Plant in gravelly soil or a raised bed.", "Prune after flowering but never cut into old wood.", "Water deeply and infrequently once established."],
    problems: ["Woody, sparse centre = hard pruning too late.", "Root rot = heavy, wet soil."],
    tags: ["Fragrant", "Pollinators"]
  },
  {
    id: "sunflower", name: "Sunflower", sci: "Helianthus annuus", family: "Asteraceae", type: "Annual",
    form: "flower", art: { bg: "#2b230d", l1: "#4d7a38", l2: "#8fb45c", bloom: "#f6c945" },
    difficulty: "Easy", light: "Full sun", lightLevel: 4, waterDays: 4, waterText: "Twice weekly",
    humidity: "40–60%", temp: "18–30°C", soil: "Fertile, well-draining", fertilizer: "At planting only",
    toxic: false, petSafe: true, native: "North America",
    blurb: "Fast, cheerful and generous: one seed becomes a head taller than you in a single summer.",
    tips: ["Sow directly — sunflowers resent transplanting.", "Water deeply at the base, especially while flowering.", "Stake tall varieties before they need it."],
    problems: ["Floppy stems = too much shade or nitrogen.", "Powdery mildew = poor airflow."],
    tags: ["Annual", "Pollinators"]
  },
  {
    id: "hydrangea", name: "Hydrangea", sci: "Hydrangea macrophylla", family: "Hydrangeaceae", type: "Flowering shrub",
    form: "flower", art: { bg: "#101f2d", l1: "#3d6b5a", l2: "#79a98a", bloom: "#7fb4e8" },
    difficulty: "Moderate", light: "Morning sun, afternoon shade", lightLevel: 2, waterDays: 4, waterText: "2–3 times weekly",
    humidity: "50–70%", temp: "15–24°C", soil: "Moist, rich, acidic", fertilizer: "Spring, once",
    toxic: true, petSafe: false, native: "Japan",
    blurb: "Mophead blooms that shift from pink to blue with soil pH. Thirsty, dramatic and worth it.",
    tips: ["Keep soil consistently moist — never bone dry.", "Add aluminium sulphate for blue, lime for pink.", "Prune right after flowering, not in spring."],
    problems: ["Wilting midday = normal; wilting all day = underwatering.", "No flowers = pruning off this year's buds."],
    tags: ["Shade", "Colour-changing"]
  },
  {
    id: "tulip", name: "Tulip", sci: "Tulipa gesneriana", family: "Liliaceae", type: "Bulb",
    form: "flower", art: { bg: "#221322", l1: "#4a7a44", l2: "#89ae6a", bloom: "#e86a8a" },
    difficulty: "Easy", light: "Full sun", lightLevel: 4, waterDays: 7, waterText: "Weekly while growing",
    humidity: "40–60%", temp: "10–20°C", soil: "Free-draining sandy loam", fertilizer: "At planting only",
    toxic: true, petSafe: false, native: "Central Asia",
    blurb: "Spring's most recognisable bulb. Plant in autumn, chill through winter, and they'll do the rest.",
    tips: ["Plant bulbs 3× their depth in autumn.", "Let foliage die back naturally to feed next year's bulb.", "Keep pots free-draining — bulbs rot in soggy soil."],
    problems: ["Blind bulbs = too warm over winter.", "Grey mould = damp, stagnant air."],
    tags: ["Bulb", "Spring"]
  },
  {
    id: "orchid", name: "Moth Orchid", sci: "Phalaenopsis spp.", family: "Orchidaceae", type: "Houseplant",
    form: "orchid", art: { bg: "#1d1430", l1: "#3f6b4a", l2: "#7fae6f", bloom: "#f1b8d6" },
    difficulty: "Moderate", light: "Bright indirect", lightLevel: 3, waterDays: 7, waterText: "Every 7–10 days",
    humidity: "60–80%", temp: "18–27°C", soil: "Bark chips, not soil", fertilizer: "Weakly, every 2 weeks",
    toxic: false, petSafe: true, native: "Southeast Asia",
    blurb: "Weeks of elegant blooms from a plant that lives on tree bark. Water by soaking, then let roots dry.",
    tips: ["Soak the bark for 10 minutes, then drain fully.", "Silver roots mean thirsty; green roots mean hydrated.", "Cut the spike above a node after flowering for a rebloom."],
    problems: ["Mushy roots = waterlogged bark.", "Wrinkled leaves = underwatering."],
    tags: ["Pet safe", "Long bloom"]
  },
  {
    id: "anthurium", name: "Anthurium", sci: "Anthurium andraeanum", family: "Araceae", type: "Houseplant",
    form: "orchid", art: { bg: "#251017", l1: "#2f6b48", l2: "#74a86a", bloom: "#ef4d5a" },
    difficulty: "Moderate", light: "Bright indirect", lightLevel: 3, waterDays: 7, waterText: "Weekly",
    humidity: "60–80%", temp: "18–28°C", soil: "Chunky orchid-like mix", fertilizer: "Every 6 weeks",
    toxic: true, petSafe: false, native: "Colombia & Ecuador",
    blurb: "Glossy red spathes that last for months. Tropical, dramatic and easier than its looks suggest.",
    tips: ["Keep humidity high but roots airy.", "Water when the top 2–3 cm is dry.", "Wipe leaves to keep them glossy and pest-free."],
    problems: ["Yellow leaves = cold or overwatering.", "No blooms = insufficient light."],
    tags: ["Flowering", "Tropical"]
  },
  {
    id: "begonia", name: "Begonia", sci: "Begonia rex-cultorum", family: "Begoniaceae", type: "Houseplant",
    form: "broad", art: { bg: "#211427", l1: "#4a5f4a", l2: "#9a8f6a", bloom: "#e88ab0" },
    difficulty: "Moderate", light: "Medium indirect", lightLevel: 2, waterDays: 6, waterText: "Every 5–7 days",
    humidity: "50–70%", temp: "18–24°C", soil: "Light, airy mix", fertilizer: "Every 4 weeks",
    toxic: true, petSafe: false, native: "Tropical Asia",
    blurb: "Grown for foliage as much as flowers — metallic, patterned leaves in almost every colour.",
    tips: ["Avoid wetting the leaves to prevent mildew.", "Keep evenly moist but never soggy.", "Pinch leggy stems for a fuller plant."],
    problems: ["Powdery mildew = poor airflow and wet leaves.", "Dropping leaves = cold drafts."],
    tags: ["Foliage", "Patterned"]
  },
  {
    id: "geranium", name: "Geranium", sci: "Pelargonium × hortorum", family: "Geraniaceae", type: "Flowering plant",
    form: "flower", art: { bg: "#1d1620", l1: "#3f6b3d", l2: "#8aae6a", bloom: "#f07a6a" },
    difficulty: "Easy", light: "Full sun", lightLevel: 4, waterDays: 5, waterText: "2–3 times weekly",
    humidity: "40–60%", temp: "15–27°C", soil: "Well-draining potting mix", fertilizer: "Every 2 weeks, summer",
    toxic: true, petSafe: false, native: "Southern Africa",
    blurb: "Reliable windowsill colour from spring to frost. Deadhead often and it will keep pumping out blooms.",
    tips: ["Let soil dry slightly between waterings.", "Remove spent flower stems at the base.", "Take cuttings in late summer for next year."],
    problems: ["Leggy stems = needs pinching and sun.", "Grey mould = damp, still air."],
    tags: ["Long bloom", "Easy"]
  },
  {
    id: "peony", name: "Peony", sci: "Paeonia lactiflora", family: "Paeoniaceae", type: "Perennial",
    form: "flower", art: { bg: "#251019", l1: "#416b3d", l2: "#86a866", bloom: "#f2a7c3" },
    difficulty: "Moderate", light: "Full sun", lightLevel: 4, waterDays: 7, waterText: "Weekly, deeply",
    humidity: "40–60%", temp: "10–25°C", soil: "Rich, deep, well-draining", fertilizer: "Spring, low nitrogen",
    toxic: true, petSafe: false, native: "China & Siberia",
    blurb: "Huge, ruffled blooms that return for decades. Peonies resent being moved, so choose the spot carefully.",
    tips: ["Plant crowns only 3–5 cm deep — deeper means no flowers.", "Stake heavy blooms before rain.", "Cut foliage back in autumn after it yellows."],
    problems: ["No blooms = planted too deep or too much shade.", "Botrytis = cold, wet spring."],
    tags: ["Perennial", "Cut flowers"]
  },
  {
    id: "camellia", name: "Camellia", sci: "Camellia japonica", family: "Theaceae", type: "Flowering shrub",
    form: "tree", art: { bg: "#0f2018", l1: "#2f5f42", l2: "#79a86f", bloom: "#e66a7a" },
    difficulty: "Moderate", light: "Dappled shade", lightLevel: 2, waterDays: 6, waterText: "Every 5–7 days",
    humidity: "50–70%", temp: "10–24°C", soil: "Acidic, humus-rich", fertilizer: "Spring, ericaceous feed",
    toxic: false, petSafe: true, native: "Japan & China",
    blurb: "Glossy evergreens with rose-like winter blooms. A shade-loving shrub that rewards patience.",
    tips: ["Keep out of morning sun to protect frosted blooms.", "Mulch with pine bark to keep soil acidic.", "Water in dry spells — buds drop if stressed."],
    problems: ["Bud drop = dry soil or sudden cold.", "Yellow leaves = alkaline soil."],
    tags: ["Evergreen", "Winter bloom"]
  },
  {
    id: "bougainvillea", name: "Bougainvillea", sci: "Bougainvillea glabra", family: "Nyctaginaceae", type: "Climber",
    form: "vine", art: { bg: "#25101c", l1: "#3d6b3f", l2: "#7fa85f", bloom: "#e84f8a" },
    difficulty: "Moderate", light: "Full sun", lightLevel: 4, waterDays: 7, waterText: "Weekly, deeply",
    humidity: "40–60%", temp: "18–32°C", soil: "Gritty, well-draining", fertilizer: "Low nitrogen, monthly",
    toxic: false, petSafe: true, native: "South America",
    blurb: "Explosions of papery colour on a thorny climber. It flowers best when slightly stressed.",
    tips: ["Let soil dry out between waterings to trigger blooms.", "Give it a warm wall and room to climb.", "Prune after each flowering flush."],
    problems: ["All leaves, no colour = too much water and nitrogen.", "Leaf drop = cold shock."],
    tags: ["Climber", "Drought tolerant"]
  }
];
