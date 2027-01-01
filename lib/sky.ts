/** The colours of an evening as CSS variables, for everything below the element that gets them. */
export const skyStyle = (sky: readonly string[], pattern?: string) =>
  ({ "--sky-1": sky[0], "--sky-2": sky[1], "--sky-3": sky[2], ...(pattern ? { "--pattern": `url(${pattern})` } : null) }) as React.CSSProperties;
