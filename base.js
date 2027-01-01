// 공용 계산 도구
const H = Math.PI / 2, sin = Math.sin, ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x), smooth = (a, b, v) => ease((v - a) / (b - a)), clamp = x => Math.max(0, Math.min(1, x));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lin = c => new THREE.Color(c).convertSRGBToLinear(), rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
