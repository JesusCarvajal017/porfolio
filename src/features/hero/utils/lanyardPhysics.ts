import * as THREE from "three";

export interface LanyardPhysicsConfig {
  anchor: THREE.Vector3;
  ropeSegments: number;
  ropeLength: number;
  cardHalfHeight: number;
}

export class LanyardPhysics {
  readonly anchor: THREE.Vector3;
  readonly nodes: THREE.Vector3[];
  readonly prevNodes: THREE.Vector3[];
  segmentLength: number;
  cardHalfHeight: number;

  readonly cardPos: THREE.Vector3;
  readonly prevCardPos: THREE.Vector3;

  spinAngle = 0;
  spinVelocity = 0;
  targetFlipAngle = 0;

  isDragging = false;
  readonly dragTarget = new THREE.Vector3();
  readonly smoothedPointerVel = new THREE.Vector3();
  readonly lastDragTarget = new THREE.Vector3();

  // Reusable scratch vectors to avoid per-frame GC allocations
  private readonly _delta = new THREE.Vector3();
  private readonly _up = new THREE.Vector3();
  private readonly _right = new THREE.Vector3();
  private readonly _forward = new THREE.Vector3();
  private readonly _rotMat = new THREE.Matrix4();
  private readonly _spinQuat = new THREE.Quaternion();
  private readonly _baseQuat = new THREE.Quaternion();
  private readonly _yAxis = new THREE.Vector3(0, 1, 0);

  constructor(config: LanyardPhysicsConfig) {
    this.anchor = config.anchor.clone();
    this.cardHalfHeight = config.cardHalfHeight;
    this.segmentLength = config.ropeLength / config.ropeSegments;

    this.nodes = [];
    this.prevNodes = [];

    for (let i = 0; i <= config.ropeSegments; i++) {
      const p = new THREE.Vector3(
        this.anchor.x,
        this.anchor.y - i * this.segmentLength,
        this.anchor.z,
      );
      this.nodes.push(p);
      this.prevNodes.push(p.clone());
    }

    const clasp = this.nodes[this.nodes.length - 1];
    this.cardPos = new THREE.Vector3(clasp.x, clasp.y - this.cardHalfHeight, clasp.z);
    this.prevCardPos = this.cardPos.clone();
  }

  get claspPos(): THREE.Vector3 {
    return this.nodes[this.nodes.length - 1];
  }

  get restCardY(): number {
    return this.anchor.y - this.segmentLength * (this.nodes.length - 1) - this.cardHalfHeight;
  }

  /**
   * Repositions the anchor & rope length cleanly on viewport resize without introducing drift.
   */
  updateAnchor(newAnchor: THREE.Vector3, newRopeLength: number, newCardHalfHeight?: number): void {
    const dx = newAnchor.x - this.anchor.x;
    const dy = newAnchor.y - this.anchor.y;
    const dz = newAnchor.z - this.anchor.z;

    this.anchor.copy(newAnchor);
    this.segmentLength = newRopeLength / (this.nodes.length - 1);
    if (newCardHalfHeight !== undefined) {
      this.cardHalfHeight = newCardHalfHeight;
    }

    if (!this.isDragging) {
      // Snap cleanly to new vertical rest line on layout resize
      for (let i = 0; i < this.nodes.length; i++) {
        const y = this.anchor.y - i * this.segmentLength;
        this.nodes[i].set(this.anchor.x, y, this.anchor.z);
        this.prevNodes[i].set(this.anchor.x, y, this.anchor.z);
      }
      const clasp = this.claspPos;
      this.cardPos.set(clasp.x, clasp.y - this.cardHalfHeight, clasp.z);
      this.prevCardPos.copy(this.cardPos);
    } else {
      for (let i = 0; i < this.nodes.length; i++) {
        this.nodes[i].x += dx;
        this.nodes[i].y += dy;
        this.nodes[i].z += dz;
        this.prevNodes[i].x += dx;
        this.prevNodes[i].y += dy;
        this.prevNodes[i].z += dz;
      }
    }
  }

  startDrag(worldPoint: THREE.Vector3): void {
    this.isDragging = true;
    this.dragTarget.copy(worldPoint);
    this.lastDragTarget.copy(worldPoint);
    this.smoothedPointerVel.set(0, 0, 0);
  }

