(function (NOMOS) {
  'use strict';

  const BARREL = .04;
  const OVERSCAN = 1 + 2 * BARREL;

  function canvas(w, h) {
    const element = document.createElement('canvas');
    element.width = w;
    element.height = h;
    return element;
  }

  function seeded(label) {
    let state = 2166136261;
    for (const character of label) state = Math.imul(state ^ character.charCodeAt(0), 16777619);
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function procedural(scene) {
    const image = canvas(scene.w, scene.h);
    const ctx = image.getContext('2d', { willReadFrequently: true });
    const random = seeded(scene.cam);
    const range = (min, max) => min + random() * (max - min);
    const gray = (value, alpha = 1) => {
      const g = Math.max(0, Math.min(255, Math.round(value)));
      return `rgba(${g},${g},${g},${alpha})`;
    };
    const rect = (x, y, w, h, tone, alpha) => {
      ctx.fillStyle = gray(tone, alpha);
      ctx.fillRect(x, y, w, h);
    };
    const oval = (x, y, w, h, tone, alpha) => {
      ctx.fillStyle = gray(tone, alpha);
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    const polygon = (points, tone) => {
      ctx.fillStyle = gray(tone);
      ctx.beginPath();
      points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.closePath();
      ctx.fill();
    };
    const wire = (x, y, endX, endY, slack, tone, width) => {
      ctx.strokeStyle = gray(tone);
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + (endX - x) * .26, y + slack, x + (endX - x) * .73, endY + slack, endX, endY);
      ctx.stroke();
    };

    function facade(x, y, w, h, shear, tone, columns, rows) {
      ctx.save();
      ctx.transform(1, shear, 0, 1, x, y);
      rect(0, 0, w, h, tone);
      rect(0, -4, w, 5, tone - 23);
      rect(w - 7, 0, 7, h, tone - 19);
      for (let i = 0; i < 330; i++) {
        const px = range(0, w - 4);
        const py = range(0, h - 3);
        rect(px, py, Math.min(w - px, range(2, 47)), Math.min(h - py, range(1, 13)), tone + range(-29, 25), .35);
      }
      const cw = w / columns;
      const rh = h / (rows + .4);
      for (let row = 0; row < rows; row++) {
        const yy = (row + .26) * rh;
        rect(0, yy - 8, w, 3, tone - 22);
        for (let col = 0; col < columns; col++) {
          const xx = (col + range(.13, .24)) * cw;
          const ww = cw * range(.46, .65);
          const hh = rh * range(.49, .61);
          const value = random() > .82 ? range(149, 238) : range(13, 46);
          rect(xx - 2, yy - 2, ww + 4, hh + 4, tone + 16);
          rect(xx, yy, ww, hh, value);
          rect(xx + ww * .58, yy, ww * .42, hh, value - range(5, 26));
          rect(xx, yy + hh * .68, ww, 1.5, tone - 14);
          rect(xx + ww * .56, yy, 2, hh, tone - 16);
          rect(xx - 4, yy + hh + 2, ww + 8, 3, tone - 25);
          if (random() > .49 && cw > 77) {
            const acX = xx + ww * .77;
            const acY = yy + hh + 8;
            rect(acX, acY, 22, 15, tone - 26);
            rect(acX - 2, acY - 2, 22, 14, tone + 18);
            for (let slit = 0; slit < 4; slit++) rect(acX + 1, acY + slit * 2, 14, 1, tone - 21);
          }
        }
      }
      const ground = h - rh * .45;
      rect(0, ground, w, h - ground, tone - 21);
      for (let i = 0; i < columns * 2; i++) {
        const xx = i * cw / 2;
        rect(xx + 1, ground + 4, cw * .44, h - ground - 5, tone + range(-32, 6));
        rect(xx + 3, ground + 7, cw * .39, 2, tone + 9);
      }
      ctx.restore();
    }

    function puddle(x, y, w, h, light) {
      oval(x, y, w, h, light, .24);
      for (let i = 0; i < 27; i++) {
        const yy = range(-.9, .9);
        const span = w * Math.sqrt(1 - yy ** 2);
        const xx = range(-span, span * .74);
        rect(x + xx, y + yy * h, range(3, (span - xx) * .67), range(.45, 2.8), light + range(-51, 97), range(.13, .58));
      }
    }

    function silhouette(box, seated) {
      ctx.save();
      ctx.translate(box.x, box.y);
      ctx.scale(box.w, box.h);
      const tone = range(24, 44);
      const lean = range(-.09, .09);
      oval(.52, .962, .48, .043, 12, .6);
      if (seated) {
        polygon([[.32, .71], [.67, .69], [.76, .91], [.28, .95]], 31);
        rect(.31, .78, .35, .12, 45);
        for (let i = 0; i < 4; i++) rect(.35 + i * .073, .785, .017, .091, 18);
      }
      oval(.49 + lean, .126, .177, .119, tone - 7);
      oval(.54 + lean, .137, .123, .094, tone + 12);
      ctx.fillStyle = gray(tone);
      ctx.beginPath();
      ctx.moveTo(.46 + lean, .219);
      ctx.bezierCurveTo(.16, .219, .12, .32, .13, .49);
      ctx.lineTo(seated ? .26 : .19, .65);
      ctx.lineTo(.68, .63);
      ctx.bezierCurveTo(.91, .57, .89, .4, .72, .282);
      ctx.closePath();
      ctx.fill();
      if (seated) {
        polygon([[.27, .53], [.63, .60], [.91, .71], [.84, .98], [.64, .96], [.68, .78], [.26, .74]], tone + 4);
        polygon([[.13, .35], [.31, .37], [.48, .6], [.8, .69], [.76, .744], [.38, .681], [.15, .52]], tone + 10);
      } else {
        polygon([[.21, .56], [.51, .58], [.45, .79], [.29 + lean, .992], [.13 + lean, .985], [.22, .775]], tone - 5);
        polygon([[.47, .56], [.73, .56], [.74, .78], [.87 + lean, .974], [.67 + lean, .982], [.55, .81]], tone - 9);
        polygon([[.15, .29], [.29, .35], [.17, .66], [.04, .73], [.08, .52]], tone + 8);
        polygon([[.67, .27], [.79, .33], [.9, .53], [.83, .68], [.71, .61], [.75, .49]], tone - 5);
      }
      ctx.restore();
    }

    ctx.save();
    ctx.scale(scene.w / 1536, scene.h / 1024);
    const bio = scene.boxes.filter(box => box.kind === 'BIO');
    const open = bio.length === 0 && scene.blocks.some(block => block.fill === 'red');
    const tower = bio.length === 0 && !open;
    const crowded = bio.length > 8;
    const sky = crowded ? 153 : 100;
    rect(0, 0, 1536, 1024, sky);
    for (let i = 0; i < 27; i++) {
      const x = i * 62 + range(-17, 3);
      const top = range(89, 463);
      rect(x, top, range(53, 81), 565 - top, sky - range(12, 47));
      rect(x + 16, top - 8, 11, 10, sky - 51);
    }

    if (tower) {
      facade(-60, -32, 470, 789, .22, 81, 4, 7);
      facade(267, -72, 1120, 814, .112, 109, 10, 7);
      facade(1275, 41, 326, 803, -.14, 58, 3, 6);
      for (let i = 0; i < 9; i++) {
        const x = range(270, 1280);
        const y = range(118, 700);
        rect(x, y, range(21, 69), range(12, 39), 235, .72);
        rect(x - 7, y - 3, 23, 26, 215, .2);
      }
    } else if (open) {
      facade(-80, 58, 720, 530, .06, 107, 6, 4);
      facade(615, 79, 490, 455, -.09, 124, 5, 4);
      facade(1101, 78, 450, 544, .09, 93, 4, 4);
      polygon([[0, 370], [310, 443], [310, 532], [0, 588]], 66);
      polygon([[1005, 371], [1328, 446], [1536, 494], [1536, 653], [1328, 553], [1005, 474]], 103);
      rect(118, 364, 183, 168, 53);
      for (let x = 125; x < 296; x += 11) {
        rect(x, 372, 2, 152, range(58, 94));
        rect(x + 2, 481, 4, 1, range(81, 130));
      }
      rect(118, 488, 183, 3, 91);
    } else {
      facade(566, 192, 344, 388, -.085, crowded ? 105 : 71, 8, 6);
      facade(405, 124, 228, 474, .18, crowded ? 112 : 73, 4, 6);
      facade(906, 155, 247, 467, -.155, crowded ? 100 : 60, 4, 5);
      facade(-48, -12, 525, 584, .228, crowded ? 91 : 61, 5, 5);
      facade(1145, 72, 465, 599, -.26, crowded ? 119 : 78, 4, 5);
      facade(-16, 157, 232, 502, .154, crowded ? 97 : 67, 2, 4);
      facade(1290, 146, 279, 548, -.36, crowded ? 130 : 77, 3, 4);
      polygon([[0, 533], [395, 565], [451, 605], [0, 603]], 29);
      polygon([[1075, 545], [1536, 486], [1536, 515], [1044, 567]], 26);
      [[58, 442, 134, 34], [298, 515, 111, 23], [1181, 399, 94, 27], [1375, 369, 115, 33]].forEach(([x, y, w, h]) => {
        rect(x, y, w, h, crowded ? 177 : 147);
        rect(x + 3, y + 3, w - 6, h - 6, crowded ? 142 : 116);
        ctx.font = '19px sans-serif';
        ctx.fillStyle = gray(42);
        ctx.fillText('営業中　入口', x + 6, y + h - 7, w - 10);
      });
    }

    const horizon = tower ? 755 : open ? 512 : 563;
    const asphalt = crowded ? 72 : open ? 87 : 53;
    polygon([[0, horizon + 128], [730, horizon], [940, horizon], [1536, horizon + 119], [1536, 1024], [0, 1024]], asphalt);
    if (!open) {
      polygon([[0, horizon + 133], [692, horizon + 15], [734, horizon + 11], [282, 1024], [0, 1024]], asphalt + 13);
      polygon([[945, horizon + 10], [1536, horizon + 119], [1536, 1024], [1355, 1024]], asphalt + 16);
      wire(0, horizon + 227, 695, horizon + 15, -32, asphalt + 30, 3);
    } else {
      wire(0, 927, 1536, 779, 2, asphalt - 25, 2);
      wire(706, 1024, 961, 554, -17, asphalt - 19, 2);
    }
    for (let i = 0; i < 2100; i++) {
      const y = range(horizon + 5, 1024);
      const x = range(0, 1536);
      if (y < horizon + Math.abs(x - 806) * .17) continue;
      rect(x, y, range(1, 20), range(.5, 1.8), asphalt + range(-25, 29), range(.22, .72));
    }
    const pools = [[208, 940, 120, 20], [481, 826, 145, 19], [1047, 775, 78, 9], [932, 926, 157, 18], [1286, 888, 137, 15], [790, 701, 42, 6]];
    for (const [x, y, w, h] of pools) if (y > horizon) puddle(x, y, w, h, open ? 123 : 158);
    for (let i = 0; i < 12; i++) {
      const y = range(horizon + 14, 1019);
      puddle(range(280, 1260), y, range(16, 69), range(2, 7), range(95, 157));
    }

    if (!open) {
      for (let i = 0; i < 23; i++) {
        wire(range(-420, 150), range(-64, 466), range(1025, 1930), range(-76, 515), range(14, 215), range(17, 56), range(1, 3.6));
      }
      for (const [x, y] of [[111, 42], [316, 177], [880, 210], [1450, 60]]) {
        polygon([[x - 3, y], [x + 3, y], [x + 10, horizon + 112], [x, horizon + 112]], 28);
        rect(x - 22, y + 10, 47, 4, 36);
        rect(x - 16, y + 16, 2, 13, 21);
        rect(x + 15, y + 16, 2, 10, 21);
        wire(x, y + 51, x + 46, y + 31, -16, 40, 3);
        oval(x + 43, y + 32, 11, 3, 224, .92);
      }
    }
    ctx.restore();

    const ordered = [...bio].sort((a, b) => a.y + a.h - b.y - b.h);
    for (const box of ordered) silhouette(box, bio.length === 1 && box.v < .1);
    for (const box of scene.boxes.filter(box => box.kind !== 'BIO')) {
      const { x, y, w, h } = box;
      if (tower) {
        rect(x, y, w, h, 20);
        rect(x + w * .66, y, 5, h, 56);
        rect(x - 2, y + h - 1, w + 4, 7, 147);
      } else if (box.flag) {
        rect(x + w * .18, y + h * .24, w * .62, h * .52, 52);
        rect(x + w * .2, y + h * .23, w * .6, h * .15, 81);
        for (let j = 0; j < 7; j++) rect(x + w * (.26 + j * .063), y + h * .44, 2, h * .23, 29);
      }
    }
    const pixels = ctx.getImageData(0, 0, scene.w, scene.h);
    const data = pixels.data;
    for (let i = 0; i < data.length; i += 4) {
      const noise = (random() + random() + random() - 1.5) * (tower ? 31 : 25);
      data[i + 2] = data[i + 1] = data[i] = data[i] + noise;
    }
    ctx.putImageData(pixels, 0, 0);
    return image;
  }


  function distortPoint(x, y, w, h) {
    const nx = x * 2 / w - 1;
    const ny = y * 2 / h - 1;
    const radius = nx * nx + ny * ny;
    let scale = 1;
    for (let i = 0; i < 4; i++) {
      scale -= (scale + BARREL * radius * scale ** 3 - OVERSCAN) / (1 + 3 * BARREL * radius * scale ** 2);
    }
    return [(nx * scale + 1) * w / 2, (ny * scale + 1) * h / 2];
  }

  function writeLuma(data, offset, luma) {
    data[offset] = Math.max(0, luma - 2);
    data[offset + 1] = luma;
    data[offset + 2] = Math.min(255, luma + 2);
    data[offset + 3] = 255;
  }

  function localLevels() {
    const bank = document.querySelector('.filter-bank');
    if (bank.querySelector('#local-degrade')) return;
    const table = mapper => Array.from({ length: 256 }, (_, value) => mapper(value) / 255).join(' ');
    const mask = (id, low, high) => `
      <filter id="${id}" color-interpolation-filters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 1 0 0 0"/>
        <feComponentTransfer><feFuncA type="discrete" tableValues="${table(v => v >= low && v < high ? 255 : 0)}"/></feComponentTransfer>
      </filter>`;
    const tones = table(value => value < 76 ? Math.round(value / 7) * 7 : value > 217 ? 237 : value);
    const cold = '<feColorMatrix type="matrix" values="1 0 0 0 -.008  0 1 0 0 0  0 0 1 0 .008  0 0 0 1 0"/>';
    bank.insertAdjacentHTML('beforeend', `
      ${mask('local-shadow-deep', 0, 48)}
      ${mask('local-shadow', 48, 76)}
      <filter id="local-cold" color-interpolation-filters="sRGB">${cold}</filter>
      <filter id="local-degrade" color-interpolation-filters="sRGB">
        <feComponentTransfer>
          <feFuncR type="table" tableValues="${tones}"/><feFuncG type="table" tableValues="${tones}"/>
          <feFuncB type="table" tableValues="${tones}"/>
        </feComponentTransfer>${cold}
      </filter>`);
  }

  function processLocal(source, raw, degraded) {
    // Local images may be drawable even when the browser disallows pixel readback.
    const { width: w, height: h } = raw;
    const gray = canvas(w, h);
    const grayCtx = gray.getContext('2d');
    grayCtx.filter = 'grayscale(100%) contrast(1.4)';
    grayCtx.drawImage(source, 0, 0, w, h);
    localLevels();
    const rawCtx = raw.getContext('2d');
    rawCtx.filter = 'url(#local-cold)';
    rawCtx.drawImage(gray, 0, 0);

    const warped = canvas(w, h);
    const warp = warped.getContext('2d');
    for (let y = 0; y < h; y += 8) {
      for (let x = 0; x < w; x += 8) {
        const tw = Math.min(8, w - x);
        const th = Math.min(8, h - y);
        const nx = (x + tw / 2) * 2 / w - 1;
        const ny = (y + th / 2) * 2 / h - 1;
        const factor = (1 + BARREL * (nx * nx + ny * ny)) / OVERSCAN;
        warp.drawImage(gray, (nx * factor + 1) * w / 2 - tw / 2, (ny * factor + 1) * h / 2 - th / 2, tw, th, x, y, tw, th);
      }
    }

    const blend = canvas(w, h);
    const mix = blend.getContext('2d');
    mix.drawImage(warped, 0, 0);
    const mask = canvas(w, h);
    const filtered = mask.getContext('2d');
    for (const [block, shade] of [[8, 'local-shadow'], [16, 'local-shadow-deep']]) {
      const small = canvas(Math.ceil(w / block), Math.ceil(h / block));
      const downsample = small.getContext('2d');
      downsample.imageSmoothingQuality = 'high';
      downsample.drawImage(warped, 0, 0, w / block, h / block);
      filtered.clearRect(0, 0, w, h);
      filtered.imageSmoothingEnabled = false;
      filtered.drawImage(small, 0, 0, small.width * block, small.height * block);
      filtered.globalCompositeOperation = 'destination-in';
      filtered.filter = 'url(#' + shade + ')';
      filtered.drawImage(warped, 0, 0);
      filtered.filter = 'none';
      filtered.globalCompositeOperation = 'source-over';
      mix.globalAlpha = .62;
      mix.drawImage(mask, 0, 0);
    }
    const loss = degraded.getContext('2d');
    loss.filter = 'url(#local-degrade)';
    loss.drawImage(blend, 0, 0);
  }

  // Hard monochrome: auto levels from the histogram (or fixed levels), then an S-curve that crushes the
  // blacks and burns the highlights the way a cheap sensor and a photocopier would.
  function toneCurve(hist, total, tone = {}) {
    const percentile = p => {
      let sum = 0;
      for (let v = 0; v < 256; v++) if ((sum += hist[v]) >= total * p / 100) return v / 255;
      return 1;
    };
    const [lo, hi] = tone.levels || [percentile(tone.lo ?? 1.5), percentile(tone.hi ?? 99.5)];
    const s = tone.s ?? 1.5;
    const lut = new Uint8Array(256);
    for (let v = 0; v < 256; v++) {
      const x = Math.min(1, Math.max(0, (v / 255 - lo) / Math.max(.01, hi - lo)));
      lut[v] = Math.round(255 * (x < .5 ? .5 * (2 * x) ** s : 1 - .5 * (2 * (1 - x)) ** s));
    }
    return lut;
  }

  function process(source, w, h, tone) {
    const raw = canvas(w, h);
    const degraded = canvas(w, h);
    const ctx = raw.getContext('2d', { willReadFrequently: true });
    const loss = degraded.getContext('2d');
    ctx.drawImage(source, 0, 0, w, h);
    let image;
    try {
      image = ctx.getImageData(0, 0, w, h);
    } catch (error) {
      if (error.name !== 'SecurityError') throw error;
      processLocal(source, raw, degraded);
      return { raw, degraded };
    }
    const src = image.data;
    const lum = new Uint8Array(w * h);
    const hist = new Uint32Array(256);
    for (let i = 0; i < lum.length; i++) {
      const offset = i * 4;
      const luma = Math.round(src[offset] * .2126 + src[offset + 1] * .7152 + src[offset + 2] * .0722);
      lum[i] = luma;
      hist[luma]++;
    }
    const lut = toneCurve(hist, lum.length, tone);
    for (let i = 0; i < lum.length; i++) {
      lum[i] = lut[lum[i]];
      writeLuma(src, i * 4, lum[i]);
    }
    ctx.putImageData(image, 0, 0);

    const shifted = new Uint8Array(lum.length);
    for (let y = 0; y < h; y++) {
      const ny = (y + .5) * 2 / h - 1;
      for (let x = 0; x < w; x++) {
        const nx = (x + .5) * 2 / w - 1;
        const ratio = (1 + BARREL * (nx * nx + ny * ny)) / OVERSCAN;
        const sx = (nx * ratio + 1) * w / 2 - .5;
        const sy = (ny * ratio + 1) * h / 2 - .5;
        const bx = Math.max(0, Math.min(w - 1, Math.floor(sx)));
        const by = Math.max(0, Math.min(h - 1, Math.floor(sy)));
        const ix = Math.min(w - 1, bx + 1);
        const iy = Math.min(h - 1, by + 1);
        const fx = Math.max(0, sx - bx);
        const fy = Math.max(0, sy - by);
        shifted[y * w + x] = (lum[by * w + bx] * (1 - fx) + lum[by * w + ix] * fx) * (1 - fy)
          + (lum[iy * w + bx] * (1 - fx) + lum[iy * w + ix] * fx) * fy;
      }
    }
    const output = loss.createImageData(w, h);
    function lossyBlock(x, y, size) {
      const bottom = Math.min(h, y + size);
      const right = Math.min(w, x + size);
      let sum = 0;
      for (let row = y; row < bottom; row++) {
        for (let col = x; col < right; col++) sum += shifted[row * w + col];
      }
      const average = Math.round(sum / ((bottom - y) * (right - x)) / 9) * 9;
      for (let row = y; row < bottom; row++) {
        for (let col = x; col < right; col++) {
          const i = row * w + col;
          const value = shifted[i];
          const luma = value < 76 ? Math.round((value * .38 + average * .62) / 7) * 7 : value > 217 ? 237 : value;
          writeLuma(output.data, i * 4, luma);
        }
      }
    }
    for (let y = 0; y < h; y += 16) {
      for (let x = 0; x < w; x += 16) {
        if (shifted[Math.min(y + 8, h - 1) * w + Math.min(x + 8, w - 1)] < 48) {
          lossyBlock(x, y, 16);
        } else {
          for (let sy = y; sy < Math.min(y + 16, h); sy += 8) {
            for (let sx = x; sx < Math.min(x + 16, w); sx += 8) lossyBlock(sx, sy, 8);
          }
        }
      }
    }
    loss.putImageData(output, 0, 0);
    return { raw, degraded };
  }

  function prepare(id, scene, noFeeds) {
    const placeholder = () => process(procedural(scene), scene.w, scene.h, { s: 1.25 });
    if (noFeeds) return Promise.resolve().then(placeholder);
    return new Promise(resolve => {
      const photo = new Image();
      photo.onload = () => resolve(process(photo, scene.w, scene.h, scene.tone));
      photo.onerror = () => {
        photo.onerror = () => resolve(placeholder());
        photo.src = `feeds/${id}.jpg`;
      };
      photo.src = `feeds/${id}.webp`;
    });
  }

  NOMOS.media = { prepare, distortPoint };
}(window.NOMOS = window.NOMOS || {}));
