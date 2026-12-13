"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type RefObject,
} from "react";
import * as THREE from "three";
import {
  createBadgeBackTexture,
  createBadgeFrontTexture,
  createLanyardStrapTexture,
} from "@/features/hero/utils/cardTextures";
import { LanyardPhysics } from "@/features/hero/utils/lanyardPhysics";

const CARD_WIDTH = 1.62;
const CARD_HEIGHT = 2.24;
const CARD_RADIUS = 0.1;
const CARD_DEPTH = 0.036;
const STRAP_SAMPLES = 36;
const STRAP_HALF_WIDTH = 0.145;

interface BadgeTextures {
  front: THREE.CanvasTexture;
  back: THREE.CanvasTexture;
  strap: THREE.CanvasTexture;
}

interface SlotMetrics {
  anchorNdcX: number;
  anchorNdcY: number;
  cardCenterNdcY: number;
  widthRatio: number;
  heightRatio: number;
}

function createCardShape(width: number, height: number, radius: number): THREE.Shape {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  // Punched oval slot near top center
  const slotW = 0.27;
  const slotH = 0.074;
  const slotY = hh - 0.14;
  const shw = slotW / 2;
  const shh = slotH / 2;

  const hole = new THREE.Path();
  hole.moveTo(-shw + shh, slotY - shh);
  hole.lineTo(shw - shh, slotY - shh);
  hole.absarc(shw - shh, slotY, shh, -Math.PI / 2, Math.PI / 2, false);
  hole.lineTo(-shw + shh, slotY + shh);
  hole.absarc(-shw + shh, slotY, shh, Math.PI / 2, (3 * Math.PI) / 2, false);
  shape.holes.push(hole);

  return shape;
}

function createExtrudedCardGeometry(): THREE.ExtrudeGeometry {
  const shape = createCardShape(CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS);
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: CARD_DEPTH,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.011,
    bevelSegments: 4,
    curveSegments: 22,
  });
  geom.translate(0, 0, -CARD_DEPTH / 2);
  geom.computeVertexNormals();
  return geom;
}

function createCardFaceGeometry(): THREE.ShapeGeometry {
  const shape = createCardShape(CARD_WIDTH - 0.008, CARD_HEIGHT - 0.008, CARD_RADIUS - 0.004);
  const geom = new THREE.ShapeGeometry(shape, 22);
  const pos = geom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = (x + CARD_WIDTH / 2) / CARD_WIDTH;
    uvs[i * 2 + 1] = (y + CARD_HEIGHT / 2) / CARD_HEIGHT;
  }
  geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  return geom;
}

