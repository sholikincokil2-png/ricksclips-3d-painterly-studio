// RicksClip 3D Painterly Studio — Connected Multi-Room Architecture & Hero Story Props
// Exposes window.BURGLAR_ROOMS = { buildExtraRooms(group, utils) }
// Seamlessly connects to Side Yard (z > 0) and Living Room (x in [-4.6..+3.2], z in [-5.8..-0.1])
// with zero overlapping Living Room meshes and unobstructed Zero-Cut camera portals.

(function () {
  function buildExtraRooms(group, utils) {
    utils = utils || {};
    const seededRng = utils.seededRng || function (seed) {
      let s = (seed | 0) || 12345;
      return function () {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    };
    const makeCanvasTex = utils.makeCanvasTex || function (w, h, drawFn, repeat, clampEdge) {
      const rep = repeat || [1, 1];
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      drawFn(ctx, w, h);
      const tex = new THREE.CanvasTexture(c);
      if (clampEdge) {
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
      } else {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(rep[0], rep[1]);
      }
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 8;
      return tex;
    };
    const trimMat = utils.trimMat || new THREE.MeshStandardMaterial({ color: '#E8E4DA', roughness: 0.48 });
    const clapMat = utils.clapMat || new THREE.MeshStandardMaterial({ color: '#5D7CA4', roughness: 0.72, metalness: 0.05 });

    const roomsGroup = new THREE.Group();
    roomsGroup.name = 'ExtraRooms';
    group.add(roomsGroup);

    // -------------------------------------------------------------------------
    // PROCEDURAL PAINTERLY CANVAS TEXTURES
    // -------------------------------------------------------------------------
    function createKitchenTileTex() {
      return makeCanvasTex(512, 512, (ctx, w, h) => {
        const rng = seededRng(301);
        const cells = 8;
        const cw = w / cells;
        for (let r = 0; r < cells; r++) {
          for (let c = 0; c < cells; c++) {
            const isTeal = (r + c) % 2 === 0;
            const jitter = Math.floor((rng() - 0.5) * 12);
            if (isTeal) {
              ctx.fillStyle = `rgb(${54 + jitter}, ${148 + jitter}, ${146 + jitter})`;
            } else {
              ctx.fillStyle = `rgb(${242 + jitter}, ${234 + jitter}, ${218 + jitter})`;
            }
            ctx.fillRect(c * cw, r * cw, cw, cw);
            // Soft painterly glaze highlight
            ctx.fillStyle = 'rgba(255,255,255,0.08)';
            ctx.fillRect(c * cw + 4, r * cw + 4, cw - 12, 8);
            // Grout line
            ctx.strokeStyle = 'rgba(42, 60, 62, 0.38)';
            ctx.lineWidth = 3;
            ctx.strokeRect(c * cw + 1.5, r * cw + 1.5, cw - 3, cw - 3);
          }
        }
      }, [3.2, 3.5]);
    }

    function createKitchenWallTex() {
      return makeCanvasTex(512, 512, (ctx, w, h) => {
        const rng = seededRng(302);
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#F5DE86');
        g.addColorStop(1, '#E8C96A');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 650; i++) {
          ctx.fillStyle = rng() > 0.5 ? 'rgba(255,248,210,0.10)' : 'rgba(180,136,42,0.06)';
          ctx.fillRect(rng() * w, rng() * h, 16 + rng() * 36, 4 + rng() * 10);
        }
      }, [2, 1]);
    }

    function createSubwayTileTex() {
      return makeCanvasTex(256, 256, (ctx, w, h) => {
        const rng = seededRng(303);
        ctx.fillStyle = '#EAE4D8';
        ctx.fillRect(0, 0, w, h);
        const rows = 8, cols = 4;
        const rh = h / rows, cw = w / cols;
        for (let r = 0; r < rows; r++) {
          const off = (r % 2) * (cw * 0.5);
          for (let c = -1; c <= cols; c++) {
            const v = 236 + Math.floor((rng() - 0.5) * 14);
            ctx.fillStyle = `rgb(${v},${v - 3},${v - 9})`;
            ctx.fillRect(c * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
          }
        }
      }, [3, 1.2]);
    }

    function createStickyNoteTex() {
      return makeCanvasTex(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#FFE854';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#F2CE36';
        ctx.fillRect(0, 0, w, 26);
        ctx.fillStyle = '#1E1A18';
        ctx.font = 'bold 48px "Comic Sans MS", "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText("DON'T", w * 0.5, h * 0.42);
        ctx.fillStyle = '#C81E1E';
        ctx.font = 'bold 52px "Comic Sans MS", "Trebuchet MS", sans-serif';
        ctx.fillText('MOVE!', w * 0.5, h * 0.72);
        ctx.strokeStyle = '#C81E1E';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(42, h * 0.87);
        ctx.lineTo(w - 42, h * 0.84);
        ctx.stroke();
      }, [1, 1], true);
    }

    function createKidDrawingTex() {
      return makeCanvasTex(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#FAF6EC';
        ctx.fillRect(0, 0, w, h);
        // Sun
        ctx.fillStyle = '#F6C438';
        ctx.beginPath(); ctx.arc(204, 52, 24, 0, Math.PI * 2); ctx.fill();
        // Grass
        ctx.fillStyle = '#56A84E';
        ctx.fillRect(0, 198, w, 58);
        // House
        ctx.fillStyle = '#6A94CC';
        ctx.fillRect(34, 118, 86, 80);
        ctx.fillStyle = '#CC4E38';
        ctx.beginPath(); ctx.moveTo(24, 120); ctx.lineTo(77, 68); ctx.lineTo(130, 120); ctx.closePath(); ctx.fill();
        // Stick figures
        ctx.strokeStyle = '#242A36'; ctx.lineWidth = 5;
        for (const [sx, sy, sc] of [[156, 152, 1.0], [192, 162, 0.85], [222, 174, 0.65]]) {
          ctx.beginPath(); ctx.arc(sx, sy - 20 * sc, 10 * sc, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(sx, sy - 10 * sc); ctx.lineTo(sx, sy + 18 * sc);
          ctx.moveTo(sx - 12 * sc, sy); ctx.lineTo(sx + 12 * sc, sy);
          ctx.moveTo(sx, sy + 18 * sc); ctx.lineTo(sx - 10 * sc, sy + 34 * sc);
          ctx.moveTo(sx, sy + 18 * sc); ctx.lineTo(sx + 10 * sc, sy + 34 * sc);
          ctx.stroke();
        }
      }, [1, 1], true);
    }

    function createClockTex() {
      return makeCanvasTex(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#38A2A2';
        ctx.beginPath(); ctx.arc(128, 128, 124, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF9EC';
        ctx.beginPath(); ctx.arc(128, 128, 104, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#243038'; ctx.lineWidth = 5;
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(128 + Math.cos(a) * 84, 128 + Math.sin(a) * 84);
          ctx.lineTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96);
          ctx.stroke();
        }
        ctx.lineWidth = 8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(94, 90); ctx.stroke();
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(164, 72); ctx.stroke();
        ctx.fillStyle = '#D4382C';
        ctx.beginPath(); ctx.arc(128, 128, 8, 0, Math.PI * 2); ctx.fill();
      }, [1, 1], true);
    }

    function createBedroomWoodTex() {
      return makeCanvasTex(512, 512, (ctx, w, h) => {
        const rng = seededRng(310);
        ctx.fillStyle = '#9C6D44';
        ctx.fillRect(0, 0, w, h);
        const rows = 14;
        const rh = h / rows;
        for (let i = 0; i < rows; i++) {
          const l = 38 + Math.floor(rng() * 11);
          ctx.fillStyle = `hsl(28, 42%, ${l}%)`;
          ctx.fillRect(0, i * rh + 1, w, rh - 2);
          ctx.fillStyle = 'rgba(34, 18, 6, 0.36)';
          ctx.fillRect(0, (i + 1) * rh - 1.5, w, 1.5);
          // Plank cross seam
          const sx = Math.floor(rng() * w);
          ctx.fillRect(sx, i * rh, 2, rh);
        }
      }, [3, 3]);
    }

    function createLavenderWallpaperTex() {
      return makeCanvasTex(512, 512, (ctx, w, h) => {
        const rng = seededRng(311);
        ctx.fillStyle = '#9BA8D2';
        ctx.fillRect(0, 0, w, h);
        for (let x = 0; x < w; x += 32) {
          ctx.fillStyle = 'rgba(128, 142, 194, 0.35)';
          ctx.fillRect(x, 0, 12, h);
        }
        // Soft subtle painted lavender blossoms
        for (let y = 24; y < h; y += 64) {
          for (let x = 20; x < w; x += 64) {
            const ox = x + ((y / 64) % 2) * 32;
            ctx.fillStyle = 'rgba(232, 236, 252, 0.24)';
            ctx.beginPath(); ctx.arc(ox, y, 5, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(ox - 5, y + 4, 3.5, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(ox + 5, y + 4, 3.5, 0, Math.PI * 2); ctx.fill();
          }
        }
        for (let i = 0; i < 400; i++) {
          ctx.fillStyle = `rgba(60, 72, 118, ${0.02 + rng() * 0.04})`;
          ctx.fillRect(rng() * w, rng() * h, 6, 6);
        }
      }, [3, 2]);
    }

    function createMasterQuiltTex() {
      return makeCanvasTex(512, 512, (ctx, w, h) => {
        const rng = seededRng(312);
        ctx.fillStyle = '#4A648E';
        ctx.fillRect(0, 0, w, h);
        // Subtle stitched diamond quilt pattern
        ctx.strokeStyle = 'rgba(220, 232, 250, 0.22)';
        ctx.lineWidth = 2;
        const step = 48;
        for (let i = -h; i < w + h; i += step) {
          ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + h, h); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(i, h); ctx.lineTo(i + h, 0); ctx.stroke();
        }
        for (let k = 0; k < 500; k++) {
          ctx.fillStyle = `rgba(255,255,255,${0.02 + rng() * 0.04})`;
          ctx.fillRect(rng() * w, rng() * h, 8, 4);
        }
      }, [1, 1], true);
    }

    function createStarryWallpaperTex() {
      return makeCanvasTex(512, 512, (ctx, w, h) => {
        const rng = seededRng(315);
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#121D3D');
        g.addColorStop(1, '#1B2B56');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        // Subtle vertical nursery stripe
        for (let x = 0; x < w; x += 48) {
          ctx.fillStyle = 'rgba(42, 64, 122, 0.16)';
          ctx.fillRect(x, 0, 18, h);
        }
        // Twinkling painted golden & pale-blue stars + crescent moons
        for (let i = 0; i < 65; i++) {
          const sx = rng() * w, sy = rng() * h;
          const r = 2 + rng() * 5.5;
          ctx.fillStyle = rng() > 0.35 ? 'rgba(255, 228, 124, 0.85)' : 'rgba(156, 224, 255, 0.72)';
          if (r > 5) {
            ctx.beginPath();
            for (let p = 0; p < 10; p++) {
              const ang = (p / 10) * Math.PI * 2 - Math.PI / 2;
              const rad = p % 2 === 0 ? r * 1.4 : r * 0.55;
              if (p === 0) ctx.moveTo(sx + Math.cos(ang) * rad, sy + Math.sin(ang) * rad);
              else ctx.lineTo(sx + Math.cos(ang) * rad, sy + Math.sin(ang) * rad);
            }
            ctx.closePath(); ctx.fill();
          } else {
            ctx.beginPath(); ctx.arc(sx, sy, r * 0.65, 0, Math.PI * 2); ctx.fill();
          }
        }
        // Crescent moons
        for (const [mx, my, mr] of [[96, 110, 16], [340, 210, 14], [190, 390, 15], [430, 420, 13]]) {
          ctx.fillStyle = 'rgba(255, 232, 138, 0.88)';
          ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#16244A';
          ctx.beginPath(); ctx.arc(mx + mr * 0.42, my - mr * 0.12, mr * 0.85, 0, Math.PI * 2); ctx.fill();
        }
      }, [2.5, 1.8]);
    }

    function createPolkaDotQuiltTex() {
      return makeCanvasTex(512, 512, (ctx, w, h) => {
        const rng = seededRng(318);
        ctx.fillStyle = '#E686AA';
        ctx.fillRect(0, 0, w, h);
        // Subtle quilted grid lines
        ctx.strokeStyle = 'rgba(255, 224, 236, 0.25)';
        ctx.lineWidth = 2;
        for (let i = 0; i <= w; i += 64) {
          ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
        }
        const dotColors = ['#FFF6E4', '#A2F0DC', '#FFE684', '#C6B8FF'];
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const cx = c * 64 + 32 + ((r % 2) ? 14 : -10);
            const cy = r * 64 + 32;
            ctx.fillStyle = dotColors[(r * 3 + c) % dotColors.length];
            ctx.beginPath();
            ctx.arc(cx, cy, 12 + rng() * 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }, [1, 1], true);
    }

    function createDigitalClockTex() {
      return makeCanvasTex(256, 128, (ctx, w, h) => {
        ctx.fillStyle = '#10141C';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#364458'; ctx.lineWidth = 6;
        ctx.strokeRect(6, 6, w - 12, h - 12);
        ctx.shadowColor = '#FF3838';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#FF4646';
        ctx.font = 'bold 74px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('3:00', w * 0.5, h * 0.54);
      }, [1, 1], true);
    }

    function createHallGlowTex() {
      return makeCanvasTex(512, 512, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        // Warm trapezoid spill fading away from the door crack (top edge y=0 -> bottom y=h)
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0.0, 'rgba(255, 222, 130, 0.98)');
        g.addColorStop(0.14, 'rgba(255, 174, 68, 0.78)');
        g.addColorStop(0.55, 'rgba(255, 130, 32, 0.30)');
        g.addColorStop(1.0, 'rgba(255, 110, 20, 0.0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(w * 0.14, 0);
        ctx.lineTo(w * 0.86, 0);
        ctx.lineTo(w * 0.98, h);
        ctx.lineTo(w * 0.02, h);
        ctx.closePath();
        ctx.fill();
        // Hot bright line directly at threshold crack
        ctx.fillStyle = 'rgba(255, 248, 210, 0.95)';
        ctx.fillRect(w * 0.14, 0, w * 0.72, 22);
      }, [1, 1], true);
    }

    function createDoorNumTex() {
      return makeCanvasTex(256, 160, (ctx, w, h) => {
        ctx.fillStyle = '#241812';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#E8BE54';
        ctx.lineWidth = 10;
        ctx.strokeRect(10, 10, w - 20, h - 20);
        ctx.fillStyle = '#F8D46A';
        ctx.font = 'bold 96px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('27', w * 0.5, h * 0.54);
      }, [1, 1], true);
    }

    function createPoliceDoorTex() {
      return makeCanvasTex(512, 256, (ctx, w, h) => {
        ctx.fillStyle = '#F4F6FA';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#182438';
        ctx.fillRect(0, h - 34, w, 18);
        ctx.fillStyle = '#E6B83A';
        ctx.fillRect(0, h - 42, w, 6);
        ctx.fillStyle = '#142034';
        ctx.font = 'bold 74px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('POLICE', w * 0.56, h * 0.44);
        // Gold 5-point sheriff star on left
        const sx = 92, sy = h * 0.44;
        ctx.fillStyle = '#EAB838';
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
          const r = i % 2 === 0 ? 34 : 15;
          if (i === 0) ctx.moveTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
          else ctx.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#8C6210'; ctx.lineWidth = 3; ctx.stroke();
      }, [1, 1], true);
    }

    function createForSaleTex() {
      return makeCanvasTex(512, 340, (ctx, w, h) => {
        ctx.fillStyle = '#FAF8F2';
        ctx.fillRect(0, 0, w, h);
        // Crisp red top & bottom header bars
        ctx.fillStyle = '#C82222';
        ctx.fillRect(14, 14, w - 28, 72);
        ctx.fillRect(14, h - 48, w - 28, 34);
        ctx.strokeStyle = '#1C2E4A';
        ctx.lineWidth = 8;
        ctx.strokeRect(10, 10, w - 20, h - 20);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 42px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('REALTY', w * 0.5, 52);
        ctx.fillStyle = '#162844';
        ctx.font = '900 94px Arial, sans-serif';
        ctx.fillText('FOR SALE', w * 0.5, h * 0.57);
        ctx.fillStyle = '#FFF5E0';
        ctx.font = 'bold 20px Arial, sans-serif';
        ctx.fillText('555-0127  •  CALL TODAY', w * 0.5, h - 30);
      }, [1, 1], true);
    }

    function createSoldBannerTex() {
      return makeCanvasTex(512, 176, (ctx, w, h) => {
        ctx.fillStyle = '#D91C1C';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 12;
        ctx.strokeRect(10, 10, w - 20, h - 20);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 112px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('SOLD!', w * 0.5, h * 0.54);
      }, [1, 1], true);
    }

    function createDrivewayTex() {
      return makeCanvasTex(512, 512, (ctx, w, h) => {
        const rng = seededRng(325);
        ctx.fillStyle = '#9EA5AE';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 2400; i++) {
          const v = 135 + Math.floor(rng() * 44);
          ctx.fillStyle = `rgba(${v},${v},${v + 4},0.35)`;
          ctx.fillRect(rng() * w, rng() * h, 4, 4);
        }
        ctx.strokeStyle = 'rgba(62, 68, 76, 0.55)';
        ctx.lineWidth = 4;
        for (let y = 0; y < h; y += 128) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, h); ctx.stroke();
      }, [1.5, 4]);
    }

    function createRoofShingleTex() {
      return makeCanvasTex(512, 512, (ctx, w, h) => {
        const rng = seededRng(330);
        ctx.fillStyle = '#384252';
        ctx.fillRect(0, 0, w, h);
        const rows = 16, cols = 8;
        const rh = h / rows, cw = w / cols;
        for (let r = 0; r < rows; r++) {
          const off = (r % 2) * (cw * 0.5);
          for (let c = -1; c <= cols; c++) {
            const v = 50 + Math.floor(rng() * 18);
            ctx.fillStyle = `rgb(${v},${v + 8},${v + 18})`;
            ctx.fillRect(c * cw + off + 1, r * rh + 1, cw - 2, rh - 3);
            ctx.fillStyle = 'rgba(12, 16, 26, 0.55)';
            ctx.fillRect(c * cw + off, (r + 1) * rh - 3, cw, 3);
          }
        }
      }, [6, 3]);
    }

    function createBatWoodTex() {
      return makeCanvasTex(256, 512, (ctx, w, h) => {
        const rng = seededRng(340);
        const g = ctx.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, '#C28A48');
        g.addColorStop(0.5, '#E4B26E');
        g.addColorStop(1, '#BA8040');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        // Vertical ash wood grain lines
        for (let i = 0; i < 65; i++) {
          ctx.strokeStyle = `rgba(110, 62, 22, ${0.14 + rng() * 0.18})`;
          ctx.lineWidth = 1.5 + rng() * 2;
          const x = rng() * w;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.bezierCurveTo(x + (rng() - 0.5) * 14, h * 0.33, x + (rng() - 0.5) * 14, h * 0.66, x, h);
          ctx.stroke();
        }
        // Classic vintage dark brand ring on barrel
        ctx.fillStyle = 'rgba(42, 24, 10, 0.72)';
        ctx.fillRect(0, h * 0.28, w, 10);
        ctx.fillRect(0, h * 0.32, w, 4);
      }, [1, 1], true);
    }

    // Shared materials
    const woodFloorMat = new THREE.MeshStandardMaterial({ map: createBedroomWoodTex(), roughness: 0.56 });
    const kitchenWallMat = new THREE.MeshStandardMaterial({ map: createKitchenWallTex(), roughness: 0.74 });
    const kitchenTileMat = new THREE.MeshStandardMaterial({ map: createKitchenTileTex(), roughness: 0.42 });
    const lavenderWallMat = new THREE.MeshStandardMaterial({ map: createLavenderWallpaperTex(), roughness: 0.76 });
    const starryWallMat = new THREE.MeshStandardMaterial({ map: createStarryWallpaperTex(), roughness: 0.78 });
    const ceilingWhiteMat = new THREE.MeshStandardMaterial({ color: '#F0ECE2', roughness: 0.86, side: THREE.FrontSide });
    const ceilingNightMat = new THREE.MeshStandardMaterial({ color: '#142042', roughness: 0.88, side: THREE.FrontSide });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#B4DCF6', roughness: 0.12, metalness: 0.18, transparent: true, opacity: 0.42 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#DCE4EC', roughness: 0.22, metalness: 0.86 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#ECC24E', roughness: 0.24, metalness: 0.82, emissive: '#5C3E08', emissiveIntensity: 0.14 });
    const darkWalnutMat = new THREE.MeshStandardMaterial({ color: '#5E381E', roughness: 0.54 });
    const medOakMat = new THREE.MeshStandardMaterial({ color: '#8A5A32', roughness: 0.56 });

    function addBox(parent, w, h, d, mat, x, y, z, cast, recv) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      if (cast) m.castShadow = true;
      if (recv !== false) m.receiveShadow = true;
      parent.add(m);
      return m;
    }

    function addCeilingPlane(parent, w, d, mat, x, y, z) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
      m.rotation.x = Math.PI / 2; // normal points -Y (visible from inside, dolls-house clear from above)
      m.position.set(x, y, z);
      parent.add(m);
      return m;
    }

    // =========================================================================
    // 1. KITCHEN (x in [-9.8..-4.65], z in [-5.8..-0.1], y in [0..4.4])
    // Connected via open Living Room archway at x=-4.6, z in [-3.6..-1.8]
    // =========================================================================
    const kitchenGroup = new THREE.Group();
    kitchenGroup.name = 'Kitchen';
    roomsGroup.add(kitchenGroup);

    // Chequered teal & cream tile floor (top y = 0.075)
    addBox(kitchenGroup, 5.20, 0.07, 5.74, kitchenTileMat, -7.27, 0.04, -2.95, false, true);

    // Kitchen interior walls (yellow painted)
    // West wall (x = -9.85) segmented around sink window (z in [-3.7..-2.1], y in [1.55..2.85])
    addBox(kitchenGroup, 0.16, 4.4, 2.15, kitchenWallMat, -9.85, 2.2, -4.775, false, true);
    addBox(kitchenGroup, 0.16, 4.4, 2.10, kitchenWallMat, -9.85, 2.2, -1.05, false, true);
    addBox(kitchenGroup, 0.16, 1.55, 1.65, kitchenWallMat, -9.85, 0.775, -2.9, false, true);
    addBox(kitchenGroup, 0.16, 1.55, 1.65, kitchenWallMat, -9.85, 3.625, -2.9, false, true);
    // Sink window white trim + glass
    addBox(kitchenGroup, 0.22, 0.08, 1.72, trimMat, -9.85, 1.55, -2.9, false, true);
    addBox(kitchenGroup, 0.22, 0.08, 1.72, trimMat, -9.85, 2.86, -2.9, false, true);
    addBox(kitchenGroup, 0.20, 1.32, 0.08, trimMat, -9.85, 2.20, -3.72, false, true);
    addBox(kitchenGroup, 0.20, 1.32, 0.08, trimMat, -9.85, 2.20, -2.08, false, true);
    addBox(kitchenGroup, 0.06, 1.24, 0.05, trimMat, -9.84, 2.20, -2.9, false, false);
    addBox(kitchenGroup, 0.06, 0.05, 1.60, trimMat, -9.84, 2.20, -2.9, false, false);
    const kWinGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.60, 1.26), glassMat);
    kWinGlass.rotation.y = Math.PI / 2;
    kWinGlass.position.set(-9.84, 2.20, -2.9);
    kitchenGroup.add(kWinGlass);

    // North/Back kitchen wall (z = -5.80) segmented around Back Door (x in [-9.08..-8.12], y in [0..2.32])
    addBox(kitchenGroup, 0.80, 4.4, 0.16, kitchenWallMat, -9.48, 2.2, -5.80, false, true);
    addBox(kitchenGroup, 3.44, 4.4, 0.16, kitchenWallMat, -6.40, 2.2, -5.80, false, true);
    addBox(kitchenGroup, 1.00, 2.08, 0.16, kitchenWallMat, -8.60, 3.36, -5.80, false, true);

    // South/Front kitchen interior wall (z = -0.14) + exterior blue clapboard continuation (x in [-9.92..-5.25])
    // Note: burglar_scene.js already has exterior wall x in [-5.25..-1.75], so ending at -5.25 avoids any z-fighting!
    addBox(kitchenGroup, 5.18, 4.4, 0.10, kitchenWallMat, -7.28, 2.2, -0.14, false, true);
    addBox(kitchenGroup, 4.68, 5.2, 0.22, clapMat, -7.59, 2.6, 0.0, true, true);
    // Corner trim post on exterior far-left corner
    addBox(kitchenGroup, 0.18, 5.2, 0.28, trimMat, -9.93, 2.6, 0.02, true, true);

    // White baseboards & Kitchen Archway Casing (on Kitchen side of Living Room leftWall x=-4.6)
    addBox(kitchenGroup, 0.06, 0.16, 5.6, trimMat, -9.76, 0.155, -2.95, false, true);
    addBox(kitchenGroup, 3.4, 0.16, 0.06, trimMat, -6.4, 0.155, -5.70, false, true);
    addBox(kitchenGroup, 0.12, 2.55, 0.12, trimMat, -4.68, 1.32, -3.64, false, true);
    addBox(kitchenGroup, 0.12, 2.55, 0.12, trimMat, -4.68, 1.32, -1.76, false, true);
    addBox(kitchenGroup, 0.14, 0.14, 2.02, trimMat, -4.68, 2.56, -2.70, false, true);

    // Kitchen ceiling + retro pendant lamp
    addCeilingPlane(kitchenGroup, 5.26, 5.76, ceilingWhiteMat, -7.27, 4.4, -2.95);
    const kCord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.82, 8), new THREE.MeshStandardMaterial({ color: '#242A32' }));
    kCord.position.set(-7.3, 3.99, -2.85);
    const kShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.24, 18, 1, true),
      new THREE.MeshStandardMaterial({ color: '#2C8C8C', roughness: 0.42, side: THREE.DoubleSide })
    );
    kShade.position.set(-7.3, 3.55, -2.85);
    const kBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 10, 8),
      new THREE.MeshStandardMaterial({ color: '#FFF4D2', emissive: '#FFD882', emissiveIntensity: 1.4 })
    );
    kBulb.position.set(-7.3, 3.48, -2.85);
    const kitchenFillLight = new THREE.PointLight('#FFE8C4', 0.65, 6.8, 1.4);
    kitchenFillLight.position.set(-7.3, 3.25, -2.85);
    kitchenGroup.add(kCord, kShade, kBulb, kitchenFillLight);

    // Back Door w/ Glass Pane at (x = -8.6, z = -5.75)
    const backDoorGroup = new THREE.Group();
    backDoorGroup.position.set(-8.6, 0.075, -5.75);
    addBox(backDoorGroup, 1.06, 0.08, 0.22, trimMat, 0, 2.26, 0, false, true);
    addBox(backDoorGroup, 0.08, 2.28, 0.22, trimMat, -0.50, 1.14, 0, false, true);
    addBox(backDoorGroup, 0.08, 2.28, 0.22, trimMat, 0.50, 1.14, 0, false, true);
    const backDoorMat = new THREE.MeshStandardMaterial({ color: '#F2EFE8', roughness: 0.52 });
    // Lower solid door panel + side stiles + top rail framing upper 4-pane window
    addBox(backDoorGroup, 0.92, 1.06, 0.07, backDoorMat, 0, 0.53, 0, true, true);
    addBox(backDoorGroup, 0.13, 0.96, 0.07, backDoorMat, -0.395, 1.54, 0, true, true);
    addBox(backDoorGroup, 0.13, 0.96, 0.07, backDoorMat, 0.395, 1.54, 0, true, true);
    addBox(backDoorGroup, 0.92, 0.22, 0.07, backDoorMat, 0, 2.13, 0, true, true);
    addBox(backDoorGroup, 0.68, 0.04, 0.05, backDoorMat, 0, 1.54, 0, false, true);
    addBox(backDoorGroup, 0.04, 0.96, 0.05, backDoorMat, 0, 1.54, 0, false, true);
    const bdGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.96), glassMat);
    bdGlass.position.set(0, 1.54, 0.01);
    const bdKnob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), brassMat);
    bdKnob.position.set(0.36, 0.96, 0.06);
    backDoorGroup.add(bdGlass, bdKnob);
    kitchenGroup.add(backDoorGroup);

    // Kitchen Counter + Sink + Red Mug along x = -9.4 (z in [-4.52..-0.55] so Fridge has 100% clear path at z=-5.15!)
    const cabinetMat = new THREE.MeshStandardMaterial({ color: '#F4EFE4', roughness: 0.56 });
    const butcherMat = new THREE.MeshStandardMaterial({ color: '#B87C44', roughness: 0.50 });
    const counterGroup = new THREE.Group();
    counterGroup.position.set(-9.40, 0.075, -2.54);
    addBox(counterGroup, 0.74, 0.86, 3.96, cabinetMat, 0, 0.43, 0, true, true);
    // Butcher-block top (y = 0.89, world y = 0.965) split cleanly around sink cutout (z = -0.36)
    addBox(counterGroup, 0.80, 0.06, 1.48, butcherMat, 0.02, 0.89, -1.25, true, true);
    addBox(counterGroup, 0.80, 0.06, 1.72, butcherMat, 0.02, 0.89, 1.13, true, true);
    addBox(counterGroup, 0.16, 0.06, 0.82, butcherMat, -0.30, 0.89, -0.10, false, true);
    addBox(counterGroup, 0.14, 0.06, 0.82, butcherMat, 0.35, 0.89, -0.10, false, true);
    // Cabinet drawer & door reliefs + chrome pulls
    for (let i = 0; i < 4; i++) {
      const dz = -1.45 + i * 0.96;
      addBox(counterGroup, 0.03, 0.54, 0.82, trimMat, 0.375, 0.36, dz, false, true);
      addBox(counterGroup, 0.03, 0.16, 0.82, trimMat, 0.375, 0.74, dz, false, true);
      addBox(counterGroup, 0.03, 0.03, 0.16, chromeMat, 0.40, 0.74, dz, false, false);
      addBox(counterGroup, 0.03, 0.12, 0.025, chromeMat, 0.40, 0.48, dz + 0.30, false, false);
    }
    // Recessed Stainless Steel Sink Basin + Curved Chrome Faucet (centered at world z ~ -2.64)
    const sinkMetal = new THREE.MeshStandardMaterial({ color: '#BCC6D0', roughness: 0.28, metalness: 0.78 });
    addBox(counterGroup, 0.52, 0.04, 0.76, sinkMetal, 0.02, 0.76, -0.10, false, true);
    addBox(counterGroup, 0.54, 0.16, 0.04, sinkMetal, 0.02, 0.84, -0.48, false, true);
    addBox(counterGroup, 0.54, 0.16, 0.04, sinkMetal, 0.02, 0.84, 0.28, false, true);
    addBox(counterGroup, 0.04, 0.16, 0.76, sinkMetal, -0.24, 0.84, -0.10, false, true);
    addBox(counterGroup, 0.04, 0.16, 0.76, sinkMetal, 0.28, 0.84, -0.10, false, true);
    const faucetBase = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.24, 10), chromeMat);
    faucetBase.position.set(-0.27, 1.03, -0.10);
    const faucetArc = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 14, Math.PI), chromeMat);
    faucetArc.position.set(-0.16, 1.15, -0.10);
    counterGroup.add(faucetBase, faucetArc);

    // Subway tile backsplash along west wall behind counter
    addBox(counterGroup, 0.04, 0.62, 3.94, new THREE.MeshStandardMaterial({ map: createSubwayTileTex(), roughness: 0.35 }), -0.37, 1.23, 0, false, true);

    // Upper wall cabinets flanking the sink window
    addBox(counterGroup, 0.42, 0.92, 0.95, cabinetMat, -0.17, 2.38, -1.56, true, true);
    addBox(counterGroup, 0.42, 0.92, 1.38, cabinetMat, -0.17, 2.38, 1.28, true, true);

    // Red Ceramic Mug + Cutting Board + Dish Soap on Counter
    const redMugMat = new THREE.MeshStandardMaterial({ color: '#D62822', roughness: 0.34 });
    const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.15, 14), redMugMat);
    mugBody.position.set(0.18, 0.995, 0.74); mugBody.castShadow = true;
    const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.015, 8, 12), redMugMat);
    mugHandle.position.set(0.18, 0.995, 0.82); mugHandle.rotation.y = Math.PI / 2;
    const mugCoffee = new THREE.Mesh(new THREE.CircleGeometry(0.066, 12), new THREE.MeshStandardMaterial({ color: '#382012', roughness: 0.2 }));
    mugCoffee.rotation.x = -Math.PI / 2; mugCoffee.position.set(0.18, 1.062, 0.74);
    const soapBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.048, 0.18, 10), new THREE.MeshStandardMaterial({ color: '#42C898', roughness: 0.3 }));
    soapBottle.position.set(-0.20, 1.01, 0.36);
    addBox(counterGroup, 0.34, 0.025, 0.46, new THREE.MeshStandardMaterial({ color: '#D49E62', roughness: 0.6 }), 0.08, 0.935, 1.32, false, true);
    counterGroup.add(mugBody, mugHandle, mugCoffee, soapBottle);
    kitchenGroup.add(counterGroup);

    // Retro Kitchen Wall Clock above wall phone area
    const wallClock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.06, 20),
      [
        new THREE.MeshStandardMaterial({ color: '#2F9494', roughness: 0.4 }),
        new THREE.MeshStandardMaterial({ map: createClockTex(), roughness: 0.35 }),
        new THREE.MeshStandardMaterial({ color: '#243038' })
      ]
    );
    wallClock.rotation.x = Math.PI / 2;
    wallClock.position.set(-6.15, 2.75, -5.69);
    kitchenGroup.add(wallClock);

    // Red Retro Wall Phone at (x = -5.6, y = 1.62, z = -5.68) + Removable phoneHandset!
    const phoneRedMat = new THREE.MeshStandardMaterial({ color: '#D4221E', roughness: 0.30, metalness: 0.08 });
    const wallPhoneBase = new THREE.Group();
    wallPhoneBase.position.set(-5.6, 1.56, -5.68);
    addBox(wallPhoneBase, 0.22, 0.30, 0.11, phoneRedMat, 0, 0, 0, true, true);
    // Rotary dial plate
    const dialPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.025, 16), new THREE.MeshStandardMaterial({ color: '#F6F2E8', roughness: 0.35 }));
    dialPlate.rotation.x = Math.PI / 2;
    dialPlate.position.set(0, -0.04, 0.062);
    const dialCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 12), chromeMat);
    dialCenter.rotation.x = Math.PI / 2;
    dialCenter.position.set(0, -0.04, 0.065);
    // Chrome cradle hooks at top
    addBox(wallPhoneBase, 0.022, 0.05, 0.06, chromeMat, -0.05, 0.16, 0.03, false, false);
    addBox(wallPhoneBase, 0.022, 0.05, 0.06, chromeMat, 0.05, 0.16, 0.03, false, false);
    // Coiled cord hanging under wall phone
    for (let c = 0; c < 6; c++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.006, 6, 10), phoneRedMat);
      coil.position.set(-0.04, -0.18 - c * 0.036, 0.03);
      coil.rotation.x = Math.PI * 0.35;
      wallPhoneBase.add(coil);
    }
    wallPhoneBase.add(dialPlate, dialCenter);
    kitchenGroup.add(wallPhoneBase);

    // Removable phoneHandset placed directly in group (world space) at (-5.6, 1.62, -5.60)
    const phoneHandset = new THREE.Group();
    phoneHandset.name = 'phoneHandset';
    phoneHandset.position.set(-5.6, 1.72, -5.60);
    const hsBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 10), phoneRedMat);
    hsBar.rotation.z = Math.PI / 2;
    hsBar.castShadow = true;
    const hsEar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.065, 12), phoneRedMat);
    hsEar.rotation.x = Math.PI / 2; hsEar.position.set(-0.11, 0, -0.02);
    const hsMouth = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.065, 12), phoneRedMat);
    hsMouth.rotation.x = Math.PI / 2; hsMouth.position.set(0.11, 0, -0.02);
    const hsGrilleL = new THREE.Mesh(new THREE.CircleGeometry(0.03, 10), new THREE.MeshStandardMaterial({ color: '#241818' }));
    hsGrilleL.position.set(-0.11, 0, -0.054); hsGrilleL.rotation.y = Math.PI;
    const hsGrilleR = hsGrilleL.clone();
    hsGrilleR.position.set(0.11, 0, -0.054);
    phoneHandset.add(hsBar, hsEar, hsMouth, hsGrilleL, hsGrilleR);
    group.add(phoneHandset);

    // HERO PROP: Chunky Teal 3D Fridge (fridge) at (-7.2, 0.075, -5.15) -> slides to x = -8.55!
    const fridge = new THREE.Group();
    fridge.name = 'fridge';
    fridge.position.set(-7.2, 0.075, -5.15);
    const fridgeTealMat = new THREE.MeshStandardMaterial({ color: '#3AA6A6', roughness: 0.34, metalness: 0.14 });
    const fridgeDarkMat = new THREE.MeshStandardMaterial({ color: '#256E70', roughness: 0.45 });
    const gasketMat = new THREE.MeshStandardMaterial({ color: '#1E282E', roughness: 0.82 });

    // Main fridge chassis (width = 1.00, height = 2.00, depth = 0.84 -> zero collision at x=-8.55)
    addBox(fridge, 1.00, 1.98, 0.78, fridgeTealMat, 0, 1.01, -0.03, true, true);
    addBox(fridge, 0.96, 0.06, 0.74, gasketMat, 0, 0.03, -0.02, false, true); // kickplate
    // Slightly rounded retro top cap
    const fTopCap = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.06, 0.80), fridgeTealMat);
    fTopCap.position.set(0, 2.01, -0.01);
    fridge.add(fTopCap);
    // Upper freezer door + lower fridge door protruding slightly in +Z with rubber gasket seam
    addBox(fridge, 0.98, 0.56, 0.09, fridgeTealMat, 0, 1.70, 0.39, true, true);
    addBox(fridge, 0.98, 1.32, 0.09, fridgeTealMat, 0, 0.73, 0.39, true, true);
    addBox(fridge, 0.96, 0.03, 0.06, gasketMat, 0, 1.405, 0.38, false, false);
    // Chunky chrome retro handles
    addBox(fridge, 0.04, 0.30, 0.06, chromeMat, -0.38, 1.68, 0.47, true, false);
    addBox(fridge, 0.04, 0.54, 0.06, chromeMat, -0.38, 1.02, 0.47, true, false);
    addBox(fridge, 0.18, 0.04, 0.03, chromeMat, 0, 1.88, 0.44, false, false); // retro chrome logo badge
    // Sticky note "DON'T MOVE!" on upper door (prominent & legible!)
    const stickyNote = new THREE.Mesh(
      new THREE.PlaneGeometry(0.30, 0.30),
      new THREE.MeshStandardMaterial({ map: createStickyNoteTex(), roughness: 0.78 })
    );
    stickyNote.position.set(0.14, 1.66, 0.442);
    stickyNote.rotation.z = -0.09;
    fridge.add(stickyNote);
    // Child's crayon drawing pinned on lower door
    const kidArt = new THREE.Mesh(
      new THREE.PlaneGeometry(0.36, 0.38),
      new THREE.MeshStandardMaterial({ map: createKidDrawingTex(), roughness: 0.85 })
    );
    kidArt.position.set(0.08, 1.02, 0.442);
    kidArt.rotation.z = 0.05;
    fridge.add(kidArt);
    // Colorful fridge magnets
    const magColors = ['#E63946', '#F4C430', '#3B82F6', '#42C87A', '#FF7B54'];
    for (const [mx, my, ci] of [[0.14, 1.80, 0], [-0.14, 1.56, 1], [0.08, 1.21, 2], [0.28, 0.84, 3], [-0.16, 0.76, 4]]) {
      const mag = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, 0.018, 12),
        new THREE.MeshStandardMaterial({ color: magColors[ci], roughness: 0.35 })
      );
      mag.rotation.x = Math.PI / 2;
      mag.position.set(mx, my, 0.448);
      fridge.add(mag);
    }
    group.add(fridge);

    // =========================================================================
    // 2. RIGHT CORRIDOR, FRONT FACADE, LAWN, SIGNPOST, KEY & POLICE CRUISER (x in [+3.25..+15.0])
    // Connected via open right Living Room doorway at x = +3.2, z in [-3.4..-1.9]
    // =========================================================================
    const frontGroup = new THREE.Group();
    frontGroup.name = 'FrontFacadeAndLawn';
    roomsGroup.add(frontGroup);

    // 2A) Right Entry Corridor interior (x in [3.29..8.4], z in [-4.5..-0.1])
    addBox(frontGroup, 5.15, 0.07, 4.46, woodFloorMat, 5.86, 0.04, -2.30, false, true);
    const hallWallMat = new THREE.MeshStandardMaterial({ color: '#E8DFCF', roughness: 0.76 });
    addBox(frontGroup, 5.20, 4.4, 0.16, hallWallMat, 5.88, 2.2, -4.52, false, true); // corridor back wall
    addBox(frontGroup, 0.16, 4.4, 4.50, hallWallMat, 8.46, 2.2, -2.30, false, true); // corridor east wall
    addCeilingPlane(frontGroup, 5.20, 4.50, ceilingWhiteMat, 5.88, 4.4, -2.30);
    // White doorway trim around right Living Room portal (x = 3.30, z in [-3.4..-1.9])
    addBox(frontGroup, 0.10, 2.58, 0.12, trimMat, 3.30, 1.32, -3.44, false, true);
    addBox(frontGroup, 0.10, 2.58, 0.12, trimMat, 3.30, 1.32, -1.86, false, true);
    addBox(frontGroup, 0.12, 0.12, 1.70, trimMat, 3.30, 2.60, -2.65, false, true);
    // Entry console table & mirror against corridor back wall (z = -4.25, completely clear of walk path!)
    addBox(frontGroup, 1.20, 0.06, 0.42, medOakMat, 5.9, 0.86, -4.22, true, true);
    for (const lx of [-0.52, 0.52]) {
      addBox(frontGroup, 0.06, 0.84, 0.06, darkWalnutMat, 5.9 + lx, 0.44, -4.06, false, true);
      addBox(frontGroup, 0.06, 0.84, 0.06, darkWalnutMat, 5.9 + lx, 0.44, -4.38, false, true);
    }
    const mirrorFrame = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 10, 24), brassMat);
    mirrorFrame.position.set(5.9, 1.72, -4.41);
    const mirrorGlass = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24), new THREE.MeshStandardMaterial({ color: '#BBD0E6', roughness: 0.12, metalness: 0.72 }));
    mirrorGlass.position.set(5.9, 1.72, -4.42);
    frontGroup.add(mirrorFrame, mirrorGlass);

    // 2B) Exterior Blue Clapboard Front Facade (z = 0.0, x in [+3.05..+14.0])
    // Note: burglar_scene.js addWallBlock(1.45, 2.6, 3.2, 5.2) ends cleanly at x = +3.05!
    // Split around Front Door #27 opening (x in [6.82..7.98], y in [0..2.46])
    addBox(frontGroup, 3.77, 5.2, 0.22, clapMat, 4.935, 2.6, 0.0, true, true); // x: 3.05..6.82
    addBox(frontGroup, 1.16, 2.74, 0.22, clapMat, 7.40, 3.83, 0.0, true, true); // above door y: 2.46..5.2
    addBox(frontGroup, 6.02, 5.2, 0.22, clapMat, 10.99, 2.6, 0.0, true, true); // x: 7.98..14.00
    // Exterior white corner trim posts & foundation skirt
    addBox(frontGroup, 0.18, 5.2, 0.28, trimMat, 14.02, 2.6, 0.02, true, true);
    addBox(frontGroup, 11.0, 0.22, 0.26, new THREE.MeshStandardMaterial({ color: '#78828E', roughness: 0.88 }), 8.55, 0.11, 0.02, false, true);
    // Exterior east side return wall (x = 14.0) for clean 3D depth
    addBox(frontGroup, 0.22, 5.2, 11.6, clapMat, 14.0, 2.6, -5.8, true, true);

    // Colonial Exterior Front Windows with Shutters (at x = 4.95, 9.95, 12.25)
    const shutterMat = new THREE.MeshStandardMaterial({ color: '#1E3352', roughness: 0.62 });
    const winPaneWarmMat = new THREE.MeshStandardMaterial({ color: '#7EA6CE', emissive: '#3C5A7A', emissiveIntensity: 0.25, roughness: 0.22, metalness: 0.3 });
    for (const wx of [4.95, 9.95, 12.25]) {
      const wg = new THREE.Group();
      wg.position.set(wx, 2.38, 0.12);
      addBox(wg, 1.14, 1.38, 0.06, trimMat, 0, 0, 0, false, true);
      addBox(wg, 0.98, 1.22, 0.04, winPaneWarmMat, 0, 0, 0.02, false, false);
      addBox(wg, 0.98, 0.05, 0.06, trimMat, 0, 0, 0.04, false, false);
      addBox(wg, 0.05, 1.22, 0.06, trimMat, 0, 0, 0.04, false, false);
      addBox(wg, 1.24, 0.08, 0.12, trimMat, 0, -0.71, 0.04, true, true); // sill
      addBox(wg, 0.34, 1.34, 0.05, shutterMat, -0.74, 0, 0.02, true, true);
      addBox(wg, 0.34, 1.34, 0.05, shutterMat, 0.74, 0, 0.02, true, true);
      frontGroup.add(wg);
    }

    // Pitched Roof Overhang across entire house facade (x in [-10.3..+14.4])
    const roofShingleMat = new THREE.MeshStandardMaterial({ map: createRoofShingleTex(), roughness: 0.84 });
    const frontRoofSlope = new THREE.Mesh(new THREE.BoxGeometry(24.8, 0.18, 6.8), roofShingleMat);
    frontRoofSlope.position.set(2.05, 6.12, -2.32);
    frontRoofSlope.rotation.x = 0.36;
    frontRoofSlope.castShadow = true; frontRoofSlope.receiveShadow = true;
    // White eaves fascia board & gutter
    addBox(frontGroup, 24.9, 0.22, 0.14, trimMat, 2.05, 5.10, 0.86, true, true);
    frontGroup.add(frontRoofSlope);

    // Front Porch Overhang, White Columns, Steps down to Front Grass (y = 0) & Walkway
    const porchMat = new THREE.MeshStandardMaterial({ color: '#9BA3AE', roughness: 0.84 });
    const porchWoodMat = new THREE.MeshStandardMaterial({ color: '#D8D4C8', roughness: 0.65 });
    // Porch deck (top y = 0.24)
    addBox(frontGroup, 4.0, 0.24, 2.12, porchMat, 7.40, 0.12, 1.12, true, true);
    // Two descending steps down to grass (y = 0)
    addBox(frontGroup, 1.95, 0.16, 0.36, porchMat, 7.40, 0.08, 2.34, true, true);
    addBox(frontGroup, 1.95, 0.08, 0.36, porchMat, 7.40, 0.04, 2.70, true, true);
    // Stone walkway out to front lawn
    for (let s = 0; s < 7; s++) {
      addBox(frontGroup, 1.38, 0.04, 0.64, porchMat, 7.40, 0.02, 3.25 + s * 0.74, false, true);
    }
    // Porch columns & pediment awning roof
    for (const px of [5.62, 9.18]) {
      addBox(frontGroup, 0.18, 2.72, 0.18, trimMat, px, 1.60, 1.98, true, true);
      addBox(frontGroup, 0.26, 0.12, 0.26, trimMat, px, 0.30, 1.98, false, true);
      addBox(frontGroup, 0.26, 0.12, 0.26, trimMat, px, 2.94, 1.98, false, true);
    }
    // Porch low side railings (leaving center x in [6.4..8.4] completely open)
    for (const [rx, rw] of [[6.02, 0.78], [8.78, 0.78]]) {
      addBox(frontGroup, rw, 0.07, 0.07, porchWoodMat, rx, 0.96, 1.98, true, true);
      addBox(frontGroup, rw, 0.06, 0.06, porchWoodMat, rx, 0.34, 1.98, false, true);
      for (let b = -0.3; b <= 0.31; b += 0.15) {
        addBox(frontGroup, 0.04, 0.62, 0.04, porchWoodMat, rx + b, 0.65, 1.98, false, true);
      }
    }
    // Porch pitched awning roof
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(4.36, 0.14, 2.48), roofShingleMat);
    porchRoof.position.set(7.40, 3.24, 1.15);
    porchRoof.rotation.x = 0.22;
    porchRoof.castShadow = true; porchRoof.receiveShadow = true;
    addBox(frontGroup, 4.38, 0.18, 0.10, trimMat, 7.40, 2.98, 2.34, true, true);
    frontGroup.add(porchRoof);

    // Warm Porch Lantern Sconce beside Red Front Door
    const lanternGroup = new THREE.Group();
    lanternGroup.position.set(8.34, 2.02, 0.22);
    const ironMat = new THREE.MeshStandardMaterial({ color: '#1C222A', roughness: 0.45, metalness: 0.65 });
    addBox(lanternGroup, 0.12, 0.26, 0.04, ironMat, 0, 0, -0.08, false, false);
    addBox(lanternGroup, 0.16, 0.22, 0.16, new THREE.MeshStandardMaterial({ color: '#FFE4A2', emissive: '#FFBE48', emissiveIntensity: 1.5, roughness: 0.2 }), 0, -0.02, 0.04, false, false);
    const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.12, 4), ironMat);
    lanternCap.rotation.y = Math.PI / 4; lanternCap.position.set(0, 0.14, 0.04);
    lanternGroup.add(lanternCap);
    frontGroup.add(lanternGroup);

    // Bright Red Front Door #27 (frontDoorGroup + gleaming doorBolt + lockPadlocks) at (7.4, 0, 0.08)
    // Static white door casing surrounding x in [6.82..7.98]
    addBox(frontGroup, 0.14, 2.48, 0.26, trimMat, 6.80, 1.24, 0.06, true, true);
    addBox(frontGroup, 0.14, 2.48, 0.26, trimMat, 8.00, 1.24, 0.06, true, true);
    addBox(frontGroup, 1.38, 0.16, 0.28, trimMat, 7.40, 2.48, 0.07, true, true);

    const frontDoorGroup = new THREE.Group();
    frontDoorGroup.name = 'frontDoorGroup';
    frontDoorGroup.position.set(7.4, 0, 0.08);
    const redDoorMat = new THREE.MeshStandardMaterial({ color: '#C61C1C', roughness: 0.34, metalness: 0.06 });
    const redDoorTrimMat = new THREE.MeshStandardMaterial({ color: '#9C1212', roughness: 0.42 });
    // Main crimson door slab (sits above porch top y=0.24 up to y=2.40)
    addBox(frontDoorGroup, 1.10, 2.26, 0.09, redDoorMat, 0, 1.28, 0, true, true);
    // Raised classic panels (both exterior +Z and interior -Z sides)
    for (const side of [0.052, -0.052]) {
      for (const [px, py, pw, ph] of [[-0.26, 0.72, 0.36, 0.56], [0.26, 0.72, 0.36, 0.56], [-0.26, 1.44, 0.36, 0.58], [0.26, 1.44, 0.36, 0.58]]) {
        addBox(frontDoorGroup, pw, ph, 0.02, redDoorTrimMat, px, py, side, false, true);
      }
      // Upper arched fanlight glass inset
      const fanGlass = new THREE.Mesh(new THREE.CircleGeometry(0.32, 16, 0, Math.PI), glassMat);
      fanGlass.position.set(0, 1.92, side + (side > 0 ? 0.008 : -0.008));
      if (side < 0) fanGlass.rotation.y = Math.PI;
      frontDoorGroup.add(fanGlass);
    }
    // House Number "#27" Gold Plaque on Exterior Side
    const numPlaque = new THREE.Mesh(
      new THREE.BoxGeometry(0.30, 0.19, 0.025),
      new THREE.MeshStandardMaterial({ map: createDoorNumTex(), roughness: 0.30, metalness: 0.45 })
    );
    numPlaque.position.set(0, 1.76, 0.062);
    // Brass Doorknob + Escutcheon (exterior & interior)
    for (const sz of [0.075, -0.075]) {
      addBox(frontDoorGroup, 0.07, 0.18, 0.02, brassMat, 0.42, 1.06, sz * 0.75, false, false);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), brassMat);
      knob.position.set(0.42, 1.06, sz);
      frontDoorGroup.add(knob);
    }
    frontDoorGroup.add(numPlaque);

    // Gleaming doorBolt (heavy sliding deadbolt + thumbturn, visible prominently on Front Door #27)
    const doorBolt = new THREE.Group();
    doorBolt.name = 'doorBolt';
    doorBolt.position.set(0.36, 1.28, 0.07);
    const boltGoldMat = new THREE.MeshStandardMaterial({ color: '#FFD454', roughness: 0.20, metalness: 0.86, emissive: '#B87C14', emissiveIntensity: 0.25 });
    addBox(doorBolt, 0.14, 0.09, 0.045, boltGoldMat, 0, 0, 0, true, false);
    const boltRod = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.22, 12), chromeMat);
    boltRod.rotation.z = Math.PI / 2;
    boltRod.position.set(0.08, 0, 0.015);
    const boltHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.08, 10), boltGoldMat);
    boltHandle.position.set(-0.02, 0.04, 0.028);
    doorBolt.add(boltRod, boltHandle);
    frontDoorGroup.add(doorBolt);

    // Gleaming lockPadlocks (2 chunky brass padlocks on iron security hasps!)
    const lockPadlocks = new THREE.Group();
    lockPadlocks.name = 'lockPadlocks';
    lockPadlocks.position.set(0.45, 1.08, 0.085);
    const padlockGoldMat = new THREE.MeshStandardMaterial({ color: '#FFCE46', roughness: 0.20, metalness: 0.84, emissive: '#C48418', emissiveIntensity: 0.28 });
    function makePadlock(py) {
      const pg = new THREE.Group();
      pg.position.set(0, py, 0);
      addBox(pg, 0.16, 0.045, 0.02, ironMat, 0, 0.06, -0.015, false, false); // hasp strap
      const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.012, 8, 14, Math.PI), chromeMat);
      shackle.position.set(0.02, 0.035, 0.015);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.048), padlockGoldMat);
      body.position.set(0.02, -0.035, 0.015);
      body.castShadow = true;
      const keyhole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 8), ironMat);
      keyhole.rotation.x = Math.PI / 2;
      keyhole.position.set(0.02, -0.035, 0.042);
      pg.add(shackle, body, keyhole);
      return pg;
    }
    lockPadlocks.add(makePadlock(0.36), makePadlock(-0.22));
    frontDoorGroup.add(lockPadlocks);
    group.add(frontDoorGroup);

    // 2C) Concrete Driveway (x = 10.8), Curb, Lawn Hedges & White Picket Fence
    addBox(frontGroup, 3.60, 0.05, 11.4, new THREE.MeshStandardMaterial({ map: createDrivewayTex(), roughness: 0.88 }), 10.8, 0.025, 5.8, false, true);
    // Asphalt street band in foreground distance (z = 11.5..17.5)
    addBox(frontGroup, 34.0, 0.02, 6.2, new THREE.MeshStandardMaterial({ color: '#2E343E', roughness: 0.92 }), 6.0, 0.01, 14.5, false, true);
    addBox(frontGroup, 34.0, 0.10, 0.24, porchMat, 6.0, 0.05, 11.45, false, true); // concrete curb

    // Foundation shrubs along front facade
    const shrubMat = new THREE.MeshStandardMaterial({ color: '#1F5C3E', roughness: 0.86 });
    for (const [bx, bz, br] of [[3.8, 0.62, 0.48], [4.55, 0.58, 0.44], [5.15, 0.64, 0.40], [9.65, 0.62, 0.46], [10.2, 0.58, 0.38], [13.2, 0.66, 0.52]]) {
      const sh = new THREE.Mesh(new THREE.SphereGeometry(br, 12, 10), shrubMat);
      sh.scale.set(1.15, 0.82, 0.95);
      sh.position.set(bx, br * 0.65, bz);
      sh.castShadow = true;
      frontGroup.add(sh);
    }

    // Charming White Picket Fence along front-left edge (x in [2.6..5.2], z = 8.4)
    for (let fx = 2.6; fx <= 5.2; fx += 0.26) {
      addBox(frontGroup, 0.11, 0.96, 0.04, trimMat, fx, 0.48, 8.4, true, true);
    }
    addBox(frontGroup, 2.8, 0.07, 0.06, trimMat, 3.9, 0.28, 8.38, false, true);
    addBox(frontGroup, 2.8, 0.07, 0.06, trimMat, 3.9, 0.76, 8.38, false, true);

    // 2D) Black & White Police Cruiser (policeCar, redLight, blueLight) at (11.4, 0, 5.4)
    const policeCar = new THREE.Group();
    policeCar.name = 'policeCar';
    policeCar.position.set(11.4, 0, 5.4);
    policeCar.rotation.y = -0.26; // angled naturally up the driveway toward the house
    const carBlackMat = new THREE.MeshStandardMaterial({ color: '#161B24', roughness: 0.28, metalness: 0.35 });
    const carWhiteMat = new THREE.MeshStandardMaterial({ color: '#F2F5FA', roughness: 0.26, metalness: 0.18 });
    const carGlassMat = new THREE.MeshStandardMaterial({ color: '#243850', roughness: 0.12, metalness: 0.65 });
    const policeDoorMat = new THREE.MeshStandardMaterial({ map: createPoliceDoorTex(), roughness: 0.28, metalness: 0.15 });
    const tireMat = new THREE.MeshStandardMaterial({ color: '#14161A', roughness: 0.88 });

    // Lower chassis & front/rear fenders (front of car points along -Z toward house)
    addBox(policeCar, 1.84, 0.56, 4.32, carBlackMat, 0, 0.54, 0, true, true);
    // White side door panels with POLICE decal + sheriff star
    const doorPanelL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.52, 1.86), [carWhiteMat, policeDoorMat, carWhiteMat, carWhiteMat, carWhiteMat, carWhiteMat]);
    doorPanelL.position.set(-0.91, 0.54, 0.05);
    const doorPanelR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.52, 1.86), [policeDoorMat, carWhiteMat, carWhiteMat, carWhiteMat, carWhiteMat, carWhiteMat]);
    doorPanelR.position.set(0.91, 0.54, 0.05);
    policeCar.add(doorPanelL, doorPanelR);
    // Cabin greenhouse (white roof + dark glass windows)
    addBox(policeCar, 1.56, 0.56, 2.08, carGlassMat, 0, 1.08, 0.12, true, true);
    addBox(policeCar, 1.60, 0.09, 2.02, carWhiteMat, 0, 1.38, 0.12, true, true);
    // Hood & trunk sleek sculpting
    addBox(policeCar, 1.72, 0.12, 1.24, carBlackMat, 0, 0.84, -1.46, true, true);
    addBox(policeCar, 1.72, 0.12, 1.00, carBlackMat, 0, 0.84, 1.58, true, true);
    // Front push-bumper ram bar & chrome grille
    addBox(policeCar, 1.12, 0.24, 0.10, chromeMat, 0, 0.54, -2.18, false, false);
    addBox(policeCar, 1.88, 0.16, 0.16, carBlackMat, 0, 0.36, -2.20, true, true);
    addBox(policeCar, 0.08, 0.42, 0.14, ironMat, -0.44, 0.52, -2.28, false, false);
    addBox(policeCar, 0.08, 0.42, 0.14, ironMat, 0.44, 0.52, -2.28, false, false);
    addBox(policeCar, 0.96, 0.07, 0.08, ironMat, 0, 0.68, -2.30, false, false);
    // Headlights & Taillights
    const headLightMat = new THREE.MeshStandardMaterial({ color: '#FFF4CE', emissive: '#FFE084', emissiveIntensity: 1.6 });
    const tailLightMat = new THREE.MeshStandardMaterial({ color: '#E62222', emissive: '#FF1E1E', emissiveIntensity: 1.2 });
    for (const hx of [-0.68, 0.68]) {
      addBox(policeCar, 0.32, 0.16, 0.08, headLightMat, hx, 0.62, -2.16, false, false);
      addBox(policeCar, 0.36, 0.16, 0.08, tailLightMat, hx, 0.64, 2.16, false, false);
    }
    // 4 Wheels flush on ground (radius = 0.34 -> center y = 0.34)
    for (const [wx, wz] of [[-0.92, -1.32], [0.92, -1.32], [-0.92, 1.32], [0.92, 1.32]]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 18), tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.34, wz);
      wheel.castShadow = true;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.26, 14), chromeMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(wx, 0.34, wz);
      policeCar.add(wheel, hub);
    }
    // Roof Lightbar + redLight & blueLight!
    addBox(policeCar, 1.18, 0.07, 0.24, chromeMat, 0, 1.46, 0.08, false, false);
    addBox(policeCar, 0.22, 0.13, 0.22, new THREE.MeshStandardMaterial({ color: '#F0F4FA', emissive: '#FFFFFF', emissiveIntensity: 0.6 }), 0, 1.54, 0.08, false, false);
    const redLensMat = new THREE.MeshStandardMaterial({ color: '#FF2424', emissive: '#FF1824', emissiveIntensity: 2.2, roughness: 0.15 });
    const blueLensMat = new THREE.MeshStandardMaterial({ color: '#2466FF', emissive: '#1858FF', emissiveIntensity: 2.2, roughness: 0.15 });
    const redDome = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.22), redLensMat);
    redDome.position.set(-0.36, 1.55, 0.08);
    const blueDome = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.22), blueLensMat);
    blueDome.position.set(0.36, 1.55, 0.08);
    policeCar.add(redDome, blueDome);

    const redLight = new THREE.PointLight('#FF2028', 2.4, 9.0, 1.4);
    redLight.name = 'redLight';
    redLight.position.set(-0.36, 1.72, 0.08);
    redLight.mesh = redDome;
    redLight.material = redLensMat;
    const blueLight = new THREE.PointLight('#2064FF', 2.4, 9.0, 1.4);
    blueLight.name = 'blueLight';
    blueLight.position.set(0.36, 1.72, 0.08);
    blueLight.mesh = blueDome;
    blueLight.material = blueLensMat;
    policeCar.add(redLight, blueLight);
    group.add(policeCar);

    // 2E) Front Lawn "FOR SALE -> SOLD" Signpost (saleSign, soldBanner) at (4.65, 0, 2.60)
    // Positioned cleanly on the LEFT so Buyer & Dad handshake on the right (x=6.42..7.46, z=3.25) is 100% unobstructed!
    const saleSign = new THREE.Group();
    saleSign.name = 'saleSign';
    saleSign.position.set(4.65, 0, 2.60);
    saleSign.rotation.y = 0.28; // angled cleanly toward front lawn camera (6.25, 1.48, 7.35)
    // White wooden L-frame post
    addBox(saleSign, 0.12, 2.08, 0.12, trimMat, -0.66, 1.04, 0, true, true);
    addBox(saleSign, 1.44, 0.11, 0.11, trimMat, 0.0, 1.98, 0, true, true);
    // Decorative pyramidal finial cap
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.14, 4), trimMat);
    finial.rotation.y = Math.PI / 4; finial.position.set(-0.66, 2.15, 0);
    saleSign.add(finial);
    // Hanging rings
    for (const rx of [-0.36, 0.36]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12), ironMat);
      ring.position.set(rx, 1.88, 0);
      saleSign.add(ring);
    }
    // Double-sided FOR SALE board centered at y = 1.46
    const forSaleTex = createForSaleTex();
    const forSaleFaceMat = new THREE.MeshStandardMaterial({ map: forSaleTex, roughness: 0.42 });
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.72, 0.045),
      [trimMat, trimMat, trimMat, trimMat, forSaleFaceMat, forSaleFaceMat]
    );
    signBoard.position.set(0.02, 1.46, 0);
    signBoard.castShadow = true; signBoard.receiveShadow = true;
    saleSign.add(signBoard);

    // Bold Crimson "SOLD!" Slap-On Banner (child of saleSign, hidden until sale beat t >= 48.6s)
    const soldTex = createSoldBannerTex();
    const soldFaceMat = new THREE.MeshStandardMaterial({ map: soldTex, roughness: 0.36 });
    const soldEdgeMat = new THREE.MeshStandardMaterial({ color: '#B81818', roughness: 0.45 });
    const soldBanner = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.36, 0.036),
      [soldEdgeMat, soldEdgeMat, soldEdgeMat, soldEdgeMat, soldFaceMat, soldFaceMat]
    );
    soldBanner.name = 'soldBanner';
    soldBanner.position.set(0.02, 1.46, 0.046);
    soldBanner.rotation.z = -0.14;
    soldBanner.castShadow = true;
    soldBanner.visible = false;
    saleSign.add(soldBanner);
    group.add(saleSign);

    // 2F) Gleaming 3D Brass Key (brassKey) — origin at bow ring, blade along +Y
    const brassKey = new THREE.Group();
    brassKey.name = 'brassKey';
    const keyGoldMat = new THREE.MeshStandardMaterial({
      color: '#F8CE52', roughness: 0.18, metalness: 0.88,
      emissive: '#946610', emissiveIntensity: 0.32
    });
    // Ornate bow ring + decorative collar
    const keyBow = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.014, 10, 20), keyGoldMat);
    const keyInnerRing = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 8, 16), keyGoldMat);
    keyInnerRing.position.set(0, -0.01, 0);
    const keyCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.022, 12), keyGoldMat);
    keyCollar.position.set(0, 0.062, 0);
    // Shaft extending along +Y
    const keyShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.18, 12), keyGoldMat);
    keyShaft.position.set(0, 0.155, 0);
    // Notched bitting teeth
    addBox(brassKey, 0.044, 0.020, 0.014, keyGoldMat, 0.024, 0.228, 0, true, false);
    addBox(brassKey, 0.032, 0.016, 0.014, keyGoldMat, 0.018, 0.198, 0, true, false);
    addBox(brassKey, 0.040, 0.018, 0.014, keyGoldMat, 0.022, 0.170, 0, true, false);
    brassKey.add(keyBow, keyInnerRing, keyCollar, keyShaft);
    brassKey.position.set(5.2, 1.35, 3.0);
    brassKey.visible = false;
    group.add(brassKey);

    // =========================================================================
    // 3. MASTER BEDROOM (x in [-4.5..-0.4], z in [-11.5..-5.85], y in [0..4.4])
    // Connected via open back corridor (x in [-3.6..-2.2], z = -5.8)
    // =========================================================================
    const masterGroup = new THREE.Group();
    masterGroup.name = 'MasterBedroom';
    roomsGroup.add(masterGroup);

    // Hardwood floor (top y = 0.075) + soft bedroom area rug
    addBox(masterGroup, 4.24, 0.07, 5.74, woodFloorMat, -2.44, 0.04, -8.68, false, true);
    addBox(masterGroup, 2.75, 0.02, 2.55, new THREE.MeshStandardMaterial({ color: '#E2DDD4', roughness: 0.92 }), -2.45, 0.082, -8.55, false, true);

    // West wall: inner face strictly at x = -4.40 so masterBed (half-width 0.84 at x=-3.55) sits flush!
    addBox(masterGroup, 0.16, 4.4, 5.76, lavenderWallMat, -4.48, 2.2, -8.68, false, true);
    addBox(masterGroup, 0.05, 0.16, 5.64, trimMat, -4.39, 0.155, -8.68, false, true);

    // North/Back wall (z = -11.50) split cleanly around bright Morning Bedroom Window (x in [-3.2..-1.6], y in [1.45..3.15])
    addBox(masterGroup, 1.36, 4.4, 0.16, lavenderWallMat, -3.88, 2.2, -11.50, false, true);
    addBox(masterGroup, 1.30, 4.4, 0.16, lavenderWallMat, -0.95, 2.2, -11.50, false, true);
    addBox(masterGroup, 1.66, 1.45, 0.16, lavenderWallMat, -2.40, 0.725, -11.50, false, true);
    addBox(masterGroup, 1.66, 1.25, 0.16, lavenderWallMat, -2.40, 3.775, -11.50, false, true);
    // Window frame & soft cream curtains
    addBox(masterGroup, 1.78, 0.09, 0.22, trimMat, -2.40, 1.45, -11.46, false, true);
    addBox(masterGroup, 1.78, 0.09, 0.22, trimMat, -2.40, 3.16, -11.46, false, true);
    addBox(masterGroup, 0.09, 1.72, 0.20, trimMat, -3.22, 2.30, -11.46, false, true);
    addBox(masterGroup, 0.09, 1.72, 0.20, trimMat, -1.58, 2.30, -11.46, false, true);
    addBox(masterGroup, 0.05, 1.68, 0.08, trimMat, -2.40, 2.30, -11.48, false, false);
    addBox(masterGroup, 1.64, 0.05, 0.08, trimMat, -2.40, 2.30, -11.48, false, false);
    const mCurtainMat = new THREE.MeshStandardMaterial({ color: '#EAE6F4', roughness: 0.80 });
    addBox(masterGroup, 0.36, 2.25, 0.12, mCurtainMat, -3.38, 2.22, -11.34, true, true);
    addBox(masterGroup, 0.36, 2.25, 0.12, mCurtainMat, -1.42, 2.22, -11.34, true, true);

    // South wall (z = -5.92, Master Bedroom side of Living Room bwLeft) segmented around back corridor portal (x in [-3.6..-2.2], y in [0..2.5])
    addBox(masterGroup, 0.92, 4.4, 0.08, lavenderWallMat, -4.06, 2.2, -5.92, false, true);
    addBox(masterGroup, 1.88, 4.4, 0.08, lavenderWallMat, -1.26, 2.2, -5.92, false, true);
    addBox(masterGroup, 1.46, 1.90, 0.08, lavenderWallMat, -2.90, 3.45, -5.92, false, true);
    // Corridor portal white trim
    addBox(masterGroup, 0.09, 2.52, 0.14, trimMat, -3.62, 1.32, -5.90, false, true);
    addBox(masterGroup, 0.09, 2.52, 0.14, trimMat, -2.18, 1.32, -5.90, false, true);
    addBox(masterGroup, 1.56, 0.10, 0.14, trimMat, -2.90, 2.55, -5.90, false, true);

    // East Dividing Wall (x = -0.35, separates Master Bedroom & Daughter's Bedroom)
    // Wide open interior archway across z in [-9.0..-6.0], y in [0..2.55] so BOTH doorway sightline (z=-8.4)
    // AND lateral camera glide (z=-6.30, y=1.48) pass cleanly with zero wall clipping!
    addBox(masterGroup, 0.08, 4.4, 2.54, lavenderWallMat, -0.39, 2.2, -10.27, false, true); // Master side back segment
    addBox(masterGroup, 0.08, 1.85, 3.12, lavenderWallMat, -0.39, 3.475, -7.48, false, true); // Master side header above archway
    addBox(masterGroup, 0.14, 2.56, 0.10, trimMat, -0.35, 1.32, -9.00, false, true); // Archway trim jamb
    addBox(masterGroup, 0.16, 0.12, 3.10, trimMat, -0.35, 2.56, -7.48, false, true); // Archway trim header

    // Master Bedroom ceiling + warm flush dome light
    addCeilingPlane(masterGroup, 4.24, 5.74, ceilingWhiteMat, -2.44, 4.4, -8.68);
    const mCeilingLamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: '#FFF6E6', emissive: '#FFE4B4', emissiveIntensity: 0.9 })
    );
    mCeilingLamp.position.set(-2.4, 4.38, -8.6);
    const masterFillLight = new THREE.PointLight('#FFF0D8', 0.65, 7.2, 1.4);
    masterFillLight.position.set(-2.4, 3.65, -8.6);
    masterGroup.add(mCeilingLamp, masterFillLight);

    // Master Nightstand + Lamp + Alarm Clock (placed neatly along back wall at (-0.95, 0.075, -10.88) — zero collision with sliding bed!)
    const mNightstand = new THREE.Group();
    mNightstand.position.set(-0.95, 0.075, -10.88);
    addBox(mNightstand, 0.64, 0.66, 0.52, medOakMat, 0, 0.35, 0, true, true);
    addBox(mNightstand, 0.70, 0.05, 0.58, darkWalnutMat, 0, 0.69, 0, true, true);
    addBox(mNightstand, 0.54, 0.20, 0.03, darkWalnutMat, 0, 0.50, 0.26, false, true);
    addBox(mNightstand, 0.54, 0.22, 0.03, darkWalnutMat, 0, 0.22, 0.26, false, true);
    const nsLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.26, 12), new THREE.MeshStandardMaterial({ color: '#4A6FA5', roughness: 0.35 }));
    nsLampBase.position.set(0.06, 0.84, -0.02);
    const nsLampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.21, 0.28, 14), new THREE.MeshStandardMaterial({ color: '#FAF2E4', roughness: 0.7 }));
    nsLampShade.position.set(0.06, 1.08, -0.02);
    const nsClock = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 14), brassMat);
    nsClock.rotation.x = Math.PI / 2; nsClock.position.set(-0.18, 0.79, 0.10);
    mNightstand.add(nsLampBase, nsLampShade, nsClock);
    masterGroup.add(mNightstand);

    // Framed Botanical Artwork on -4.40 West Wall right above where Master Bed slides flush!
    addBox(masterGroup, 0.04, 0.72, 0.96, darkWalnutMat, -4.38, 2.22, -8.60, false, true);
    addBox(masterGroup, 0.02, 0.60, 0.84, new THREE.MeshStandardMaterial({ color: '#E8EEE2', roughness: 0.65 }), -4.355, 2.22, -8.60, false, false);

    // HERO PROP: Movable Wooden Double Bed (masterBed, bedCovers) at (-1.65, 0.075, -8.6) -> slides to x = -3.55!
    // Total width along X = 1.68m (half-width = 0.84m -> at x=-3.55 left edge is -4.39, 1cm flush with -4.40 wall!)
    const masterBed = new THREE.Group();
    masterBed.name = 'masterBed';
    masterBed.position.set(-1.65, 0.075, -8.6);
    // 4 Sturdy Wooden Posts/Legs
    for (const [lx, lz, lh] of [[-0.80, -0.98, 1.32], [0.80, -0.98, 1.32], [-0.80, 0.98, 0.62], [0.80, 0.98, 0.62]]) {
      addBox(masterBed, 0.08, lh, 0.08, darkWalnutMat, lx, lh * 0.5, lz, true, true);
    }
    // Headboard (-Z) + Footboard (+Z) + Side Rails
    addBox(masterBed, 1.66, 0.92, 0.08, medOakMat, 0, 0.84, -0.98, true, true);
    addBox(masterBed, 1.68, 0.08, 0.12, darkWalnutMat, 0, 1.32, -0.98, true, true);
    addBox(masterBed, 1.66, 0.34, 0.07, medOakMat, 0, 0.42, 0.98, true, true);
    addBox(masterBed, 0.07, 0.22, 1.94, darkWalnutMat, -0.80, 0.28, 0, true, true);
    addBox(masterBed, 0.07, 0.22, 1.94, darkWalnutMat, 0.80, 0.28, 0, true, true);
    // Plush Cream Mattress (top local y = 0.56 -> world y = 0.635)
    const mattressMat = new THREE.MeshStandardMaterial({ color: '#F6F2EA', roughness: 0.85 });
    addBox(masterBed, 1.56, 0.24, 1.90, mattressMat, 0, 0.44, 0, true, true);
    // Two Plump White Pillows against Headboard
    const pillowMat = new THREE.MeshStandardMaterial({ color: '#FCFBF7', roughness: 0.88 });
    for (const px of [-0.38, 0.38]) {
      const pil = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), pillowMat);
      pil.scale.set(1.22, 0.46, 0.82);
      pil.position.set(px, 0.63, -0.68);
      pil.castShadow = true; pil.receiveShadow = true;
      masterBed.add(pil);
    }
    // Movable/Rustleable bedCovers (child of masterBed so it moves with the bed!)
    const bedCovers = new THREE.Group();
    bedCovers.name = 'bedCovers';
    const masterQuiltMat = new THREE.MeshStandardMaterial({ map: createMasterQuiltTex(), roughness: 0.84 });
    // Main quilted comforter + turned-down white top sheet cuff + draped side skirts
    addBox(bedCovers, 1.64, 0.10, 1.38, masterQuiltMat, 0, 0.59, 0.26, true, true);
    addBox(bedCovers, 1.64, 0.11, 0.22, pillowMat, 0, 0.60, -0.34, true, true);
    addBox(bedCovers, 0.07, 0.34, 1.38, masterQuiltMat, -0.82, 0.44, 0.26, true, true);
    addBox(bedCovers, 0.07, 0.34, 1.38, masterQuiltMat, 0.82, 0.44, 0.26, true, true);
    masterBed.add(bedCovers);
    group.add(masterBed);

    // =========================================================================
    // 4. DAUGHTER'S 3:00 AM BEDROOM (x in [-0.3..+4.2], z in [-11.5..-5.85], y in [0..4.4])
    // Connected to Master Bedroom (x=-0.35) & back hallway (hallDoor at x=1.6, z=-5.8)
    // =========================================================================
    const kidRoomGroup = new THREE.Group();
    kidRoomGroup.name = 'DaughterBedroom';
    roomsGroup.add(kidRoomGroup);

    // Hardwood floor (top y = 0.075) + cozy round pastel braided rug
    addBox(kidRoomGroup, 4.56, 0.07, 5.70, woodFloorMat, 1.96, 0.04, -8.70, false, true);
    const kidRug = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 0.02, 28),
      new THREE.MeshStandardMaterial({ color: '#D6A4C2', roughness: 0.92 })
    );
    kidRug.position.set(1.45, 0.085, -8.15);
    kidRug.receiveShadow = true;
    kidRoomGroup.add(kidRug);

    // East wall (x = 4.22) — starry dark blue wallpaper
    addBox(kidRoomGroup, 0.16, 4.4, 5.72, starryWallMat, 4.22, 2.2, -8.70, false, true);
    addBox(kidRoomGroup, 0.05, 0.16, 5.60, trimMat, 4.13, 0.155, -8.70, false, true);

    // West wall (x = -0.31, Daughter's side of Master/Daughter dividing wall) matching open archway z in [-9.0..-6.0]
    // Upper header spans full z in [-11.55..-5.80] above doorway (y: 2.55..4.45) so zero bright seam peeks through!
    addBox(kidRoomGroup, 0.10, 4.45, 2.56, starryWallMat, -0.32, 2.225, -10.28, false, true);
    addBox(kidRoomGroup, 0.10, 1.90, 3.26, starryWallMat, -0.32, 3.50, -7.43, false, true);

    // North/Back wall (z = -11.50): solid starry dark blue behind Daughter's bed & head (x in [1.90..4.28])
    // with a cozy moonlit window on the left (x in [0.40..1.90], y in [1.55..3.35]) so no bright gap peeks behind Daughter's head at t=32.8s!
    addBox(kidRoomGroup, 0.80, 4.45, 0.18, starryWallMat, 0.02, 2.225, -11.50, false, true);
    addBox(kidRoomGroup, 2.42, 4.45, 0.18, starryWallMat, 3.11, 2.225, -11.50, false, true);
    addBox(kidRoomGroup, 1.56, 1.55, 0.18, starryWallMat, 1.15, 0.775, -11.50, false, true);
    addBox(kidRoomGroup, 1.56, 1.10, 0.18, starryWallMat, 1.15, 3.90, -11.50, false, true);
    addBox(kidRoomGroup, 1.64, 0.08, 0.22, trimMat, 1.15, 1.55, -11.46, false, true);
    addBox(kidRoomGroup, 1.64, 0.08, 0.22, trimMat, 1.15, 3.36, -11.46, false, true);
    const kidCurtainMat = new THREE.MeshStandardMaterial({ color: '#263464', roughness: 0.84 });
    addBox(kidRoomGroup, 0.32, 2.20, 0.12, kidCurtainMat, 0.28, 2.42, -11.34, false, true);
    addBox(kidRoomGroup, 0.32, 2.20, 0.12, kidCurtainMat, 2.02, 2.42, -11.34, false, true);

    // South wall (z = -5.88) — strictly INWARD-FACING (FrontSide normal = -Z) so it is 100% solid from inside
    // Daughter's Bedroom yet NEVER blocks Shot 3's Living Room morning window looking -Z!
    const starryInwardMat = new THREE.MeshStandardMaterial({ map: createStarryWallpaperTex(), roughness: 0.78, side: THREE.FrontSide });
    function addInwardSouthPlane(w, h, x, y, zPos) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), starryInwardMat);
      p.rotation.y = Math.PI; // normal points -Z into Daughter's Bedroom
      p.position.set(x, y, zPos || -5.88);
      p.receiveShadow = true;
      kidRoomGroup.add(p);
      return p;
    }
    // Segmented around hallDoor opening (x in [1.12..2.08], y in [0.075..2.20]) + full upper header along z=-5.85 (y: 2.55..4.45)
    addInwardSouthPlane(1.48, 4.45, 0.38, 2.225, -5.88);   // x: -0.36..1.12
    addInwardSouthPlane(2.18, 4.45, 3.17, 2.225, -5.88);   // x: 2.08..4.26
    addInwardSouthPlane(1.00, 2.25, 1.60, 3.325, -5.88);   // above hallDoor y: 2.20..4.45
    // Solid dark navy upper beam above Living Room window top (y: 3.58..4.48) along z=-5.85 to seal top seam
    const darkNavySlabMat = new THREE.MeshStandardMaterial({ color: '#101A38', roughness: 0.90 });
    addBox(kidRoomGroup, 4.66, 0.90, 0.16, darkNavySlabMat, 1.95, 4.03, -5.85, false, true);

    // Daughter's dark navy solid ceiling slab sealing x:-0.38..+4.28, z:-11.60..-5.78 cleanly!
    addBox(kidRoomGroup, 4.68, 0.16, 5.84, darkNavySlabMat, 1.95, 4.46, -8.68, false, true);

    // Cute Floating Nursery Shelf + Plush Bear + Books on East Wall (x = 4.02)
    addBox(kidRoomGroup, 0.26, 0.05, 1.10, trimMat, 4.00, 1.72, -7.45, true, true);
    const teddyMat = new THREE.MeshStandardMaterial({ color: '#B47A4C', roughness: 0.85 });
    const tBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), teddyMat);
    tBody.position.set(3.98, 1.85, -7.22);
    const tHead = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), teddyMat);
    tHead.position.set(3.98, 2.00, -7.22);
    kidRoomGroup.add(tBody, tHead);
    addBox(kidRoomGroup, 0.16, 0.22, 0.06, new THREE.MeshStandardMaterial({ color: '#E86C88' }), 3.98, 1.86, -7.65, false, true);
    addBox(kidRoomGroup, 0.16, 0.20, 0.06, new THREE.MeshStandardMaterial({ color: '#56B8D6' }), 3.98, 1.85, -7.72, false, true);
    addBox(kidRoomGroup, 0.16, 0.24, 0.06, new THREE.MeshStandardMaterial({ color: '#F0C452' }), 3.98, 1.87, -7.79, false, true);

    // Toy Chest in back-left corner (0.55, 0.075, -10.85)
    addBox(kidRoomGroup, 0.92, 0.48, 0.50, new THREE.MeshStandardMaterial({ color: '#F2E6D8', roughness: 0.6 }), 0.55, 0.315, -10.85, true, true);
    addBox(kidRoomGroup, 0.98, 0.06, 0.56, new THREE.MeshStandardMaterial({ color: '#E892B0', roughness: 0.5 }), 0.55, 0.585, -10.85, true, true);

    // Daughter's Bed (kidBed) at (2.5, 0.075, -8.4) + Polka-Dot Quilt!
    const kidBed = new THREE.Group();
    kidBed.name = 'kidBed';
    kidBed.position.set(2.5, 0.075, -8.4);
    const kidWoodMat = new THREE.MeshStandardMaterial({ color: '#F4EFE8', roughness: 0.48 });
    // Posts & frame (width X = 1.18, length Z = 1.90)
    for (const [lx, lz, lh] of [[-0.56, -0.92, 1.12], [0.56, -0.92, 1.12], [-0.56, 0.92, 0.56], [0.56, 0.92, 0.56]]) {
      addBox(kidBed, 0.07, lh, 0.07, kidWoodMat, lx, lh * 0.5, lz, true, true);
    }
    addBox(kidBed, 1.16, 0.78, 0.07, kidWoodMat, 0, 0.72, -0.92, true, true); // Headboard
    // Cute golden star emblem on headboard
    const hbStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), brassMat);
    hbStar.scale.set(1, 1, 0.25); hbStar.position.set(0, 0.92, -0.87);
    kidBed.add(hbStar);
    addBox(kidBed, 1.16, 0.32, 0.06, kidWoodMat, 0, 0.38, 0.92, true, true); // Footboard
    addBox(kidBed, 0.06, 0.20, 1.82, kidWoodMat, -0.56, 0.26, 0, true, true);
    addBox(kidBed, 0.06, 0.20, 1.82, kidWoodMat, 0.56, 0.26, 0, true, true);
    // Soft mattress (top local y = 0.52)
    addBox(kidBed, 1.08, 0.22, 1.80, mattressMat, 0, 0.41, 0, true, true);
    // Pastel pink pillow
    const kidPillow = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 10),
      new THREE.MeshStandardMaterial({ color: '#FCE2EC', roughness: 0.86 })
    );
    kidPillow.scale.set(1.45, 0.46, 0.82);
    kidPillow.position.set(0, 0.59, -0.66);
    kidPillow.castShadow = true;
    kidBed.add(kidPillow);
    // Polka-dot quilt draped cozily over kidBed
    const polkaMat = new THREE.MeshStandardMaterial({ map: createPolkaDotQuiltTex(), roughness: 0.82 });
    addBox(kidBed, 1.16, 0.11, 1.32, polkaMat, 0, 0.56, 0.24, true, true);
    addBox(kidBed, 1.16, 0.12, 0.18, new THREE.MeshStandardMaterial({ color: '#FFF4F8', roughness: 0.85 }), 0, 0.58, -0.34, true, true);
    addBox(kidBed, 0.06, 0.32, 1.32, polkaMat, -0.58, 0.42, 0.24, true, true);
    addBox(kidBed, 0.06, 0.32, 1.32, polkaMat, 0.58, 0.42, 0.24, true, true);
    group.add(kidBed);

    // White Bedside Nightstand directly beneath Bunny Nightlight (top surface at EXACT world y = 0.90!)
    const kidNightstand = new THREE.Group();
    kidNightstand.position.set(3.55, 0.075, -9.6);
    addBox(kidNightstand, 0.62, 0.78, 0.54, kidWoodMat, 0, 0.39, 0, true, true);
    addBox(kidNightstand, 0.68, 0.05, 0.60, trimMat, 0, 0.80, 0, true, true); // local top 0.825 -> world y = 0.90!
    addBox(kidNightstand, 0.52, 0.24, 0.03, new THREE.MeshStandardMaterial({ color: '#F6DCE6', roughness: 0.55 }), 0, 0.56, 0.27, false, true);
    const nsKnob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), new THREE.MeshStandardMaterial({ color: '#E882A8' }));
    nsKnob.position.set(0, 0.56, 0.31);
    // Digital 3:00 AM Alarm Clock on nightstand next to Bunny Lamp!
    const digiClock = new THREE.Mesh(
      new THREE.BoxGeometry(0.20, 0.10, 0.08),
      [
        ironMat, ironMat, ironMat, ironMat,
        new THREE.MeshStandardMaterial({ map: createDigitalClockTex(), emissive: '#FF2A2A', emissiveMap: createDigitalClockTex(), emissiveIntensity: 1.2, roughness: 0.3 }),
        ironMat
      ]
    );
    digiClock.position.set(-0.18, 0.875, 0.14);
    digiClock.rotation.y = -0.32;
    kidNightstand.add(nsKnob, digiClock);
    kidRoomGroup.add(kidNightstand);

    // Glowing Cyan Bunny Nightlight (bunnyLight + PointLight) at (3.55, 0.9, -9.6)
    const bunnyLight = new THREE.Group();
    bunnyLight.name = 'bunnyLight';
    bunnyLight.position.set(3.55, 0.9, -9.6);
    const bunnyMat = new THREE.MeshStandardMaterial({
      color: '#8CF8FF',
      emissive: '#22E6FF',
      emissiveIntensity: 1.55,
      roughness: 0.24
    });
    const bBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.04, 14), trimMat);
    bBase.position.y = 0.02;
    const bBody = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 14), bunnyMat);
    bBody.scale.set(1.0, 1.18, 0.95); bBody.position.y = 0.15;
    const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), bunnyMat);
    bHead.position.set(0, 0.31, 0.02);
    const bEarL = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), bunnyMat);
    bEarL.scale.set(0.8, 2.5, 0.65); bEarL.position.set(-0.042, 0.45, 0.01); bEarL.rotation.z = 0.14;
    const bEarR = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), bunnyMat);
    bEarR.scale.set(0.8, 2.5, 0.65); bEarR.position.set(0.044, 0.44, 0.01); bEarR.rotation.z = -0.22;
    const bTail = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), bunnyMat);
    bTail.position.set(0, 0.10, -0.11);
    const bEyeMat = new THREE.MeshBasicMaterial({ color: '#102430' });
    const bEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 6), bEyeMat);
    bEyeL.position.set(-0.034, 0.32, 0.106);
    const bEyeR = bEyeL.clone();
    bEyeR.position.set(0.034, 0.32, 0.106);
    const bPointLight = new THREE.PointLight('#3CEEFF', 2.4, 7.5, 1.4);
    bPointLight.position.set(0, 0.34, 0.12);
    bunnyLight.add(bBase, bBody, bHead, bEarL, bEarR, bTail, bEyeL, bEyeR, bPointLight);
    bunnyLight.light = bPointLight;
    bunnyLight.material = bunnyMat;
    Object.defineProperty(bunnyLight, 'intensity', {
      get: function () { return bPointLight.intensity; },
      set: function (v) {
        bPointLight.intensity = v;
        bunnyMat.emissiveIntensity = Math.max(0.15, v * 0.65);
      }
    });
    group.add(bunnyLight);

    // Back Hallway Ajar Door (hallDoor at x=1.6, z=-5.8) + Warm Floor Crack Glow (hallFloorGlow)
    // Hinged on left jamb at (1.12, 0.075, -5.92) so door center is x=1.60, swinging slightly ajar inward (-Z)
    const hallDoor = new THREE.Group();
    hallDoor.name = 'hallDoor';
    hallDoor.position.set(1.12, 0.075, -5.92);
    hallDoor.rotation.y = 0.24; // ajar crack into Daughter's 3:00 AM room!
    const hDoorMat = new THREE.MeshStandardMaterial({ color: '#EFECE6', roughness: 0.54 });
    addBox(hallDoor, 0.96, 2.08, 0.055, hDoorMat, 0.48, 1.07, 0, true, true);
    const hKnob = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), brassMat);
    hKnob.position.set(0.84, 0.96, -0.05);
    // Glowing golden vertical light edge along the ajar door crack
    const doorCrackMat = new THREE.MeshBasicMaterial({ color: '#FFC260', transparent: true, opacity: 0.92, side: THREE.DoubleSide });
    const verticalCrack = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 2.12), doorCrackMat);
    verticalCrack.position.set(0.98, 1.06, -0.03);
    verticalCrack.rotation.y = Math.PI;
    hallDoor.add(hKnob, verticalCrack);
    group.add(hallDoor);

    // Warm Golden-Orange Floor Crack Glow (hallFloorGlow) spilling across floor at z = -5.88..-7.35
    const hallGlowMat = new THREE.MeshBasicMaterial({
      map: createHallGlowTex(),
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const hallFloorGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 1.65), hallGlowMat);
    hallFloorGlow.name = 'hallFloorGlow';
    hallFloorGlow.rotation.x = -Math.PI / 2;
    hallFloorGlow.rotation.z = Math.PI; // align bright threshold edge along z = -5.92 spilling toward -Z
    hallFloorGlow.position.set(1.22, 0.088, -6.72);
    const hallCrackLight = new THREE.PointLight('#FF9834', 1.8, 4.8, 1.6);
    hallCrackLight.position.set(0, 0.14, -0.68);
    hallFloorGlow.add(hallCrackLight);
    hallFloorGlow.light = hallCrackLight;
    group.add(hallFloorGlow);

    // =========================================================================
    // 5. HERO STORY PROPS: baseballBat & cozy blue slippers
    // =========================================================================
    // 5A) Detailed Wooden Baseball Bat (y axis length 0.88, handle origin at y = 0)
    const baseballBat = new THREE.Group();
    baseballBat.name = 'baseballBat';
    const batWoodMat = new THREE.MeshStandardMaterial({ map: createBatWoodTex(), roughness: 0.44, metalness: 0.04 });
    const gripTapeMat = new THREE.MeshStandardMaterial({ color: '#1E2026', roughness: 0.88 });

    // Lathe profile along Y from y = 0.00 (knob) to y = 0.88 (rounded barrel tip)
    const batPts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.022, 0.006),
      new THREE.Vector2(0.023, 0.022),
      new THREE.Vector2(0.015, 0.036),
      new THREE.Vector2(0.015, 0.240),
      new THREE.Vector2(0.019, 0.360),
      new THREE.Vector2(0.028, 0.500),
      new THREE.Vector2(0.036, 0.620),
      new THREE.Vector2(0.037, 0.835),
      new THREE.Vector2(0.029, 0.865),
      new THREE.Vector2(0.014, 0.877),
      new THREE.Vector2(0.001, 0.880)
    ];
    const batMesh = new THREE.Mesh(new THREE.LatheGeometry(batPts, 20), batWoodMat);
    batMesh.castShadow = true; batMesh.receiveShadow = true;
    // Matte leather grip wrap around handle (y = 0.035..0.235)
    const batGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.0168, 0.0164, 0.20, 16), gripTapeMat);
    batGrip.position.y = 0.135;
    baseballBat.add(batMesh, batGrip);
    baseballBat.visible = false;
    group.add(baseballBat);

    // 5B) Cozy Blue Indoor Slippers ({ left, right }) on Living Room Carpet (z = -3.72)
    function makeSlipper(sideSign) {
      const sg = new THREE.Group();
      const fleeceBlueMat = new THREE.MeshStandardMaterial({ color: '#3E72B8', roughness: 0.86 });
      const sherpaMat = new THREE.MeshStandardMaterial({ color: '#F2EDE4', roughness: 0.94 });
      const soleMat = new THREE.MeshStandardMaterial({ color: '#C4A882', roughness: 0.84 });
      const innerMat = new THREE.MeshStandardMaterial({ color: '#223C62', roughness: 0.92 });

      // Flat cushioned rubber sole (bottom at local y = 0.00 so world y = 0.075 sits flush on carpet!)
      const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.068, 0.024, 14), soleMat);
      sole.scale.set(0.86, 1.0, 1.85);
      sole.position.set(0, 0.012, 0);
      sole.castShadow = true; sole.receiveShadow = true;

      // Cozy rounded blue fleece vamp/toe dome
      const toeDome = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), fleeceBlueMat);
      toeDome.scale.set(0.88, 0.86, 1.42);
      toeDome.position.set(0, 0.020, 0.038);
      toeDome.castShadow = true;

      // Heel cup + cozy dark interior recess
      const heelCup = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.060, 0.044, 12), fleeceBlueMat);
      heelCup.scale.set(0.88, 1.0, 1.15);
      heelCup.position.set(0, 0.036, -0.042);
      const innerRecess = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.046, 12), innerMat);
      innerRecess.scale.set(0.86, 1.0, 1.05);
      innerRecess.position.set(0, 0.040, -0.042);

      // Fluffy cream sherpa collar ring
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.016, 8, 16), sherpaMat);
      collar.rotation.x = Math.PI / 2;
      collar.scale.set(0.95, 1.15, 1.0);
      collar.position.set(0, 0.058, -0.028);

      sg.add(sole, toeDome, heelCup, innerRecess, collar);
      sg.rotation.y = sideSign * 0.09;
      return sg;
    }

    const slipperLeft = makeSlipper(1);
    slipperLeft.name = 'slipperLeft';
    slipperLeft.position.set(-0.06, 0.075, -3.72);
    slipperLeft.visible = false;

    const slipperRight = makeSlipper(-1);
    slipperRight.name = 'slipperRight';
    slipperRight.position.set(0.18, 0.075, -3.72);
    slipperRight.visible = false;

    group.add(slipperLeft, slipperRight);
    const slippers = { left: slipperLeft, right: slipperRight };

    return {
      fridge,
      phoneHandset,
      policeCar,
      redLight,
      blueLight,
      frontDoorGroup,
      doorBolt,
      lockPadlocks,
      saleSign,
      soldBanner,
      brassKey,
      masterBed,
      bedCovers,
      hallDoor,
      hallFloorGlow,
      kidRoomGroup,
      kidBed,
      bunnyLight,
      baseballBat,
      slippers
    };
  }

  window.BURGLAR_ROOMS = { buildExtraRooms };
})();
