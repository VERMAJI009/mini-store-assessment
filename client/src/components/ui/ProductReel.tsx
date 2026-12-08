import { useRef, useState } from "react";
import { useAnimationFrame, useReducedMotion } from "motion/react";
import { Link } from "react-router";
import ProductImage from "./ProductImage";

type ReelProduct = {
  productId: number;
  name: string;
};

type Props = {
  products: ReelProduct[];
};

export default function ProductReel({ products }: Props) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const firstGroupRef = useRef<HTMLUListElement>(null);
  const remainingPixels = useRef(0);
  const resumeAfter = useRef(0);

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reducedMotion = useReducedMotion();

  useAnimationFrame((_time, delta) => {
    const viewport = viewportRef.current;
    const group = firstGroupRef.current;

    if (!viewport || !group || hovered || focused || reducedMotion) {
      return;
    }

    if (performance.now() < resumeAfter.current) return;

    // Reel speed
    remainingPixels.current += (64 * Math.min(delta, 64)) / 1000;
    const step = Math.floor(remainingPixels.current);
    if (step === 0) return;

    remainingPixels.current -= step;
    viewport.scrollLeft = (viewport.scrollLeft + step) % group.offsetWidth;
  });

  function pauseForSwipe() {
    resumeAfter.current = performance.now() + 1800;
  }

  return (
    <div>
      <div className="overflow-hidden ">
        <div
          ref={viewportRef}
          onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
          onPointerLeave={() => setHovered(false)}
          onTouchStart={pauseForSwipe}
          onTouchMove={pauseForSwipe}
          onTouchEnd={pauseForSwipe}
          onWheel={pauseForSwipe}
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setFocused(false);
            }
          }}
          className="flex overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden"
        >
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              ref={copy === 0 ? firstGroupRef : undefined}
              className="flex shrink-0 gap-3 pr-3"
            >
              {products.map((product) => (
                <li key={product.productId} className="w-44 shrink-0 sm:w-52">
                  <Link
                    to={`/products/${product.productId}`}
                    tabIndex={copy === 0 ? 0 : -1}
                    className="group block overflow-hidden rounded-lg border border-[#D5DCCF] bg-[#FAF9F6]"
                  >
                    <div className="aspect-4/3 overflow-hidden bg-[#EFEBE3]">
                      <ProductImage
                        productPath={`/products/${product.productId}`}
                        alt={product.name}
                        className="h-full w-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
                      />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