function createInitialRibbonGeometry(samples: number): THREE.BufferGeometry {
  const vertexCount = (samples + 1) * 2;
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const indices: number[] = [];

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const base = i * 2;
    uvs[base * 2] = 0;
    uvs[base * 2 + 1] = t;
    uvs[(base + 1) * 2] = 1;
    uvs[(base + 1) * 2 + 1] = t;

    normals[base * 3 + 2] = 1;
    normals[(base + 1) * 3 + 2] = 1;

    if (i < samples) {
      const a = base;
      const b = base + 1;
      const c = base + 2;
      const d = base + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}

interface HangingBadgeRigProps {
  textures: BadgeTextures;
  flipSignal: number;
  metricsRef: MutableRefObject<SlotMetrics>;
  reducedMotionRef: MutableRefObject<boolean>;
}

function HangingBadgeRig({
  textures,
  flipSignal,
  metricsRef,
  reducedMotionRef,
}: HangingBadgeRigProps) {
  const { camera, viewport, gl } = useThree();

  const cardGroupRef = useRef<THREE.Group>(null);
  const strapMeshRef = useRef<THREE.Mesh>(null);

  const cardBodyGeometry = useMemo(() => createExtrudedCardGeometry(), []);
  const cardFaceGeometry = useMemo(() => createCardFaceGeometry(), []);
  const ribbonGeometry = useMemo(() => createInitialRibbonGeometry(STRAP_SAMPLES), []);

  useEffect(() => {
    return () => {
      cardBodyGeometry.dispose();
      cardFaceGeometry.dispose();
      ribbonGeometry.dispose();
    };
  }, [cardBodyGeometry, cardFaceGeometry, ribbonGeometry]);

  const physicsRef = useRef<LanyardPhysics | null>(null);
  const badgeScaleRef = useRef(1);
  const lastLayoutSigRef = useRef("");

  const dragPlaneRef = useRef(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0));
  const raycasterRef = useRef(new THREE.Raycaster());
  const ndcRef = useRef(new THREE.Vector2());
  const hitPointRef = useRef(new THREE.Vector3());
  const grabOffsetRef = useRef(new THREE.Vector3());
  const pointerDownScreenRef = useRef({ x: 0, y: 0, moved: false });
  const cursorSetByUsRef = useRef(false);

  const scratchRef = useRef({
    quat: new THREE.Quaternion(),
    claspTop: new THREE.Vector3(),
    tangent: new THREE.Vector3(),
    side: new THREE.Vector3(),
    normal: new THREE.Vector3(),
    point: new THREE.Vector3(),
    forward: new THREE.Vector3(0, 0, 1),
    anchorVec: new THREE.Vector3(),
    curvePoints: Array.from({ length: 13 }, () => new THREE.Vector3()),
  });

  // External "Voltear" button handler
  const prevFlipSignalRef = useRef(flipSignal);
  useEffect(() => {
    if (flipSignal !== prevFlipSignalRef.current) {
      prevFlipSignalRef.current = flipSignal;
      physicsRef.current?.flipCard();
    }
  }, [flipSignal]);

  // Window-level raycast hit-test & drag so the full-bleed overlay never blocks links/buttons
  // while letting the user grab and pull the lanyard badge anywhere across the landing viewport.
  useEffect(() => {
    let lastTime = performance.now();

    const setBodyCursor = (cursor: string) => {
      if (cursor) {
        document.body.style.cursor = cursor;
        cursorSetByUsRef.current = true;
      } else if (cursorSetByUsRef.current) {
        document.body.style.cursor = "";
        cursorSetByUsRef.current = false;
      }
    };

    const clientToNdc = (clientX: number, clientY: number): boolean => {
      const rect = gl.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return false;
      }
      ndcRef.current.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1,
      );
      return true;
    };

    const raycastCard = (clientX: number, clientY: number): THREE.Intersection | null => {
      if (!cardGroupRef.current) return null;
      if (!clientToNdc(clientX, clientY)) return null;
      raycasterRef.current.setFromCamera(ndcRef.current, camera);
      const hits = raycasterRef.current.intersectObject(cardGroupRef.current, true);
      return hits.length > 0 ? hits[0] : null;
    };

    const intersectDragPlane = (clientX: number, clientY: number, out: THREE.Vector3): boolean => {
      const rect = gl.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      ndcRef.current.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycasterRef.current.setFromCamera(ndcRef.current, camera);
      return raycasterRef.current.ray.intersectPlane(dragPlaneRef.current, out) !== null;
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("a, button, input, textarea, select")) return;

      const physics = physicsRef.current;
      if (!physics) return;

      const hit = raycastCard(event.clientX, event.clientY);
      if (!hit) return;

      event.preventDefault();
      pointerDownScreenRef.current = { x: event.clientX, y: event.clientY, moved: false };
      lastTime = performance.now();

      dragPlaneRef.current.setFromNormalAndCoplanarPoint(
        new THREE.Vector3(0, 0, 1),
        physics.cardPos,
      );
      grabOffsetRef.current.subVectors(physics.cardPos, hit.point);
      grabOffsetRef.current.z = 0;

      physics.startDrag(physics.cardPos);
      setBodyCursor("grabbing");
    };

    const handlePointerMove = (event: PointerEvent) => {
      const physics = physicsRef.current;
      if (!physics) return;

      if (physics.isDragging) {
        const dx = event.clientX - pointerDownScreenRef.current.x;
        const dy = event.clientY - pointerDownScreenRef.current.y;
        if (Math.hypot(dx, dy) > 6) {
          pointerDownScreenRef.current.moved = true;
        }

        const now = performance.now();
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        if (intersectDragPlane(event.clientX, event.clientY, hitPointRef.current)) {
          hitPointRef.current.add(grabOffsetRef.current);
          hitPointRef.current.z = 0.28;
          physics.moveDrag(hitPointRef.current, dt);
        }
        return;
      }

      // Hovering only updates the cursor to "grab" — zero nudging or unwanted movement
      const target = event.target as HTMLElement | null;
      if (target?.closest("a, button")) {
        setBodyCursor("");
        return;
      }
      const hit = raycastCard(event.clientX, event.clientY);
      setBodyCursor(hit ? "grab" : "");
    };

    const handlePointerUp = () => {
      const physics = physicsRef.current;
      if (!physics || !physics.isDragging) return;

      physics.endDrag();
      setBodyCursor("");

      if (!pointerDownScreenRef.current.moved) {
        physics.flipCard();
      }
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (physicsRef.current?.isDragging) {
        event.preventDefault();
      }
    };

    window.addEventListener("pointerdown", handlePointerDown, { passive: false });
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    window.addEventListener("touchmove", handleTouchMove, { passive: false });

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      window.removeEventListener("touchmove", handleTouchMove);
      setBodyCursor("");
    };
  }, [camera, gl]);

  useFrame((_, rawDelta) => {
    const m = metricsRef.current;
    const sc = scratchRef.current;

    // Sync world anchor & crisp generous card size directly to the live .hero__visual slot
    const slotWorldW = m.widthRatio * viewport.width;
    const slotWorldH = m.heightRatio * viewport.height;
    const badgeScale = THREE.MathUtils.clamp(
      Math.min((slotWorldH * 0.64) / CARD_HEIGHT, (slotWorldW * 0.78) / CARD_WIDTH),
      0.58,
      1.25,
    );
    badgeScaleRef.current = badgeScale;

    const anchorX = m.anchorNdcX * (viewport.width * 0.5);
    const anchorY = m.anchorNdcY * (viewport.height * 0.5) + 0.04;
    const desiredCardY = m.cardCenterNdcY * (viewport.height * 0.5);
    const cardHalfHeight = (CARD_HEIGHT * 0.5 + 0.16) * badgeScale;
    const ropeLength = Math.max(0.45 * badgeScale, anchorY - (desiredCardY + cardHalfHeight));

    const layoutSig = `${anchorX.toFixed(3)}|${anchorY.toFixed(3)}|${ropeLength.toFixed(3)}|${badgeScale.toFixed(3)}`;

    if (!physicsRef.current) {
      physicsRef.current = new LanyardPhysics({
        anchor: new THREE.Vector3(anchorX, anchorY, 0),
        ropeSegments: 11,
        ropeLength,
        cardHalfHeight,
      });
      lastLayoutSigRef.current = layoutSig;
    } else if (layoutSig !== lastLayoutSigRef.current) {
      sc.anchorVec.set(anchorX, anchorY, 0);
      physicsRef.current.updateAnchor(sc.anchorVec, ropeLength, cardHalfHeight);
      lastLayoutSigRef.current = layoutSig;
    }

    const physics = physicsRef.current;
    const delta = Math.min(rawDelta, 0.05);
    physics.step(delta, reducedMotionRef.current);

    // 1. Update 3D badge position, scale & orientation
    if (cardGroupRef.current) {
      cardGroupRef.current.position.copy(physics.cardPos);
      cardGroupRef.current.scale.setScalar(badgeScale);
      physics.computeCardQuaternion(sc.quat);
      cardGroupRef.current.quaternion.copy(sc.quat);
    }

    // 2. Rebuild smooth woven 3D ribbon mesh along the Verlet chain
    if (strapMeshRef.current) {
      const geom = strapMeshRef.current.geometry;
      const posAttr = geom.getAttribute("position") as THREE.BufferAttribute;
      const normAttr = geom.getAttribute("normal") as THREE.BufferAttribute;

      const nodeCount = physics.nodes.length;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < nodeCount; i++) {
        const target = sc.curvePoints[i] ?? new THREE.Vector3();
        target.copy(physics.nodes[i]);
        pts.push(target);
      }

      // Pin final endpoint cleanly into the metal crimp collar
      sc.claspTop
        .set(0, (CARD_HEIGHT * 0.5 + 0.175) * badgeScale, 0)
        .applyQuaternion(sc.quat)
        .add(physics.cardPos);
      pts[pts.length - 1].copy(sc.claspTop);

      const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.5);
      const clampedTwist = THREE.MathUtils.clamp(
        Math.atan2(Math.sin(physics.spinAngle), Math.cos(physics.spinAngle)),
        -1.35,
        1.35,
      );

      for (let i = 0; i <= STRAP_SAMPLES; i++) {
        const t = i / STRAP_SAMPLES;
        curve.getPoint(t, sc.point);
        curve.getTangent(t, sc.tangent).normalize();

        const twist = t * t * clampedTwist;
        const cosT = Math.cos(twist);
        const sinT = Math.sin(twist);

        sc.forward.set(sinT, 0, cosT).normalize();
        sc.side.crossVectors(sc.tangent, sc.forward);
        if (sc.side.lengthSq() < 0.0001) {
          sc.side.set(1, 0, 0);
        } else {
          sc.side.normalize();
        }
        sc.normal.crossVectors(sc.side, sc.tangent).normalize();

        const widthFactor = i >= STRAP_SAMPLES - 2 ? 0.92 : 1.0;
        const hw = STRAP_HALF_WIDTH * badgeScale * widthFactor;

        const leftIdx = i * 2;
        const rightIdx = leftIdx + 1;

        posAttr.setXYZ(
          leftIdx,
          sc.point.x - sc.side.x * hw,
          sc.point.y - sc.side.y * hw,
          sc.point.z - sc.side.z * hw,
        );
        posAttr.setXYZ(
          rightIdx,
          sc.point.x + sc.side.x * hw,
          sc.point.y + sc.side.y * hw,
          sc.point.z + sc.side.z * hw,
        );

        normAttr.setXYZ(leftIdx, sc.normal.x, sc.normal.y, sc.normal.z);
        normAttr.setXYZ(rightIdx, sc.normal.x, sc.normal.y, sc.normal.z);
      }

      posAttr.needsUpdate = true;
      normAttr.needsUpdate = true;
      geom.computeBoundingSphere();
    }
  });

  const faceOffset = CARD_DEPTH * 0.5 + 0.0125;

  return (
    <group>
      {/* Dynamic 3D Woven Lanyard Strap */}
      <mesh ref={strapMeshRef} geometry={ribbonGeometry} frustumCulled={false}>
        <meshStandardMaterial
          map={textures.strap}
          roughness={0.8}
          metalness={0.08}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Hanging 3D ID Badge + Metallic Clasp Hardware */}
      <group ref={cardGroupRef}>
        {/* Brushed Anodized Aluminum Beveled Frame */}
        <mesh geometry={cardBodyGeometry}>
          <meshPhysicalMaterial
            color="#2b4368"
            metalness={0.88}
            roughness={0.22}
            clearcoat={0.85}
            clearcoatRoughness={0.18}
          />
        </mesh>

        {/* Front Laminated Face */}
        <mesh geometry={cardFaceGeometry} position={[0, 0, faceOffset]}>
          <meshPhysicalMaterial
            map={textures.front}
            roughness={0.26}
            metalness={0.08}
            clearcoat={0.9}
            clearcoatRoughness={0.14}
            iridescence={0.28}
            iridescenceIOR={1.32}
            iridescenceThicknessRange={[160, 360]}
          />
        </mesh>

        {/* Back Laminated Face */}
        <mesh
          geometry={cardFaceGeometry}
          position={[0, 0, -faceOffset]}
          rotation={[0, Math.PI, 0]}
        >
          <meshPhysicalMaterial
            map={textures.back}
            roughness={0.28}
            metalness={0.12}
            clearcoat={0.9}
            clearcoatRoughness={0.16}
            iridescence={0.24}
            iridescenceIOR={1.32}
            iridescenceThicknessRange={[180, 360]}
          />
        </mesh>

        {/* Metallic Slot Ring & Swivel Clasp Hardware */}
        <group position={[0, CARD_HEIGHT * 0.5, 0]}>
          <mesh position={[0, -0.045, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, 1.35, 1]}>
            <torusGeometry args={[0.072, 0.015, 14, 32]} />
            <meshStandardMaterial color="#b4cae6" metalness={0.95} roughness={0.16} />
          </mesh>

          <mesh position={[0, 0.078, 0]}>
            <cylinderGeometry args={[0.034, 0.044, 0.098, 20]} />
            <meshStandardMaterial color="#9bb5d6" metalness={0.94} roughness={0.18} />
          </mesh>

          <mesh position={[0, 0.128, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.048, 0.012, 12, 24]} />
            <meshStandardMaterial color="#c4d8f2" metalness={0.95} roughness={0.15} />
          </mesh>

          <mesh position={[0, 0.18, 0]}>
            <boxGeometry args={[0.32, 0.092, 0.048]} />
            <meshStandardMaterial color="#1d2c46" metalness={0.86} roughness={0.28} />
          </mesh>

          <mesh position={[-0.09, 0.18, 0.025]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.013, 0.013, 0.008, 12]} />
            <meshStandardMaterial color="#9db8db" metalness={0.95} roughness={0.2} />
          </mesh>
          <mesh position={[0.09, 0.18, 0.025]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.013, 0.013, 0.008, 12]} />
            <meshStandardMaterial color="#9db8db" metalness={0.95} roughness={0.2} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

