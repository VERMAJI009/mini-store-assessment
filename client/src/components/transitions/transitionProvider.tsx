import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useReducedMotion } from "motion/react";
import { useLocation, useNavigate } from "react-router";
import TransitionOverlay from "./transitionOverlay";
import type { TransitionCategory } from "./transitionConfig";

type ActiveTransition = {
  category: TransitionCategory;
  destination: string;
  covered: boolean;
};

type TransitionContextValue = {
  openCategory: (category: TransitionCategory) => void;
};

const TransitionContext = createContext<TransitionContextValue | null>(null);

export default function TransitionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const [transition, setTransition] = useState<ActiveTransition | null>(null);

  useEffect(() => {
    function cancelTransition() {
      setTransition(null);
    }

    window.addEventListener("popstate", cancelTransition);
    return () => window.removeEventListener("popstate", cancelTransition);
  }, []);

  function openCategory(category: TransitionCategory) {
    const destination = `/shop/${category}`;

    if (transition || location.pathname === destination) return;

    if (prefersReducedMotion) {
      window.scrollTo(0, 0);
      navigate(destination);
      return;
    }

    setTransition({ category, destination, covered: false });
  }

  function handleCovered() {
    if (!transition || transition.covered) return;

    setTransition({ ...transition, covered: true });
    window.scrollTo(0, 0);
    navigate(transition.destination);
  }

  const phase = !transition?.covered
    ? "covering"
    : location.pathname === transition.destination
      ? "revealing"
      : "covered";

  return (
    <TransitionContext.Provider value={{ openCategory }}>
      <div inert={transition !== null}>{children}</div>

      {transition && (
        <TransitionOverlay
          category={transition.category}
          phase={phase}
          onCovered={handleCovered}
          onRevealed={() => setTransition(null)}
        />
      )}
    </TransitionContext.Provider>
  );
}

export function useCategoryTransition() {
  const context = useContext(TransitionContext);

  if (!context) {
    throw new Error(
      "useCategoryTransition must be used inside TransitionProvider.",
    );
  }

  return context;
}
