export function garden() {
  return Array.from({ length: 24 }, () => ({
    tilled: false,
    wet: false,
    crop: null,
    weed: false,
  }));
}
