import { Link, useParams } from "react-router";
import CategoryProducts from "../features/catalog/CategoryProducts";

const categoryNames: Record<string, string> = {
  stationery: "Stationery",
  "desk-organisation": "Desk organisation",
  drinkware: "Drinkware",
  "small-decor": "Small decor",
};

export default function ShopPage() {
  const { category } = useParams();

  if (!category) {
    return <CategoryProducts key="all" title="All Products" />;
  }

  if (!Object.hasOwn(categoryNames, category)) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-8">
        <h1 className="text-3xl font-semibold">:( Category not found</h1>
        <Link to="/" className="mt-4 inline-block text-[#465640] underline">
          Back to Home
        </Link>
      </main>
    );
  }

  return (
    <CategoryProducts
      key={category}
      category={category}
      title={categoryNames[category]}
    />
  );
}
