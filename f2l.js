// F2L: the 41 standard cases for the front-right slot, cross on the bottom.
// Each algorithm is checked by test/cube.test.js. The setup shown on the page is its inverse.
const ALGS=["U R U' R'","F' U' F","U' F' U F","R U R'","U' R U R' U2 R U' R'","U' R U2 R' U2 R U' R'","U F' U' F U2 F' U F","U F' U2 F U2 F' U F","U F' U' F U' F' U' F","U' R U2 R' U F' U' F",
"U F' U F U' F' U' F","U' R U R' U R U R'","U F' U2 F U' R U R'","U' R U' R' U R U R'","F' U F U2 R U R'","R U2 R' U' R U R'","R U' R' U2 F' U' F","F' U2 F U F' U' F","U R U2 R' U R U' R'","U2 R U R' U R U' R'",
"U' F' U2 F U' F' U F","U2 F' U' F U' F' U F","R U R' U2 R U R' U' R U R'","F' U' F U2 F' U' F U F' U' F","U' F' U F U R U' R'","R U' R' U R U' R'","F' U' F U F' U' F","U R U' R' F R' F' R","F' U F U' F' U F","R U R' U' R U R'",
"R U' R' F' U2 F","U' R U' R' U2 R U' R'","U' R U R' U F' U' F","R U R' U' R U R' U' R U R'","U' R U2 R' U R U R'","U F' U' F U' R U R'","R U' R' U' R U R' U2 R U' R'","R U' R' U F' U' F U' F' U' F","R U' R' U F' U2 F U2 F' U F","R U' R' U R U2 R' U R U' R'",
"R U' R' U2 F' U' F U' F' U F"];
const item = (n) => [`f2l-${n}`, `Case ${n}`, ALGS[n - 1]];
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => item(a + i));

export default {
  id: 'f2l',
  name: 'F2L',
  intro: '41 case của hai tầng đầu, rãnh trước-phải, cross trắng ở đáy. Hai mảnh cần ghép có viền trắng, tầng trên còn lại tô xám. Case nào có mảnh bị che ở mặt trước-phải thì có thêm hình nhìn từ sau-trái.',
  groups: [
    ['Cùng ở tầng trên', 'Góc và cạnh cùng ở tầng trên', range(1, 24)],
    ['Góc vào rãnh', 'Góc đã vào rãnh, cạnh ở tầng trên', range(25, 30)],
    ['Cạnh vào rãnh', 'Cạnh đã vào rãnh, góc ở tầng trên', range(31, 36)],
    ['Cùng trong rãnh', 'Góc và cạnh cùng trong rãnh', range(37, 41)],
  ],
};
