import { useInView } from "react-intersection-observer";
import clsx from "clsx";

const ScrollReveal = ({ children, className = "", delay = 0 }) => {
  // Starts visible, so the prerendered HTML shows its content without JavaScript.
  // Once the page is running, whatever is off screen hides until it scrolls in.
  const { ref, inView } = useInView({ threshold: 0.12, triggerOnce: true, initialInView: true });

  return (
    <div
      ref={ref}
      className={clsx(
        "transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none",
        inView ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0",
        className
      )}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

export default ScrollReveal;
