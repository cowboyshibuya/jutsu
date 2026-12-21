import { useLayoutEffect, useRef, type ComponentProps } from "react";

/** One per page outlet. Changes to filters, sorting and selections keep the same identity. */
export function PageArrival({
  path,
  scope = "",
  layout = "",
  children,
  ...props
}: Omit<ComponentProps<"div">, "ref"> & { path: string; scope?: string; layout?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = ref.current!;
    // Restart the CSS animation without replacing the subtree or resetting form state.
    node.classList.remove("page-in");
    void node.offsetWidth;
    node.classList.add("page-in");
    return () => node.classList.remove("page-in");
  }, [path, scope, layout]);
  return (
    <div {...props} ref={ref}>
      {children}
    </div>
  );
}
