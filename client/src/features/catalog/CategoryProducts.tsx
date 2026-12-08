import { useState, useEffect, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { Search, SlidersHorizontal } from "lucide-react";
import { AnimatePresence } from "motion/react";
import ShopFilters, { type PriceFilters } from "./ShopFilters";
import ProductImage from "../../components/ui/ProductImage";
import LoadingIndicator from "../../components/ui/LoadingIndicator";

type Product = {
  productId: number;
  name: string;
  price: number;
  stock: number;
};

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const categoryQuotes: Record<string, string> = {
  stationery: "Good ideas start on paper.",
  "desk-organisation": "Make room for what matters.",
  drinkware: "Take a moment. Take a sip.",
  "small-decor": "Small things make a space yours.",
};

const shopQuote = "A little order. A better everyday.";

const minimum = 0;
const maximum = 1500;

function readPrice(
  value: string | null,
  fallback: number,
  lower: number,
  upper: number,
) {
  if (value === null || value.trim() === "") return fallback;

  const price = Number(value);
  return Number.isSafeInteger(price)
    ? Math.min(upper, Math.max(lower, price))
    : fallback;
}

export default function CategoryProducts({
  category,
  title,
}: {
  category?: string;
  title: string;
}) {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("q")?.trim() ?? "";
  const normalizedSearch = search.toLowerCase();

  const min = readPrice(
    searchParams.get("minPrice"),
    minimum,
    minimum,
    maximum,
  );
  const max = readPrice(searchParams.get("maxPrice"), maximum, min, maximum);
  const sort = searchParams.get("sort");

  const filters: PriceFilters = {
    min,
    max,
    sort: sort === "price-asc" || sort === "price-desc" ? sort : "",
  };

  const hasFilters = Boolean(
    search ||
    filters.sort ||
    filters.min !== minimum ||
    filters.max !== maximum,
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      try {
        const url = category
          ? `/api/products?${new URLSearchParams({ category })}`
          : "/api/products";

        const response = await fetch(url, {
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
  }, [category, attempt]);

  const visibleProducts = (products ?? []).filter(
    (product) =>
      product.price >= filters.min &&
      product.price <= filters.max &&
      product.name.toLowerCase().includes(normalizedSearch),
  );

  if (filters.sort === "price-asc") {
    visibleProducts.sort((a, b) => a.price - b.price);
  } else if (filters.sort === "price-desc") {
    visibleProducts.sort((a, b) => b.price - a.price);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = new FormData(event.currentTarget).get("q");
    const query = typeof value === "string" ? value.trim().slice(0, 80) : "";
    const params = new URLSearchParams(searchParams);

    if (query) {
      params.set("q", query);
    } else {
      params.delete("q");
    }

    setSearchParams(params);
  }

  function clearFilters() {
    const params = new URLSearchParams(searchParams);
    for (const key of ["q", "sort", "minPrice", "maxPrice"]) {
      params.delete(key);
    }
    setFiltersOpen(false);
    setSearchParams(params);
  }

  function applyFilters(next: PriceFilters) {
    const url = new URL(window.location.href);

    url.searchParams.delete("minPrice");
    url.searchParams.delete("maxPrice");
    url.searchParams.delete("sort");

    if (next.min !== minimum) {
      url.searchParams.set("minPrice", String(next.min));
    }

    if (next.max !== maximum) {
      url.searchParams.set("maxPrice", String(next.max));
    }

    if (next.sort) {
      url.searchParams.set("sort", next.sort);
    }

    if (url.href === window.location.href) {
      window.location.reload();
    } else {
      window.location.assign(url.href);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-8 sm:py-12">
      <nav className="mb-5 flex items-center gap-2 text-sm text-[#62685F]">
        <Link to="/" className="text-[#465640] hover:underline">
          Home
        </Link>
        <span>/</span>
        <span>{title}</span>
      </nav>

      <header className="relative isolate overflow-hidden rounded-2xl border border-[#D5DCCF] bg-[#F4F0E8]">
        <ProductImage
          productPath={`/categories/${category ?? "all-products"}`}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-center opacity-70"
        />

        <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-[#F4F0E8]/55 from-0% via-[#F4F0E8]/20 via-45% to-transparent" />

        <div className="relative grid min-h-44 content-center gap-4 px-6 py-7 sm:min-h-45 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8 sm:px-9 sm:py-9">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-[#36462e] sm:text-4xl">
              {title}
            </h1>

            {products && (
              <p className="mt-2 text-sm text-[#465640]">
                {visibleProducts.length}{" "}
                {visibleProducts.length === 1 ? "product" : "products"}
              </p>
            )}
          </div>

          <p className="max-w-xs font-serif text-lg leading-snug italic text-[#364530] sm:text-right sm:text-2xl">
            {category ? (categoryQuotes[category] ?? shopQuote) : shopQuote}
          </p>
        </div>
      </header>

      {products && products.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <form
            key={searchParams.toString()}
            onSubmit={submitSearch}
            className="flex w-full gap-2 sm:w-auto sm:flex-1"
          >
            <input
              type="search"
              name="q"
              title="Search products"
              placeholder="Search products…"
              defaultValue={search}
              maxLength={80}
              className="min-w-0 flex-1 rounded-lg border border-[#D5DCCF] bg-[#FAF9F6] px-3 py-2 text-sm text-[#364530] sm:max-w-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[#465640] px-3 py-2 text-sm font-medium text-white hover:bg-[#364530]"
            >
              <Search size={16} />
              Search
            </button>
          </form>

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="ml-auto inline-flex items-center rounded-lg border border-[#D5DCCF] bg-[#FAF9F6] px-4 py-2 text-sm font-medium text-[#465640] transition-colors hover:bg-[#E9EDE3] sm:ml-0"
            >
              Clear filters
            </button>
          )}

          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#D5DCCF] bg-[#FAF9F6] px-4 py-2 text-sm font-medium text-[#465640] hover:bg-[#E9EDE3]"
          >
            <SlidersHorizontal size={16} />
            Filters
          </button>
        </div>
      )}

      <AnimatePresence>
        {filtersOpen && (
          <ShopFilters
            key="shop-filters"
            filters={filters}
            minimum={minimum}
            maximum={maximum}
            formatPrice={(price) => money.format(price)}
            onCancel={() => setFiltersOpen(false)}
            onApply={applyFilters}
          />
        )}
      </AnimatePresence>

      {!products && !error && <LoadingIndicator className="mt-6" />}

      {error && (
        <div className="mt-6 rounded-xl border border-[#D5DCCF] bg-white p-5">
          <p>Could not load this category.</p>
          <button
            type="button"
            className="mt-3 rounded-lg bg-[#465640] px-4 py-2 text-sm font-medium text-white hover:bg-[#364530]"
            onClick={() => {
              setError(false);
              setAttempt((current) => current + 1);
            }}
          >
            Try again
          </button>
        </div>
      )}

      {products?.length === 0 && (
        <p className="mt-6 text-[#62685F]">No products in this category yet.</p>
      )}

      {products && products.length > 0 && visibleProducts.length === 0 && (
        <p className="mt-6 text-[#62685F]">
          No products match your search or filters.
        </p>
      )}

      {visibleProducts.length > 0 && (
        <ul className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
          {visibleProducts.map((product) => (
            <li
              key={product.productId}
              className="overflow-hidden rounded-xl border border-[#E4E6DF] bg-white hover:border-[#9AA98E]"
            >
              <Link
                to={`/products/${product.productId}`}
                className="block h-full overflow-hidden rounded-xl border border-[#E4E6DF] bg-white hover:border-[#9AA98E]"
              >
                <ProductImage
                  productPath={`/products/${product.productId}`}
                  alt={product.name}
                  soldOut={product.stock === 0}
                  className="aspect-4/3 w-full"
                />

                <div className="p-4">
                  <h2 className="font-medium">{product.name}</h2>
                  <p className="mt-1 font-semibold text-[#465640]">
                    {money.format(product.price)}
                  </p>

                  {product.stock === 0 && (
                    <span className="mt-3 inline-block rounded bg-[#F4EFE8] px-2 py-1 text-xs font-medium text-[#67584B]">
                      Sold out
                    </span>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
