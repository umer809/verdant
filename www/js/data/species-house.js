// Houseplants — care data curated from RHS / Missouri Botanical Garden guidance.
export const HOUSEPLANTS = [
  {
    id: "monstera", name: "Monstera", sci: "Monstera deliciosa", family: "Araceae", type: "Houseplant",
    form: "broad", art: { bg: "#0c2a1d", l1: "#2f7d4f", l2: "#8bdb97", bloom: "#e9f5c9" },
    difficulty: "Easy", light: "Bright indirect", lightLevel: 3, waterDays: 7, waterText: "Weekly",
    humidity: "50–70%", temp: "18–27°C", soil: "Chunky, airy mix", fertilizer: "Monthly, spring–summer",
    toxic: true, petSafe: false, native: "Southern Mexico & Panama",
    blurb: "The Swiss cheese plant: bold split leaves, fast growth, and a taste for a bright corner with dappled light.",
    tips: ["Let the top 3–5 cm of soil dry before watering.", "Give it a moss pole to climb and mature leaves will split more.", "Wipe leaves monthly so they can breathe."],
    problems: ["Yellow leaves = usually overwatering.", "Brown crispy edges = dry air or inconsistent watering."],
    tags: ["Statement", "Fast grower"]
  },
  {
    id: "snake-plant", name: "Snake Plant", sci: "Dracaena trifasciata", family: "Asparagaceae", type: "Houseplant",
    form: "strap", art: { bg: "#102a1b", l1: "#2c6b43", l2: "#a8cf7a", bloom: "#dfe9b8" },
    difficulty: "Easy", light: "Low to bright", lightLevel: 1, waterDays: 21, waterText: "Every 2–3 weeks",
    humidity: "30–50%", temp: "15–29°C", soil: "Cactus mix", fertilizer: "Every 2 months, summer",
    toxic: true, petSafe: false, native: "West Africa",
    blurb: "Almost indestructible upright swords that tolerate low light, dry air and forgetful owners.",
    tips: ["Water less in winter — once every 4–6 weeks is plenty.", "Use a pot with drainage; sitting water rots the rhizome.", "Bright light gives faster growth but isn't required."],
    problems: ["Mushy base = rot from overwatering.", "Leaning leaves = needs more light."],
    tags: ["Low light", "Air purifier"]
  },
  {
    id: "pothos", name: "Golden Pothos", sci: "Epipremnum aureum", family: "Araceae", type: "Houseplant",
    form: "heart", art: { bg: "#0f2a1c", l1: "#3d8b52", l2: "#b8e07a", bloom: "#f5efb5" },
    difficulty: "Easy", light: "Low to bright indirect", lightLevel: 2, waterDays: 9, waterText: "Every 9–12 days",
    humidity: "40–60%", temp: "18–29°C", soil: "Standard potting mix", fertilizer: "Monthly, spring–summer",
    toxic: true, petSafe: false, native: "French Polynesia",
    blurb: "A trailing workhorse with marbled leaves. Cuttings root in water in weeks, so one plant becomes ten.",
    tips: ["Trim leggy vines to encourage bushier growth.", "Let the top 50% of soil dry between waterings.", "Variegation fades in deep shade — give it some brightness."],
    problems: ["Black stems = overwatering.", "Long bare vines = needs a trim and more light."],
    tags: ["Trailing", "Easy cuttings"]
  },
  {
    id: "zz-plant", name: "ZZ Plant", sci: "Zamioculcas zamiifolia", family: "Araceae", type: "Houseplant",
    form: "stem", art: { bg: "#0e2a1f", l1: "#2a6b4a", l2: "#82c98c", bloom: "#d8e9c0" },
    difficulty: "Easy", light: "Low to medium", lightLevel: 1, waterDays: 18, waterText: "Every 2–3 weeks",
    humidity: "30–50%", temp: "16–28°C", soil: "Well-draining mix", fertilizer: "Every 2 months",
    toxic: true, petSafe: false, native: "East Africa",
    blurb: "Glossy, architectural stems that store water in their rhizomes and forgive long gaps between drinks.",
    tips: ["When in doubt, don't water — it stores its own supply.", "Keep out of harsh afternoon sun to avoid scorch.", "New growth emerges as bright green spears."],
    problems: ["Yellowing leaflets = too much water.", "Stretching stems = low light."],
    tags: ["Low light", "Drought tolerant"]
  },
  {
    id: "peace-lily", name: "Peace Lily", sci: "Spathiphyllum wallisii", family: "Araceae", type: "Houseplant",
    form: "broad", art: { bg: "#0d2a1c", l1: "#2e7b4b", l2: "#8fd69b", bloom: "#f7f8e8" },
    difficulty: "Easy", light: "Medium indirect", lightLevel: 2, waterDays: 5, waterText: "Twice weekly",
    humidity: "60–80%", temp: "18–27°C", soil: "Rich, moisture-holding", fertilizer: "Every 6 weeks",
    toxic: true, petSafe: false, native: "Tropical Americas",
    blurb: "Deep green leaves and elegant white spathes. It dramatically droops when thirsty, then rebounds within hours.",
    tips: ["Keep soil lightly moist but never soggy.", "Use filtered water to reduce brown leaf tips.", "Flowers need a brighter spot than foliage alone."],
    problems: ["Brown tips = tap water minerals or dry air.", "No blooms = not enough light."],
    tags: ["Flowering", "Dramatic"]
  },
  {
    id: "fiddle-leaf", name: "Fiddle Leaf Fig", sci: "Ficus lyrata", family: "Moraceae", type: "Houseplant",
    form: "tree", art: { bg: "#102a19", l1: "#316f3d", l2: "#9ed37a", bloom: "#e6efc2" },
    difficulty: "Expert", light: "Bright indirect", lightLevel: 3, waterDays: 9, waterText: "Every 7–10 days",
    humidity: "40–60%", temp: "18–26°C", soil: "Well-draining, slightly compact", fertilizer: "Monthly, spring–summer",
    toxic: true, petSafe: false, native: "West Africa",
    blurb: "A statement tree with violin-shaped leaves. Beautiful and temperamental — it hates being moved.",
    tips: ["Pick one bright spot and never move it.", "Water when the top 5 cm is dry, then soak thoroughly.", "Turn the pot a quarter turn each week for even growth."],
    problems: ["Brown spots = overwatering or drafts.", "Leaf drop = sudden light, temperature or location change."],
    tags: ["Statement", "Fussy"]
  },
  {
    id: "rubber-plant", name: "Rubber Plant", sci: "Ficus elastica", family: "Moraceae", type: "Houseplant",
    form: "broad", art: { bg: "#12261a", l1: "#2f5f3c", l2: "#7fae63", bloom: "#f0c9c2" },
    difficulty: "Easy", light: "Bright indirect", lightLevel: 3, waterDays: 10, waterText: "Every 9–12 days",
    humidity: "40–60%", temp: "16–27°C", soil: "Well-draining mix", fertilizer: "Monthly, spring–summer",
    toxic: true, petSafe: false, native: "South & Southeast Asia",
    blurb: "Thick, glossy leaves on a sturdy trunk. Pinch the top to branch it, or let it grow into a indoor tree.",
    tips: ["Dust leaves so they can photosynthesise.", "Water thoroughly, then let the top half dry.", "Avoid cold windowsills — it dislikes temperatures below 12°C."],
    problems: ["Drooping leaves = cold or soggy roots.", "Brown edges = underwatering."],
    tags: ["Tree", "Glossy"]
  },
  {
    id: "spider-plant", name: "Spider Plant", sci: "Chlorophytum comosum", family: "Asparagaceae", type: "Houseplant",
    form: "grass", art: { bg: "#0f2a1e", l1: "#4d8f54", l2: "#d3e6a1", bloom: "#f4f7e2" },
    difficulty: "Easy", light: "Bright indirect", lightLevel: 2, waterDays: 8, waterText: "Weekly",
    humidity: "40–60%", temp: "15–27°C", soil: "General-purpose", fertilizer: "Monthly, spring–summer",
    toxic: false, petSafe: true, native: "Southern Africa",
    blurb: "Arching striped leaves and dangling babies. One of the best pet-safe plants for beginners.",
    tips: ["Use distilled water to prevent brown tips.", "Pot up babies once they have small roots.", "Slightly root-bound plants produce more offsets."],
    problems: ["Brown tips = fluoride in tap water.", "Pale leaves = too much direct sun."],
    tags: ["Pet safe", "Pups"]
  },
  {
    id: "calathea", name: "Calathea", sci: "Goeppertia orbifolia", family: "Marantaceae", type: "Houseplant",
    form: "broad", art: { bg: "#0c261c", l1: "#3d7a55", l2: "#c3e2b0", bloom: "#efe9d2" },
    difficulty: "Expert", light: "Medium indirect", lightLevel: 2, waterDays: 5, waterText: "Every 4–6 days",
    humidity: "60–80%", temp: "18–27°C", soil: "Moisture-retaining, airy", fertilizer: "Every 4 weeks, spring–summer",
    toxic: false, petSafe: true, native: "Bolivia",
    blurb: "Living wallpaper: silver-striped leaves that fold up at night and demand consistently humid air.",
    tips: ["Use filtered or rainwater — it's sensitive to minerals.", "Keep soil evenly moist, never waterlogged.", "Group with other plants or use a pebble tray for humidity."],
    problems: ["Crispy edges = low humidity.", "Curling leaves = underwatering or cold drafts."],
    tags: ["Pet safe", "Prayer plant"]
  },
  {
    id: "philodendron-brasil", name: "Philodendron Brasil", sci: "Philodendron hederaceum", family: "Araceae", type: "Houseplant",
    form: "heart", art: { bg: "#0e2a1b", l1: "#367c46", l2: "#c9e46f", bloom: "#f7eaa8" },
    difficulty: "Easy", light: "Medium indirect", lightLevel: 2, waterDays: 8, waterText: "Weekly",
    humidity: "50–70%", temp: "18–27°C", soil: "Airy potting mix", fertilizer: "Monthly, spring–summer",
    toxic: true, petSafe: false, native: "Central America",
    blurb: "Heart-shaped leaves splashed with lime and gold. Trails beautifully from a shelf or up a small trellis.",
    tips: ["Let the top 3 cm dry out between waterings.", "Pinch the tips to encourage branching.", "Bright indirect light keeps the variegation strong."],
    problems: ["Solid green leaves = too little light.", "Yellow leaves = overwatering."],
    tags: ["Trailing", "Variegated"]
  },
  {
    id: "aloe-vera", name: "Aloe Vera", sci: "Aloe vera", family: "Asphodelaceae", type: "Succulent",
    form: "succulent", art: { bg: "#152a18", l1: "#5b8f4a", l2: "#b8d48a", bloom: "#f2b56b" },
    difficulty: "Easy", light: "Bright direct", lightLevel: 4, waterDays: 21, waterText: "Every 2–3 weeks",
    humidity: "30–50%", temp: "15–30°C", soil: "Gritty cactus mix", fertilizer: "Twice a year",
    toxic: true, petSafe: false, native: "Arabian Peninsula",
    blurb: "A medicinal succulent with gel-filled leaves. Give it sun, grit and neglect, and it thrives.",
    tips: ["Soak thoroughly, then let the soil dry completely.", "Terracotta pots help wick away excess moisture.", "Harvest outer leaves from the base, never the centre."],
    problems: ["Mushy leaves = rot from overwatering.", "Thin, curling leaves = underwatering."],
    tags: ["Succulent", "Medicinal"]
  },
  {
    id: "jade-plant", name: "Jade Plant", sci: "Crassula ovata", family: "Crassulaceae", type: "Succulent",
    form: "succulent", art: { bg: "#152a1a", l1: "#4c7f4c", l2: "#a9cf86", bloom: "#f6e9c4" },
    difficulty: "Easy", light: "Bright direct", lightLevel: 4, waterDays: 18, waterText: "Every 2–3 weeks",
    humidity: "30–50%", temp: "15–27°C", soil: "Cactus mix", fertilizer: "Every 8 weeks, spring–summer",
    toxic: true, petSafe: false, native: "Southern Africa",
    blurb: "A miniature tree of plump, coin-shaped leaves. With age it can live for decades and even flower.",
    tips: ["Water only when the soil is fully dry.", "Full sun brings out red leaf edges.", "Prune in spring to shape a thick trunk."],
    problems: ["Leaf drop = cold or overwatering.", "Leggy growth = needs more sun."],
    tags: ["Succulent", "Long-lived"]
  }
];
