let canv, ctx;
let maxx, maxy;
let click;
const mrandom = Math.random;
const mfloor = Math.floor;
const mround = Math.round;
const mceil = Math.ceil;
const mabs = Math.abs;
const mmin = Math.min;
const mmax = Math.max;
const mPI = Math.PI;
const mPIS2 = Math.PI / 2;
const m2PI = Math.PI * 2;
const msin = Math.sin;
const mcos = Math.cos;
const matan2 = Math.atan2;
const mexp = Math.exp;
const mhypot = Math.hypot;
const msqrt = Math.sqrt;

function alea(min, max) {
  if (typeof max == 'undefined') return min * mrandom();
  return min + (max - min) * mrandom();
}

function intAlea(min, max) {
  if (typeof max == 'undefined') {
    max = min;
    min = 0;
  }
  return mfloor(min + (max - min) * mrandom());
}

function startOver() {
  let col1, col2, hue;
  maxx = window.innerWidth;
  maxy = window.innerHeight;
  if (maxx < 100) return false;
  hue = intAlea(360);
  col1 = `hsl(${hue}, 100%, 50%)`;
  col2 = '#000';
  if (alea(1) > 0.5) [col1, col2] = [col2, col1];
  canv.width = maxx;
  canv.height = maxy;
  canv.style.left = (window.innerWidth - maxx) / 2 + 'px';
  canv.style.top = (window.innerHeight - maxy) / 2 + 'px';
  ctx.fillStyle = col1;
  ctx.fillRect(0, 0, maxx, maxy);
  ctx.lineWidth = 1;
  ctx.strokeStyle = col2;

  for (let k = 0; k < 2; ++k) {
    let gen1 = new SimplexNoise();
    let gen2 = new SimplexNoise();
    let x0 = [-5, -2.5][k];
    let y0 = [-5, -2.5][k];
    for (let ky = y0; ky < maxy + 5; ky += 5) {
      ctx.beginPath();
      ctx.moveTo(-5, ky);
      for (let kx = x0; kx < maxx + 5; kx += 5) {
        ctx.lineTo(
          kx + gen1.noise2D(kx / 300, ky / 300) * 4,
          ky + gen2.noise2D(kx / 400, ky / 400) * 4
        );
      }
      ctx.stroke();
    }

    for (let kx = x0; kx < maxx + 5; kx += 5) {
      ctx.beginPath();
      ctx.moveTo(kx, -5);
      for (let ky = y0; ky < maxy + 5; ky += 5) {
        ctx.lineTo(
          kx + gen1.noise2D(kx / 300, ky / 300) * 4,
          ky + gen2.noise2D(kx / 400, ky / 400) * 4
        );
      }
      ctx.stroke();
    }
  }

  return true;
}

function animate() {
  if (click && startOver()) click = false;

  window.requestAnimationFrame(animate);
}

function clickCanvas(event) {
  if (event.target.tagName == 'CANVAS') {
    click = true;
  }
}

{
  canv = document.createElement('canvas');
  canv.style.position = 'absolute';
  document.body.appendChild(canv);
  canv.setAttribute('title', 'click for new pattern');
}
window.addEventListener('click', clickCanvas);
ctx = canv.getContext('2d');
animate();
click = true;

(function () {
  var F2 = 0.5 * (Math.sqrt(3.0) - 1.0),
    G2 = (3.0 - Math.sqrt(3.0)) / 6.0,
    F3 = 1.0 / 3.0,
    G3 = 1.0 / 6.0,
    F4 = (Math.sqrt(5.0) - 1.0) / 4.0,
    G4 = (5.0 - Math.sqrt(5.0)) / 20.0;

  function SimplexNoise(random) {
    if (!random) random = Math.random;
    this.p = new Uint8Array(256);
    this.perm = new Uint8Array(512);
    this.permMod12 = new Uint8Array(512);
    for (var i = 0; i < 256; i++) {
      this.p[i] = random() * 256;
    }
    for (i = 0; i < 512; i++) {
      this.perm[i] = this.p[i & 255];
      this.permMod12[i] = this.perm[i] % 12;
    }
  }
  SimplexNoise.prototype = {
    grad3: new Float32Array([
      1, 1, 0, -1, 1, 0, 1, -1, 0,

      -1, -1, 0, 1, 0, 1, -1, 0, 1,

      1, 0, -1, -1, 0, -1, 0, 1, 1,

      0, -1, 1, 0, 1, -1, 0, -1, -1
    ]),
    noise2D: function (xin, yin) {
      var permMod12 = this.permMod12,
        perm = this.perm,
        grad3 = this.grad3;
      var n0 = 0,
        n1 = 0,
        n2 = 0;
      var s = (xin + yin) * F2; // Hairy factor for 2D
      var i = Math.floor(xin + s);
      var j = Math.floor(yin + s);
      var t = (i + j) * G2;
      var X0 = i - t; // Unskew the cell origin back to (x,y) space
      var Y0 = j - t;
      var x0 = xin - X0; // The x,y distances from the cell origin
      var y0 = yin - Y0;
      var i1, j1; // Offsets for second (middle) corner of simplex in (i,j) coords
      if (x0 > y0) {
        i1 = 1;
        j1 = 0;
      } // lower triangle, XY order: (0,0)->(1,0)->(1,1)
      else {
        i1 = 0;
        j1 = 1;
      }
      var x1 = x0 - i1 + G2; // Offsets for middle corner in (x,y) unskewed coords
      var y1 = y0 - j1 + G2;
      var x2 = x0 - 1.0 + 2.0 * G2; // Offsets for last corner in (x,y) unskewed coords
      var y2 = y0 - 1.0 + 2.0 * G2;
      // Work out the hashed gradient indices of the three simplex corners
      var ii = i & 255;
      var jj = j & 255;
      // Calculate the contribution from the three corners
      var t0 = 0.5 - x0 * x0 - y0 * y0;
      if (t0 >= 0) {
        var gi0 = permMod12[ii + perm[jj]] * 3;
        t0 *= t0;
        n0 = t0 * t0 * (grad3[gi0] * x0 + grad3[gi0 + 1] * y0); // (x,y) of grad3 used for 2D gradient
      }
      var t1 = 0.5 - x1 * x1 - y1 * y1;
      if (t1 >= 0) {
        var gi1 = permMod12[ii + i1 + perm[jj + j1]] * 3;
        t1 *= t1;
        n1 = t1 * t1 * (grad3[gi1] * x1 + grad3[gi1 + 1] * y1);
      }
      var t2 = 0.5 - x2 * x2 - y2 * y2;
      if (t2 >= 0) {
        var gi2 = permMod12[ii + 1 + perm[jj + 1]] * 3;
        t2 *= t2;
        n2 = t2 * t2 * (grad3[gi2] * x2 + grad3[gi2 + 1] * y2);
      }
      return 70.0 * (n0 + n1 + n2);
    }
  };

  window.SimplexNoise = SimplexNoise;
})();