interface HeroSceneProps {
  flipSignal: number;
  slotRef: RefObject<HTMLDivElement | null>;
  onReady?: () => void;
}

export function HeroScene({ flipSignal, slotRef, onReady }: HeroSceneProps) {
  const [textures, setTextures] = useState<BadgeTextures | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const reducedMotionRef = useRef(false);

  const metricsRef = useRef<SlotMetrics>({
    anchorNdcX: 0.44,
    anchorNdcY: 1.0,
    cardCenterNdcY: 0.05,
    widthRatio: 0.42,
    heightRatio: 0.82,
  });

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reducedMotionRef.current = media.matches;
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  // Measure the .hero__visual layout slot relative to the full-bleed canvas overlay
  useEffect(() => {
    const measure = () => {
      const slot = slotRef.current;
      const overlay = overlayRef.current;
      if (!slot || !overlay) return;

      const s = slot.getBoundingClientRect();
      const o = overlay.getBoundingClientRect();
      if (o.width <= 0 || o.height <= 0 || s.width <= 0 || s.height <= 0) return;

      const anchorNdcX = ((s.left + s.width * 0.5 - o.left) / o.width) * 2 - 1;
      const anchorNdcY = 1 - ((s.top - o.top) / o.height) * 2;
      const cardCenterNdcY = 1 - ((s.top + s.height * 0.52 - o.top) / o.height) * 2;

      metricsRef.current = {
        anchorNdcX,
        anchorNdcY,
        cardCenterNdcY,
        widthRatio: s.width / o.width,
        heightRatio: s.height / o.height,
      };
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (slotRef.current) ro.observe(slotRef.current);
    if (overlayRef.current) ro.observe(overlayRef.current);
    window.addEventListener("resize", measure);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [slotRef]);

  useEffect(() => {
    let active = true;
    const image = new window.Image();
    image.crossOrigin = "anonymous";
    image.src = "/profile-cutout.png";

    image.onload = () => {
      if (!active) return;

      const front = createBadgeFrontTexture(image);
      const back = createBadgeBackTexture();
      const strap = createLanyardStrapTexture();

      setTextures({ front, back, strap });
      onReady?.();
    };

    return () => {
      active = false;
    };
  }, [onReady]);

  useEffect(() => {
    return () => {
      textures?.front.dispose();
      textures?.back.dispose();
      textures?.strap.dispose();
    };
  }, [textures]);

  return (
    <div
      ref={overlayRef}
      className="hero-lanyard-layer"
      aria-label="Carnet 3D colgante e interactivo de Jesús Fernando Carvajal; arrástralo libremente por la pantalla o haz clic para girarlo"
    >
      <Canvas
        camera={{ position: [0, 0, 6.8], fov: 32 }}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <ambientLight intensity={0.95} color="#e2efff" />
        <directionalLight position={[2.8, 4.2, 6.2]} intensity={1.55} color="#ffffff" />
        <directionalLight position={[-4.5, -1.2, 3.6]} intensity={0.75} color="#66adff" />

        {/* Crisp procedural studio softboxes for realistic laminated reflections */}
        <Environment resolution={256}>
          <Lightformer
            intensity={2.1}
            color="#ffffff"
            position={[0, 3.5, 5]}
            rotation={[0, 0, 0]}
            scale={[9, 2.5, 1]}
          />
          <Lightformer
            intensity={1.9}
            color="#72b7ff"
            position={[-6, 1, 2]}
            rotation={[0, Math.PI / 3, 0]}
            scale={[5, 6, 1]}
          />
          <Lightformer
            intensity={1.6}
            color="#dceeff"
            position={[6, -0.5, 3]}
            rotation={[0, -Math.PI / 3, 0]}
            scale={[5, 5, 1]}
          />
        </Environment>

        {textures ? (
          <HangingBadgeRig
            textures={textures}
            flipSignal={flipSignal}
            metricsRef={metricsRef}
            reducedMotionRef={reducedMotionRef}
          />
        ) : null}
      </Canvas>
    </div>
  );
}
