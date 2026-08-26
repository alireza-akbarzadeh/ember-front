export type Dish = {
  name: string;
  kitchen: string;
  time: string;
  price: number;
  image: string;
  alt: string;
};

export const dishes: Dish[] = [
  {
    name: "Ember Smash",
    kitchen: "Coalyard Grill",
    time: "14 min",
    price: 12,
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
    alt: "Smash burger with melted cheese and pickles",
  },
  {
    name: "Slate Sushi Set",
    kitchen: "Kōri Bar",
    time: "21 min",
    price: 26,
    image:
      "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80",
    alt: "Assorted sushi and sashimi platter",
  },
  {
    name: "Fire Margherita",
    kitchen: "Forno Nove",
    time: "17 min",
    price: 15,
    image:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80",
    alt: "Wood-fired margherita pizza with fresh basil",
  },
];
