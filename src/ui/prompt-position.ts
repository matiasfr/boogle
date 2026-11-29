/** Keep the entire growing-plot chip inside the viewport with a 12 px gutter. */
export function growingPromptX(x: number, width: number, viewport: number) {
  const inset = Math.min(viewport / 2, width / 2 + 12);
  return Math.max(inset, Math.min(x, viewport - inset));
}