  moveDrag(worldPoint: THREE.Vector3, dt: number): void {
    if (!this.isDragging) return;

    // Generous elastic stretch radius so the badge can be dragged freely across the entire hero
    const fromAnchor = this._delta.copy(worldPoint).sub(this.anchor);
    const maxReach = 9.5;
    const len = fromAnchor.length();
    if (len > maxReach) {
      fromAnchor.multiplyScalar(maxReach / len);
      this.dragTarget.copy(this.anchor).add(fromAnchor);
    } else {
      this.dragTarget.copy(worldPoint);
    }

    // Lift slightly forward in +Z while held
    this.dragTarget.z = THREE.MathUtils.clamp(this.dragTarget.z, 0.14, 0.48);

    const safeDt = Math.max(dt, 0.008);
    const vx = (this.dragTarget.x - this.lastDragTarget.x) / safeDt;
    const vy = (this.dragTarget.y - this.lastDragTarget.y) / safeDt;
    this.smoothedPointerVel.x = THREE.MathUtils.lerp(this.smoothedPointerVel.x, vx, 0.42);
    this.smoothedPointerVel.y = THREE.MathUtils.lerp(this.smoothedPointerVel.y, vy, 0.42);

    // Subtle twist proportional to horizontal drag speed
    this.spinVelocity += THREE.MathUtils.clamp(vx * 0.032, -0.25, 0.25);
    this.lastDragTarget.copy(this.dragTarget);
  }

  endDrag(): void {
    if (!this.isDragging) return;
    this.isDragging = false;

    const impulseScale = 0.0075;
    const maxSpeed = 0.13;
    const vx = THREE.MathUtils.clamp(this.smoothedPointerVel.x * impulseScale, -maxSpeed, maxSpeed);
    const vy = THREE.MathUtils.clamp(this.smoothedPointerVel.y * impulseScale, -maxSpeed, maxSpeed);

    this.prevCardPos.set(
      this.cardPos.x - vx,
      this.cardPos.y - vy,
      this.cardPos.z + 0.01,
    );
    this.spinVelocity += THREE.MathUtils.clamp(this.smoothedPointerVel.x * 0.24, -4.5, 4.5);
  }

  flipCard(): void {
    this.targetFlipAngle = this.targetFlipAngle === 0 ? Math.PI : 0;
    this.spinVelocity += 7.2;
  }

