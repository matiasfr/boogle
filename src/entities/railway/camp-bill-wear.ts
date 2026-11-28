// Object-space paint loss on the two bottom corners of Camp's 512 x 256 timber bill.
// Long chips follow the grain. Keep the lettering and the rewards row clear.
import type { SignBoard } from '../../render/sign-board.ts';

const bare = new Path2D(
  'M0 178 L5 184 7 201 13 203 13 215 25 216 18 221 45 222 32 228 71 231 55 235 91 235 79 240 142 243 110 247 164 250 151 256 H0 Z ' +
  'M512 197 L506 202 503 219 488 220 494 225 464 230 474 232 448 236 457 240 422 244 436 245 395 251 404 256 H512 Z',
);
const fibres = new Path2D(
  'M0 214 Q10 216 17 215 L0 218 Z M1 229 Q22 231 42 228 Q24 233 0 232 Z ' +
  'M4 242 Q35 245 73 239 Q49 246 6 245 Z M31 252 Q60 252 99 247 Q73 253 31 254 Z ' +
  'M512 223 L493 226 512 226 Z M512 235 Q500 234 480 238 L512 237 Z M503 247 Q477 244 449 249 Q481 247 503 250 Z',
);

export function paintCampBillWear({ g, cw, ch }: Pick<SignBoard, 'g' | 'cw' | 'ch'>) {
  g.save();
  g.scale(cw / 512, ch / 256);
  g.fillStyle = '#bd8954';
  g.fill(bare);
  g.clip(bare);
  g.fillStyle = '#8a5d36';
  g.fill(fibres);
  g.restore();
}
