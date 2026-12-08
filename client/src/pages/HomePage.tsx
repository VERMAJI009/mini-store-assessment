import { useState, useEffect } from "react";
import TransitionLink from "../components/transitions/transitionLink";
import ProductReel from "../components/ui/ProductReel";
import ProductImage from "../components/ui/ProductImage";
import HomeHero from "../components/ui/HomeHero";
import LoadingIndicator from "../components/ui/LoadingIndicator";

type Product = {
  productId: number;
  name: string;
};

const categories = [
  { id: "stationery", name: "Stationery" },
  { id: "desk-organisation", name: "Desk organisation" },
  { id: "drinkware", name: "Drinkware" },
  { id: "small-decor", name: "Small decor" },
] as const;

export default function HomePage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      try {
        const response = await fetch("/api/products", {
          signal: controller.signal,
        });

        if (!response.ok) throw new Error("Could not load products");

        const items: Product[] = await response.json();

        if (!controller.signal.aborted) setProducts(items);
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    }
    void loadProducts();
    return () => controller.abort();
  }, [attempt]);

  return (
    <main className="mx-auto w-full min-w-0 max-w-6xl space-y-10 px-5 py-8">
      <HomeHero />

      <section>
        <h2 className="mb-4 text-xl font-semibold">Meet the collection</h2>

        {!products && !error && (
          <LoadingIndicator className="min-h-32 justify-center" />
        )}

        {error && (
          <div>
            <p>Could not load the products reel.</p>
            <button
              className="mt-3 rounded-lg bg-[#465640] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#364530]"
              onClick={() => {
                setError(false);
                setAttempt((current) => current + 1);
              }}
            >
              Try again
            </button>
          </div>
        )}

        {products?.length === 0 && <p> No products are available yet.</p>}

        {products && products.length > 0 && <ProductReel products={products} />}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">Shop by category</h2>

        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((category) => (
            <li key={category.id}>
              <TransitionLink
                category={category.id}
                className="group block h-full overflow-hidden rounded-xl border border-[#D5DCCF] bg-[#FAF9F6] transition-colors hover:border-[#9AA98E]"
              >
                <div className="aspect-4/3 overflow-hidden">
                  <ProductImage
                    productPath={`/categories/${category.id}`}
                    alt=""
                    className="h-full w-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
                  />
                </div>

                <p className="px-4 py-3 text-sm font-medium text-[#465640] sm:text-base">
                  {category.name}
                </p>
              </TransitionLink>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
