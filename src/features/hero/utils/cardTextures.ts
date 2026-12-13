import * as THREE from "three";
import { profile } from "@/features/profile/data/profile";

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Generates an ultra-crisp, uncluttered front face of the 3D ID badge (1280 x 1768).
 * Features ONLY the portrait photo, name, and Tecnólogo en Análisis y Desarrollo de Software title
 * at large, high-contrast editorial sizes so everything reads razor-sharp in 3D.
 */
export function createBadgeFrontTexture(portraitImage: HTMLImageElement): THREE.CanvasTexture {
  const w = 1280;
  const h = 1768;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;

  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // 1. Deep architectural midnight-navy base
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0e1a2e");
  bg.addColorStop(0.52, "#0a1220");
  bg.addColorStop(1, "#12233d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // 2. Subtle atmospheric ambient glow behind upper card
  const ambientGlow = ctx.createRadialGradient(w * 0.5, h * 0.36, 40, w * 0.5, h * 0.36, 680);
  ambientGlow.addColorStop(0, "rgba(102, 173, 255, 0.22)");
  ambientGlow.addColorStop(0.55, "rgba(44, 98, 178, 0.08)");
  ambientGlow.addColorStop(1, "rgba(10, 18, 32, 0)");
  ctx.fillStyle = ambientGlow;
  ctx.fillRect(0, 0, w, h);

  // 3. Clean refined outer frame border
  drawRoundedRect(ctx, 38, 38, w - 76, h - 76, 52);
  ctx.strokeStyle = "rgba(165, 206, 255, 0.22)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Subtle glowing accent line right under the lanyard slot zone
  const slotAccent = ctx.createLinearGradient(180, 0, w - 180, 0);
  slotAccent.addColorStop(0, "rgba(102, 173, 255, 0)");
  slotAccent.addColorStop(0.5, "rgba(102, 173, 255, 0.65)");
  slotAccent.addColorStop(1, "rgba(102, 173, 255, 0)");
  ctx.fillStyle = slotAccent;
  ctx.fillRect(180, 174, w - 360, 3);

  // 4. Generous, crisp studio portrait frame (takes ~58% of card height)
  const frameX = 88;
  const frameY = 224;
  const frameW = w - 176;
  const frameH = 980;

  ctx.save();
  drawRoundedRect(ctx, frameX, frameY, frameW, frameH, 38);
  ctx.clip();

  // Clean studio backdrop behind portrait
  const studioBg = ctx.createLinearGradient(frameX, frameY, frameX, frameY + frameH);
  studioBg.addColorStop(0, "#193359");
  studioBg.addColorStop(0.58, "#12233d");
  studioBg.addColorStop(1, "#0a1322");
  ctx.fillStyle = studioBg;
  ctx.fillRect(frameX, frameY, frameW, frameH);

  // Soft behind-head studio key glow
  const headHalo = ctx.createRadialGradient(
    frameX + frameW * 0.5,
    frameY + frameH * 0.44,
    30,
    frameX + frameW * 0.5,
    frameY + frameH * 0.44,
    frameW * 0.54,
  );
  headHalo.addColorStop(0, "rgba(122, 190, 255, 0.36)");
  headHalo.addColorStop(0.58, "rgba(68, 132, 220, 0.12)");
  headHalo.addColorStop(1, "rgba(10, 18, 32, 0)");
  ctx.fillStyle = headHalo;
  ctx.fillRect(frameX, frameY, frameW, frameH);

  // Draw crisp, generous portrait centered cleanly inside the frame
  const imgAspect = portraitImage.naturalWidth / Math.max(1, portraitImage.naturalHeight);
  const drawH = frameH * 0.96;
  const drawW = drawH * imgAspect;
  const drawX = frameX + (frameW - drawW) * 0.5;
  const drawY = frameY + frameH - drawH + 10;
  ctx.drawImage(portraitImage, drawX, drawY, drawW, drawH);

  // Soft bottom blend into card surface
  const bottomFade = ctx.createLinearGradient(0, frameY + frameH - 180, 0, frameY + frameH);
  bottomFade.addColorStop(0, "rgba(10, 18, 32, 0)");
  bottomFade.addColorStop(0.72, "rgba(10, 18, 32, 0.45)");
  bottomFade.addColorStop(1, "rgba(10, 18, 32, 0.88)");
  ctx.fillStyle = bottomFade;
  ctx.fillRect(frameX, frameY + frameH - 180, frameW, 180);
  ctx.restore();

  // Crisp luminous frame outline
  drawRoundedRect(ctx, frameX, frameY, frameW, frameH, 38);
  ctx.strokeStyle = "rgba(116, 182, 255, 0.38)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // 5. Large, ultra-legible Identity Block (ONLY Name + Role Title)
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // Name: Bold, high-contrast crisp white
  ctx.fillStyle = "#f4f8ff";
  ctx.font = "700 104px Arial, Helvetica, sans-serif";
  ctx.fillText("Jesús Carvajal", w * 0.5, 1356);

  // Subtle accent divider bar centered between name and role
  const dividerGrad = ctx.createLinearGradient(w * 0.5 - 150, 0, w * 0.5 + 150, 0);
  dividerGrad.addColorStop(0, "rgba(102, 173, 255, 0)");
  dividerGrad.addColorStop(0.5, "rgba(102, 173, 255, 0.75)");
  dividerGrad.addColorStop(1, "rgba(102, 173, 255, 0)");
  ctx.fillStyle = dividerGrad;
  ctx.fillRect(w * 0.5 - 150, 1404, 300, 4);

  // Role: Large, crisp, clear 2-line title
  ctx.fillStyle = "#8bc2ff";
  ctx.font = "600 50px Arial, Helvetica, sans-serif";
  ctx.fillText("Tecnólogo en Análisis y", w * 0.5, 1492);
  ctx.fillText("Desarrollo de Software", w * 0.5, 1558);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a clean, crisp, high-legibility back face of the 3D ID badge (1280 x 1768).
 */
export function createBadgeBackTexture(): THREE.CanvasTexture {
  const w = 1280;
  const h = 1768;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;

  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0c1628");
  bg.addColorStop(0.5, "#0f1e36");
  bg.addColorStop(1, "#09111f");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Outer editorial frame
  drawRoundedRect(ctx, 38, 38, w - 76, h - 76, 52);
  ctx.strokeStyle = "rgba(165, 206, 255, 0.2)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Clean magnetic strip below lanyard slot
  const stripeGrad = ctx.createLinearGradient(0, 210, w, 330);
  stripeGrad.addColorStop(0, "#060b14");
  stripeGrad.addColorStop(0.5, "#152540");
  stripeGrad.addColorStop(1, "#060b14");
  ctx.fillStyle = stripeGrad;
  ctx.fillRect(40, 215, w - 80, 118);

  ctx.fillStyle = "rgba(102, 173, 255, 0.45)";
  ctx.fillRect(40, 333, w - 80, 3);

  // Large centered monogram badge
  ctx.save();
  ctx.beginPath();
  ctx.arc(w * 0.5, 680, 165, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(102, 173, 255, 0.08)";
  ctx.fill();
  ctx.strokeStyle = "rgba(102, 173, 255, 0.58)";
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = "#78bcff";
  ctx.font = "700 132px Arial, Helvetica, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("JC", w * 0.5, 688);
  ctx.restore();

  // Clear, large identity & contact lines
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = "#f4f8ff";
  ctx.font = "700 68px Arial, Helvetica, sans-serif";
  ctx.fillText("Jesús Carvajal", w * 0.5, 990);

  ctx.fillStyle = "#8bc2ff";
  ctx.font = "600 42px Arial, Helvetica, sans-serif";
  ctx.fillText("Tecnólogo en Análisis y", w * 0.5, 1082);
  ctx.fillText("Desarrollo de Software", w * 0.5, 1140);

  // Clean horizontal divider
  ctx.fillStyle = "rgba(220, 234, 255, 0.16)";
  ctx.fillRect(160, 1230, w - 320, 3);

  ctx.fillStyle = "#c8daf0";
  ctx.font = "500 38px Arial, Helvetica, sans-serif";
  ctx.fillText(profile.location, w * 0.5, 1344);

  ctx.fillStyle = "#8aa2c0";
  ctx.font = "500 34px Arial, Helvetica, sans-serif";
  ctx.fillText(profile.email, w * 0.5, 1422);

  ctx.fillStyle = "rgba(102, 173, 255, 0.85)";
  ctx.font = "700 32px Arial, Helvetica, sans-serif";
  ctx.fillText("WEB · SOFTWARE · 3D", w * 0.5, 1556);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates the woven fabric lanyard strap texture with subtle repeating branding.
 */
export function createLanyardStrapTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;

  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = "#101e36";
  ctx.fillRect(0, 0, w, h);

  // Subtle diagonal nylon weave
  ctx.strokeStyle = "rgba(140, 185, 245, 0.08)";
  ctx.lineWidth = 2;
  for (let y = -w; y < h + w; y += 10) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y + w * 0.45);
    ctx.stroke();
  }

  // Woven ice-blue side piping
  ctx.fillStyle = "rgba(102, 173, 255, 0.4)";
  ctx.fillRect(10, 0, 5, h);
  ctx.fillRect(w - 15, 0, 5, h);

  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = "rgba(214, 232, 255, 0.7)";
  ctx.font = "700 34px Arial, Helvetica, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("JESÚS CARVAJAL  ·  DEV  ·  JESÚS CARVAJAL  ·  DEV", 0, 2);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 2);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}