  step(rawDelta: number, reducedMotion: boolean): void {
    const dt = Math.min(rawDelta, 0.033);
    const substeps = 4;
    const subDt = dt / substeps;
    const subDtSq = subDt * subDt;

    const gravity = -26.0;
    const ropeDamping = reducedMotion ? 0.92 : 0.976;
    const cardDamping = reducedMotion ? 0.92 : 0.98;
    const lastIdx = this.nodes.length - 1;

    // Elastic segment target when dragged far past natural rope length
    let activeSegmentLength = this.segmentLength;
    if (this.isDragging) {
      const distToAnchor = this.cardPos.distanceTo(this.anchor);
      const naturalTotal = this.segmentLength * lastIdx + this.cardHalfHeight;
      if (distToAnchor > naturalTotal) {
        const stretchedRope = Math.max(
          this.segmentLength * lastIdx,
          distToAnchor - this.cardHalfHeight,
        );
        activeSegmentLength = stretchedRope / lastIdx;
      }
    }

    for (let s = 0; s < substeps; s++) {
      // 1. Integrate rope nodes (Verlet)
      for (let i = 1; i <= lastIdx; i++) {
        const cur = this.nodes[i];
        const prev = this.prevNodes[i];

        const vx = (cur.x - prev.x) * ropeDamping;
        const vy = (cur.y - prev.y) * ropeDamping;
        const vz = (cur.z - prev.z) * ropeDamping;

        prev.copy(cur);
        cur.x += vx;
        cur.y += vy + gravity * subDtSq;
        cur.z += vz - (cur.z - this.anchor.z) * 6.0 * subDtSq;
      }

      // 2. Integrate card mass
      if (this.isDragging) {
        this.prevCardPos.copy(this.cardPos);
        this.cardPos.lerp(this.dragTarget, 0.42);
      } else {
        const cvx = (this.cardPos.x - this.prevCardPos.x) * cardDamping;
        const cvy = (this.cardPos.y - this.prevCardPos.y) * cardDamping;
        const cvz = (this.cardPos.z - this.prevCardPos.z) * cardDamping;

        this.prevCardPos.copy(this.cardPos);
        // Spring cleanly back to the exact anchor X/Z vertical equilibrium line
        const restoreX = -(this.cardPos.x - this.anchor.x) * 4.2;
        const restoreZ = -(this.cardPos.z - this.anchor.z) * 14.0;

        this.cardPos.x += cvx + restoreX * subDtSq;
        this.cardPos.y += cvy + gravity * 1.15 * subDtSq;
        this.cardPos.z += cvz + restoreZ * subDtSq;
      }

      // 3. Relax rope and card distance constraints
      const iterations = 10;
      for (let iter = 0; iter < iterations; iter++) {
        this.nodes[0].copy(this.anchor);

        for (let i = 0; i < lastIdx; i++) {
          const a = this.nodes[i];
          const b = this.nodes[i + 1];
          this._delta.subVectors(b, a);
          const dist = this._delta.length();
          if (dist < 0.00001) continue;

          const diff = (dist - activeSegmentLength) / dist;
          if (i === 0) {
            b.addScaledVector(this._delta, -diff);
          } else {
            a.addScaledVector(this._delta, diff * 0.5);
            b.addScaledVector(this._delta, -diff * 0.5);
          }
        }

        const clasp = this.nodes[lastIdx];
        this._delta.subVectors(this.cardPos, clasp);
        const cardDist = this._delta.length();
        if (cardDist > 0.00001) {
          const diff = (cardDist - this.cardHalfHeight) / cardDist;
          if (this.isDragging) {
            clasp.addScaledVector(this._delta, diff * 0.92);
            this.cardPos.addScaledVector(this._delta, -diff * 0.08);
          } else {
            clasp.addScaledVector(this._delta, diff * 0.65);
            this.cardPos.addScaledVector(this._delta, -diff * 0.35);
          }
        }
      }

      this.nodes[0].copy(this.anchor);
    }

    // 4. Torsional spring for Y-axis spin (smoothly settles dead-flat to targetFlipAngle)
    const shortestDiff = Math.atan2(
      Math.sin(this.targetFlipAngle - this.spinAngle),
      Math.cos(this.targetFlipAngle - this.spinAngle),
    );
    const cardVelX = (this.cardPos.x - this.prevCardPos.x) / Math.max(dt, 0.008);

    const springK = this.isDragging ? 14 : 30;
    const dampingC = this.isDragging ? 7.2 : 6.4;
    const swingTorque = this.isDragging ? 0 : cardVelX * 0.35;

    const angularAcc = shortestDiff * springK - this.spinVelocity * dampingC + swingTorque;
    this.spinVelocity += angularAcc * dt;
    this.spinAngle += this.spinVelocity * dt;

    // 5. Micro-sleep settlement so the card stays 100% still and centered at rest (zero drift)
    if (!this.isDragging) {
      const cardSpeed = this.cardPos.distanceTo(this.prevCardPos);
      const offsetX = Math.abs(this.cardPos.x - this.anchor.x);
      const offsetZ = Math.abs(this.cardPos.z - this.anchor.z);
      const offsetY = Math.abs(this.cardPos.y - this.restCardY);

      if (cardSpeed < 0.0006 && offsetX < 0.006 && offsetZ < 0.006 && offsetY < 0.015) {
        for (let i = 1; i <= lastIdx; i++) {
          const restY = this.anchor.y - i * this.segmentLength;
          this.nodes[i].x = THREE.MathUtils.lerp(this.nodes[i].x, this.anchor.x, 0.2);
          this.nodes[i].y = THREE.MathUtils.lerp(this.nodes[i].y, restY, 0.2);
          this.nodes[i].z = THREE.MathUtils.lerp(this.nodes[i].z, this.anchor.z, 0.2);
          this.prevNodes[i].copy(this.nodes[i]);
        }
        this.cardPos.x = THREE.MathUtils.lerp(this.cardPos.x, this.anchor.x, 0.2);
        this.cardPos.y = THREE.MathUtils.lerp(this.cardPos.y, this.restCardY, 0.2);
        this.cardPos.z = THREE.MathUtils.lerp(this.cardPos.z, this.anchor.z, 0.2);
        this.prevCardPos.copy(this.cardPos);
      }

      if (Math.abs(shortestDiff) < 0.002 && Math.abs(this.spinVelocity) < 0.01) {
        this.spinAngle = this.targetFlipAngle;
        this.spinVelocity = 0;
      }
    }
  }

  /**
   * Computes the card's 3D world orientation quaternion so its top always aligns
   * cleanly with the clasp swivel while spinning smoothly around its own vertical axis.
   */
  computeCardQuaternion(out: THREE.Quaternion): THREE.Quaternion {
    this._up.subVectors(this.claspPos, this.cardPos).normalize();
    if (this._up.lengthSq() < 0.001) {
      this._up.set(0, 1, 0);
    }

    this._forward.set(0, 0, 1);
    this._right.crossVectors(this._up, this._forward);
    if (this._right.lengthSq() < 0.0001) {
      this._right.set(1, 0, 0);
    } else {
      this._right.normalize();
    }
    this._forward.crossVectors(this._right, this._up).normalize();

    this._rotMat.makeBasis(this._right, this._up, this._forward);
    this._baseQuat.setFromRotationMatrix(this._rotMat);

    this._spinQuat.setFromAxisAngle(this._yAxis, this.spinAngle);
    out.copy(this._baseQuat).multiply(this._spinQuat);

    return out;
  }
}
