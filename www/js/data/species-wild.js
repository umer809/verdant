// Herbs, edibles, trees & wild plants
export const WILD = [
  {
    id: "basil", name: "Sweet Basil", sci: "Ocimum basilicum", family: "Lamiaceae", type: "Herb",
    form: "herb", art: { bg: "#122a14", l1: "#3f8a3f", l2: "#a8d86a", bloom: "#f2f0d0" },
    difficulty: "Easy", light: "Full sun", lightLevel: 4, waterDays: 2, waterText: "Daily in heat",
    humidity: "50–70%", temp: "20–30°C", soil: "Rich, moist, well-draining", fertilizer: "Every 3 weeks",
    toxic: false, petSafe: true, native: "India & Southeast Asia",
    blurb: "The summer herb. Pinch the tops constantly and you'll have pesto all season.",
    tips: ["Pinch flower buds to keep leaves sweet and abundant.", "Water in the morning at soil level.", "Harvest from the top down, never strip a stem bare."],
    problems: ["Wilting = thirsty; basil is dramatic.", "Downy mildew = cool, damp, crowded leaves."],
    tags: ["Edible", "Kitchen"]
  },
  {
    id: "mint", name: "Spearmint", sci: "Mentha spicata", family: "Lamiaceae", type: "Herb",
    form: "herb", art: { bg: "#0f2a1a", l1: "#33853f", l2: "#9ee07a", bloom: "#e8f0c8" },
    difficulty: "Easy", light: "Full sun to part shade", lightLevel: 3, waterDays: 2, waterText: "Keep moist",
    humidity: "50–70%", temp: "15–28°C", soil: "Moist, rich", fertilizer: "Every 4 weeks",
    toxic: false, petSafe: true, native: "Europe & Asia",
    blurb: "Vigorous, cooling and nearly impossible to kill. Best kept in a pot so it doesn't take the garden.",
    tips: ["Grow in a container to contain runners.", "Cut stems to the ground for a fresh flush.", "Water before the soil fully dries."],
    problems: ["Rust spots = poor airflow.", "Weak flavour = too much shade."],
    tags: ["Edible", "Spreading"]
  },
  {
    id: "rosemary", name: "Rosemary", sci: "Salvia rosmarinus", family: "Lamiaceae", type: "Herb",
    form: "herb", art: { bg: "#14241f", l1: "#3f6b55", l2: "#8fb08a", bloom: "#a8c0e8" },
    difficulty: "Easy", light: "Full sun", lightLevel: 4, waterDays: 12, waterText: "Every 10–14 days",
    humidity: "30–50%", temp: "10–30°C", soil: "Gritty, free-draining", fertilizer: "Rarely",
    toxic: false, petSafe: true, native: "Mediterranean",
    blurb: "A woody, aromatic evergreen that thrives on sun, grit and neglect — perfect for a sunny dry spot.",
    tips: ["Never let it sit in water; add grit to the planting hole.", "Prune lightly after flowering to keep it bushy.", "Harvest stems, not just leaves, for cooking."],
    problems: ["Powdery mildew = humid, still air.", "Woody, bare stems = hard pruning into old wood."],
    tags: ["Edible", "Drought tolerant"]
  },
  {
    id: "thyme", name: "Thyme", sci: "Thymus vulgaris", family: "Lamiaceae", type: "Herb",
    form: "herb", art: { bg: "#182418", l1: "#4f7a48", l2: "#a8bf82", bloom: "#e8c8e0" },
    difficulty: "Easy", light: "Full sun", lightLevel: 4, waterDays: 10, waterText: "Every 8–12 days",
    humidity: "30–50%", temp: "10–28°C", soil: "Sandy, well-draining", fertilizer: "None needed",
    toxic: false, petSafe: true, native: "Mediterranean",
    blurb: "Tiny leaves, big flavour. A low-growing perennial that gets more aromatic in poor, sunny soil.",
    tips: ["Keep dry and sunny; wet roots are its enemy.", "Trim after flowering to prevent woodiness.", "Mulch with gravel, not compost."],
    problems: ["Root rot = poor drainage.", "Leggy growth = shade or overfeeding."],
    tags: ["Edible", "Perennial"]
  },
  {
    id: "tomato", name: "Tomato", sci: "Solanum lycopersicum", family: "Solanaceae", type: "Vegetable",
    form: "vine", art: { bg: "#1f2410", l1: "#3f7a35", l2: "#8fb85f", bloom: "#f0c94a" },
    difficulty: "Moderate", light: "Full sun", lightLevel: 4, waterDays: 2, waterText: "Daily, deeply",
    humidity: "50–70%", temp: "18–29°C", soil: "Rich, composted", fertilizer: "Every 2 weeks once flowering",
    toxic: true, petSafe: false, native: "South America",
    blurb: "The taste of summer. Consistent water and support are the two things that matter most.",
    tips: ["Water deeply and regularly to prevent split fruit.", "Pinch side shoots on cordon varieties.", "Feed with potassium once flowers appear."],
    problems: ["Blossom end rot = uneven watering and low calcium.", "Yellow lower leaves = normal ageing or nitrogen shortage."],
    tags: ["Edible", "Container friendly"]
  },
  {
    id: "strawberry", name: "Strawberry", sci: "Fragaria × ananassa", family: "Rosaceae", type: "Fruit",
    form: "herb", art: { bg: "#1a2418", l1: "#3f7a3f", l2: "#93bf6a", bloom: "#f0e8d0" },
    difficulty: "Easy", light: "Full sun", lightLevel: 4, waterDays: 3, waterText: "2–3 times weekly",
    humidity: "50–70%", temp: "15–26°C", soil: "Rich, slightly acidic", fertilizer: "Monthly, spring",
    toxic: false, petSafe: true, native: "Temperate Americas",
    blurb: "Compact, productive and happy in pots. Runners give you free new plants every year.",
    tips: ["Keep fruit off the soil with straw or a mulch.", "Water in the morning to reduce fruit rot.", "Renew beds every 3 years from runners."],
    problems: ["Grey mould = wet fruit and poor airflow.", "Small fruit = crowded plants or old crowns."],
    tags: ["Edible", "Container friendly"]
  },
  {
    id: "japanese-maple", name: "Japanese Maple", sci: "Acer palmatum", family: "Sapindaceae", type: "Tree",
    form: "tree", art: { bg: "#241420", l1: "#7a3040", l2: "#d06a5a", bloom: "#f0b0a0" },
    difficulty: "Moderate", light: "Dappled shade", lightLevel: 2, waterDays: 7, waterText: "Weekly, deeply",
    humidity: "50–70%", temp: "10–24°C", soil: "Moist, acidic, well-draining", fertilizer: "Spring, slow release",
    toxic: false, petSafe: true, native: "Japan & Korea",
    blurb: "Delicate, dissected leaves that turn crimson in autumn. A slow, graceful small tree for sheltered spots.",
    tips: ["Shelter from drying wind and harsh afternoon sun.", "Mulch to keep roots cool and moist.", "Prune only in late winter, minimally."],
    problems: ["Scorched leaf edges = sun and wind.", "Yellow leaves = alkaline soil or waterlogging."],
    tags: ["Autumn colour", "Small tree"]
  },
  {
    id: "oak", name: "English Oak", sci: "Quercus robur", family: "Fagaceae", type: "Tree",
    form: "tree", art: { bg: "#12241a", l1: "#3f6b35", l2: "#8fb05f", bloom: "#d8d0a0" },
    difficulty: "Easy", light: "Full sun", lightLevel: 4, waterDays: 14, waterText: "Every 2 weeks when young",
    humidity: "40–70%", temp: "−20–30°C", soil: "Deep, fertile loam", fertilizer: "None once established",
    toxic: true, petSafe: false, native: "Europe & Western Asia",
    blurb: "A keystone species that can live for a thousand years. Plant it for the next generation, not this one.",
    tips: ["Give it space — roots spread wider than the canopy.", "Water deeply in the first two summers.", "Leave fallen leaves as habitat and mulch."],
    problems: ["Powdery mildew on young shoots = usually harmless.", "Sudden leaf loss = drought stress."],
    tags: ["Wildlife", "Long-lived"]
  },
  {
    id: "birch", name: "Silver Birch", sci: "Betula pendula", family: "Betulaceae", type: "Tree",
    form: "tree", art: { bg: "#16261f", l1: "#4f7a4a", l2: "#a8c07a", bloom: "#e8e0b8" },
    difficulty: "Easy", light: "Full sun", lightLevel: 4, waterDays: 10, waterText: "Weekly when young",
    humidity: "40–70%", temp: "−30–28°C", soil: "Acidic to neutral, moist", fertilizer: "None",
    toxic: false, petSafe: true, native: "Northern Europe & Asia",
    blurb: "Graceful, fast-growing and wildlife-rich, with peeling white bark that glows in winter light.",
    tips: ["Keep well watered in dry spells — birch is thirsty.", "Plant in groups for the best display.", "Mulch with leaf litter, not rich compost."],
    problems: ["Drought = early leaf drop.", "Bronze birch borer = stressed trees."],
    tags: ["Fast grower", "Wildlife"]
  },
  {
    id: "eucalyptus", name: "Silver Dollar Eucalyptus", sci: "Eucalyptus cinerea", family: "Myrtaceae", type: "Tree",
    form: "tree", art: { bg: "#162626", l1: "#4f7a6a", l2: "#a8c0b0", bloom: "#e8e8d8" },
    difficulty: "Moderate", light: "Full sun", lightLevel: 4, waterDays: 8, waterText: "Weekly",
    humidity: "40–60%", temp: "5–30°C", soil: "Well-draining, poor to average", fertilizer: "None",
    toxic: true, petSafe: false, native: "Australia",
    blurb: "Blue-green coin leaves with a clean, camphor scent — lovely in a pot where its roots stay contained.",
    tips: ["Grow in a pot to control its vigorous roots.", "Give it the sunniest spot you have.", "Prune regularly for compact, leafy growth."],
    problems: ["Leggy stems = too little light.", "Root rot = wet, heavy soil."],
    tags: ["Fragrant", "Evergreen"]
  },
  {
    id: "bamboo", name: "Fargesia Bamboo", sci: "Fargesia nitida", family: "Poaceae", type: "Grass",
    form: "grass", art: { bg: "#0f2a18", l1: "#3f7a3d", l2: "#8fc05a", bloom: "#d8e8b0" },
    difficulty: "Easy", light: "Part shade to sun", lightLevel: 3, waterDays: 5, waterText: "Every 4–6 days",
    humidity: "50–70%", temp: "−20–28°C", soil: "Moist, rich, well-draining", fertilizer: "Spring, compost mulch",
    toxic: false, petSafe: true, native: "Western China",
    blurb: "A clumping bamboo that makes a fast, evergreen screen without running rampant through the garden.",
    tips: ["Choose a clumping species, never a running one.", "Water well in the first two years.", "Mulch to keep roots cool and moist."],
    problems: ["Yellow canes = drought or poor drainage.", "Thin screen = needs feeding and more light."],
    tags: ["Privacy", "Evergreen"]
  },
  {
    id: "ginkgo", name: "Ginkgo", sci: "Ginkgo biloba", family: "Ginkgoaceae", type: "Tree",
    form: "tree", art: { bg: "#24210f", l1: "#5a7a35", l2: "#c0c05a", bloom: "#f0e070" },
    difficulty: "Easy", light: "Full sun", lightLevel: 4, waterDays: 12, waterText: "Every 10–14 days",
    humidity: "40–70%", temp: "−30–30°C", soil: "Any well-draining soil", fertilizer: "None once established",
    toxic: true, petSafe: false, native: "China",
    blurb: "A living fossil with fan-shaped leaves that turn brilliant gold in autumn. Tough, ancient and pest-free.",
    tips: ["Plant a male cultivar to avoid smelly fruit.", "Give it room — it becomes a large tree.", "Water deeply during establishment only."],
    problems: ["Few problems — ginkgo is remarkably pest-free.", "Leaf scorch in extreme drought."],
    tags: ["Autumn colour", "Ancient"]
  }
];
