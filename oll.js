// OLL: the 57 cases in the standard numbering, grouped by how many last-layer edges are already oriented.
const ALGS=["R U2 R2 F R F' U2 R' F R F'","F R U R' U' F' f R U R' U' f'","f R U R' U' f' U' F R U R' U' F'","f R U R' U' f' U F R U R' U' F'","r' U2 R U R' U r","r U2 R' U' R U' r'","r U R' U R U2 r'","r' U' R U' R' U2 r","R U R' U' R' F R2 U R' U' F'","R U R' U R' F R F' R U2 R'",
"r U R' U R' F R F' R U2 r'","M' R' U' R U' R' U2 R U' M","F U R U2 R' U' R U R' F'","R' F R U R' F' R F U' F'","r' U' r R' U' R U r' U r","r U r' R U R' U' r U' r'","R U R' U R' F R F' U2 R' F R F'","R U2 R2 F R F' U2 r R' U R U' r'","M U R U R' U' M' R' F R F'","M U R U R' U' M2 U R U' r'",
"R U R' U R U' R' U R U2 R'","R U2 R2 U' R2 U' R2 U2 R","R2 D R' U2 R D' R' U2 R'","r U R' U' r' F R F'","F' r U R' U' r' F R","R U2 R' U' R U' R'","R U R' U R U2 R'","r U R' U' r' R U R U' R'","R U R' U' R U' R' F' U' F R U R'","F R' F R2 U' R' U' R U R' F2",
"R' U' F U R U' R' F' R","R U B' U' R' U R B R'","R U R' U' R' F R F'","R U R2 U' R' F R U R U' F'","R U2 R2 F R F' R U2 R'","R' U' R U' R' U R U R B' R' B","F R' F' R U R U' R'","R U R' U R U' R' U' R' F R F'","L F' L' U' L U F U' L'","R' F R U R' U' F' U R",
"R U R' U R U2 R' F R U R' U' F'","R' U' R U' R' U2 R F R U R' U' F'","R' U' F' U F R","F U R U' R' F'","F R U R' U' F'","R' U' R' F R F' U R","R' U' R' F R F' R' F R F' U R","F R U R' U' R U R' U' F'","R B' R2 F R2 B R2 F' R","L' B L2 F' L2 B' L2 F L'",
"f R U R' U' R U R' U' f'","R' U' R U' R' U F' U F R","r' U' R U' R' U R U' R' U2 r","r U R' U R U' R' U R U2 r'","R U2 R2 U' R U' R' U2 F R F'","r U r' U R U' R' U R U' R' r U' r'","R U R' U' M' U R U' r'"];
const pick = (ns) => ns.map((n) => [`oll-${n}`, `OLL ${n}`, ALGS[n - 1]]);

export default {
  id: 'oll',
  name: 'OLL',
  intro: '57 case OLL: F2L đã xong, chỉ còn tầng trên. Vàng là sticker đã hướng lên, xám là chưa đúng. Bên trái là cube 3D, bên phải là hình nhìn từ trên kèm sticker ở các mặt bên.',
  groups: [
    ['Chữ thập', 'Đã có chữ thập vàng, 4 cạnh đã đúng', pick([21, 22, 23, 24, 25, 26, 27])],
    ['Dấu chấm', 'Dấu chấm, chưa cạnh nào đúng', pick([1, 2, 3, 4, 17, 18, 19, 20])],
    ['Đường thẳng', 'Đường thẳng, hai cạnh đối diện đã đúng', pick([13, 14, 15, 16, 33, 34, 39, 40, 45, 46, 51, 52, 55, 56, 57])],
    ['Chữ L', 'Chữ L, hai cạnh kề nhau đã đúng', pick([5, 6, 7, 8, 9, 10, 11, 12, 28, 29, 30, 31, 32, 35, 36, 37, 38, 41, 42, 43, 44, 47, 48, 49, 50, 53, 54])],
  ],
};
