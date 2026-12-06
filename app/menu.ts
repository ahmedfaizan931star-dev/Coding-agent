export const categories = ["House favorites", "To start", "From the fire", "Something sweet", "Drinks"] as const;

export type Dish = {
  name: string;
  category: Exclude<(typeof categories)[number], "House favorites">;
  description: string;
  price: number;
  tag?: string;
  image?: string;
  imageAlt?: string;
};

export const dishes: Dish[] = [
  { name: "Burrata & Heirlooms", category: "To start", description: "Heirloom tomatoes, torn basil, extra virgin olive oil, and grilled sourdough.", price: 14, tag: "Vegetarian", image: "/images/burrata.webp", imageAlt: "Burrata with red and golden tomatoes and fresh basil" },
  { name: "Slow-Braised Pappardelle", category: "From the fire", description: "Hand-cut ribbons of pasta, slow-braised beef ragù, thyme, and aged parmesan.", price: 24, image: "/images/pappardelle.webp", imageAlt: "Wide pappardelle ribbons with beef ragù on a white plate" },
  { name: "Charred Octopus", category: "From the fire", description: "Wood-fired octopus, silky chickpea purée, grilled lemon, and parsley oil.", price: 28, tag: "From the coast", image: "/images/octopus.webp", imageAlt: "Charred octopus with grilled lemon on a blue ceramic plate" },
  { name: "Warm Marinated Olives", category: "To start", description: "Green and black olives warmed with orange peel, rosemary, and olive oil.", price: 7, tag: "Vegan" },
  { name: "Salt Cod Fritters", category: "To start", description: "Crisp salt cod and potato fritters with lemon aioli.", price: 12 },
  { name: "Whole Grilled Sea Bass", category: "From the fire", description: "Charcoal-grilled sea bass, capers, dill, and blistered lemon.", price: 32, image: "/images/sea-bass.webp", imageAlt: "Grilled sea bass with dill, capers, and charred lemons" },
  { name: "Olive Oil Cake", category: "Something sweet", description: "Orange-scented olive oil cake with citrus curd and crème fraîche.", price: 9, tag: "Vegetarian" },
  { name: "Dark Chocolate Mousse", category: "Something sweet", description: "Dark chocolate, hazelnut crumble, and a pinch of sea salt.", price: 10, tag: "Vegetarian" },
  { name: "Seasonal Sorbet", category: "Something sweet", description: "Two scoops of sorbet made with fruit from the market.", price: 8, tag: "Vegan" },
  { name: "Algarve Spritz", category: "Drinks", description: "Vinho verde, bitter orange, rosemary, and sparkling water.", price: 11 },
  { name: "House Tinto", category: "Drinks", description: "A glass of our rotating Portuguese red wine.", price: 8 },
  { name: "Lemon & Thyme Soda", category: "Drinks", description: "Fresh lemon, thyme syrup, and sparkling water.", price: 6, tag: "Alcohol-free" },
];
