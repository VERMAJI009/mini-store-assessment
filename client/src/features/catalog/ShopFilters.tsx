import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

type PriceSort = "" | "price-asc" | "price-desc";

export type PriceFilters = {
  min: number;
  max: number;
  sort: PriceSort;
};

type Props = {
  filters: PriceFilters;
  minimum: number;
  maximum: number;
  formatPrice: (price: number) => string;
  onCancel: () => void;
  onApply: (filters: PriceFilters) => void;
};

const sortOptions = [
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
] as const;

const thumbClasses =
  "pointer-events-none absolute inset-x-0 top-0 m-0 h-8 w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#FAF9F6] [&::-webkit-slider-thumb]:bg-[#465640] [&::-webkit-slider-thumb]:shadow-sm [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[#FAF9F6] [&::-moz-range-thumb]:bg-[#465640]";

export default function ShopFilters({
  filters,
  minimum,
  maximum,
  formatPrice,
  onCancel,
  onApply,
}: Props) {
  const [draft, setDraft] = useState(filters);
  const reducedMotion = useReducedMotion();
  const span = maximum - minimum;
  const start = span ? ((draft.min - minimum) / span) * 100 : 0;
  const end = span ? ((draft.max - minimum) / span) * 100 : 100;

  return (
    <motion.aside
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ duration: reducedMotion ? 0 : 0.26, ease: "easeInOut" }}
      className="fixed inset-y-0 right-0 z-40 w-11/12 max-w-sm border-l border-[#D5DCCF] bg-[#FAF9F6] shadow-xl"
    >
      <form
        className="flex h-full flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          onApply(draft);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") onCancel();
        }}
      >
        <div className="min-h-0 flex-1 space-y-8 overflow-y-auto p-6">
          <h2 className="text-2xl font-semibold text-[#364530]">Filters</h2>

          <fieldset className="space-y-3">
            <legend className="mb-3 font-medium text-[#364530]">
              Sort by price
            </legend>

            {sortOptions.map(({ value, label }) => (
              <label key={value} className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={draft.sort === value}
                  onChange={(event) => {
                    const sort = event.currentTarget.checked ? value : "";
                    setDraft((current) => ({ ...current, sort }));
                  }}
                  className="size-4 accent-[#465640]"
                />
                {label}
              </label>
            ))}
          </fieldset>

          <fieldset className="border-t border-[#D5DCCF] pt-4">
            <legend className="pr-3 font-medium text-[#364530]">
              Price range
            </legend>

            <div className="flex justify-between gap-4 text-sm text-[#465640]">
              <label htmlFor="shop-min-price">
                Min {formatPrice(draft.min)}
              </label>
              <label htmlFor="shop-max-price">
                Max {formatPrice(draft.max)}
              </label>
            </div>

            <div className="relative mt-2 h-8">
              <div className="absolute inset-x-2.5 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#D5DCCF]">
                <div
                  className="absolute h-full rounded-full bg-[#465640]"
                  style={{ left: start + "%", right: 100 - end + "%" }}
                />
              </div>

              <input
                id="shop-min-price"
                type="range"
                min={minimum}
                max={maximum}
                step={1}
                value={draft.min}
                disabled={span === 0}
                onChange={(event) => {
                  const value = event.currentTarget.valueAsNumber;
                  setDraft((current) => ({
                    ...current,
                    min: Math.min(value, current.max),
                  }));
                }}
                className={thumbClasses + (draft.min === maximum ? " z-20" : " z-10")}
              />

              <input
                id="shop-max-price"
                type="range"
                min={minimum}
                max={maximum}
                step={1}
                value={draft.max}
                disabled={span === 0}
                onChange={(event) => {
                  const value = event.currentTarget.valueAsNumber;
                  setDraft((current) => ({
                    ...current,
                    max: Math.max(value, current.min),
                  }));
                }}
                className={thumbClasses + " z-10"}
              />
            </div>
          </fieldset>
        </div>

        <div className="flex gap-3 border-t border-[#D5DCCF] p-5">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-lg border border-[#D5DCCF] px-3 py-2.5 text-sm font-medium text-[#465640] hover:bg-[#E9EDE3]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 rounded-lg bg-[#465640] px-3 py-2.5 text-sm font-medium text-white hover:bg-[#364530]"
          >
            Apply filters
          </button>
        </div>
      </form>
    </motion.aside>
  );
}

