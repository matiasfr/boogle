// Signs for baking a render-target cube from a top-left-origin fullscreen quad.
export function skyBakeOrientation(webGL: boolean) {
  return webGL ? { faceY: -1, worldX: 1 } : { faceY: 1, worldX: -1 };
}
