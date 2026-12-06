// PLL: the 21 cases. Algorithms are written without cube rotations (no x or y), so some differ from the usual form.
const ALGS={H:"M2 U' M2 U2 M2 U' M2",Ua:"R U' R U R U R U' R' U' R2",Ub:"R2 U R U R' U' R' U' R' U R'",Z:"M2 U' M2 U' M' U2 M2 U2 M' U2",
Aa:"R' F R' B2 R F' R' B2 R2",Ab:"R2 B2 R F R' B2 R F' R",E:"R B' R' F R B R' F' R B R' F R B' R' F'",
F:"R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R",Ga:"R2 U R' U R' U' R U' R2 U' D R' U R D'",Gb:"R' U' R U D' R2 U R' U R U' R U' R2 D",
Gc:"R2 U' R U' R U R' U R2 U D' R U' R' D",Gd:"R U R' U' D R2 U' R U' R' U R' U R2 D'",Ja:"R' U L' U2 R U' R' U2 R L",Jb:"R U R' F' R U R' U' R' F R2 U' R'",
Na:"R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'",Nb:"R' U R U' R' F' U' F R U R' F R' F' R U' R",Ra:"R U' R' U' R U R D R' U' R D' R' U2 R'",
Rb:"R' U2 R U2 R' F R U R' U' R' F' R2",T:"R U R' U' R' F R2 U' R' U' R U R' F'",V:"R' U R' U' B' R' B2 U' B' U B' R B R",Y:"F R U' R' U' R U R' F' R U R' U' R' F R F'"};
const pick = (ns) => ns.map((n) => [`pll-${n}`, `PLL ${n}`, ALGS[n]]);

export default {
  id: 'pll',
  name: 'PLL',
  intro: '21 case PLL: tầng trên đã vàng hết, chỉ còn hoán vị. Màu thật của sticker ở các mặt bên cho thấy mảnh nào sai chỗ. Công thức đã viết lại không cần xoay cả cube (không có x, y) nên có thể khác dạng quen thuộc.',
  groups: [
    ['Chỉ cạnh', 'Chỉ hoán vị cạnh', pick(['H', 'Ua', 'Ub', 'Z'])],
    ['Chỉ góc', 'Chỉ hoán vị góc', pick(['Aa', 'Ab', 'E'])],
    ['Cả góc và cạnh', 'Hoán vị cả góc và cạnh', pick(['F', 'Ga', 'Gb', 'Gc', 'Gd', 'Ja', 'Jb', 'Na', 'Nb', 'Ra', 'Rb', 'T', 'V', 'Y'])],
  ],
};
