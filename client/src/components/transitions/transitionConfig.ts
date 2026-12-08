export const categoryTransitions = {
  stationery: {
    title: "Stationery",
    effect: "paper",
    surface: "bg-[#F4F0E8]",
    accent: "bg-[#D5DCCF]",
  },
  "desk-organisation": {
    title: "Desk organisation",
    effect: "panels",
    surface: "bg-[#E9EDE3]",
    accent: "bg-[#465640]",
  },
  drinkware: {
    title: "Drinkware",
    effect: "wave",
    surface: "bg-[#EFEBE3]",
    accent: "bg-[#D5DCCF]",
  },
  "small-decor": {
    title: "Small décor",
    effect: "sculpture",
    surface: "bg-[#F4EFE8]",
    accent: "bg-[#CDBFAF]",
  },
} as const;

export type TransitionCategory = keyof typeof categoryTransitions;
