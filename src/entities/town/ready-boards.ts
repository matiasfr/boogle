type Point = { x: number; y: number; z: number };
export function browsingFriend(friend: { entered: boolean; avatar?: { position: Point } | null }, board: Point) {
  const p = friend.avatar?.position;
  return !!(friend.entered && p && (p.x - board.x) ** 2 + (p.y - board.y - 1) ** 2 + (p.z - board.z) ** 2 <= 2.2 ** 2);
}
export function readyBoards(at: Point) {
  let distance = Infinity;
  return {
    target: null as Point | null,
    reset() {
      distance = Infinity;
      this.target = null;
    },
    consider(p: Point, affordable: boolean) {
      const d = (p.x - at.x) ** 2 + (p.z - at.z) ** 2;
      if (!affordable || d >= distance) return false;
      distance = d;
      this.target = p;
      return true;
    },
  };
}
