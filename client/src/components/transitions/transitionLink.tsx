import type { MouseEvent, ReactNode } from "react";
import { Link } from "react-router";
import { useCategoryTransition } from "./transitionProvider";
import type { TransitionCategory } from "./transitionConfig";

type Props = {
  category: TransitionCategory;
  className?: string;
  children: ReactNode;
};

export default function TransitionLink({
  category,
  className,
  children,
}: Props) {
  const { openCategory } = useCategoryTransition();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    openCategory(category);
  }

  return (
    <Link to={`/shop/${category}`} className={className} onClick={handleClick}>
      {children}
    </Link>
  );
}
