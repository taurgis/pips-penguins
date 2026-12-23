/**
 * @file The camera over Pip's island: the whole of it, or one guest close up,
 * first with its whole way out of the sea and, once it is there, nearer to it.
 */

import { OrthographicCamera, Vector3 } from 'three';
import { arrivalFrame, between, LOOK_DOWN } from './colony-layout.js';

/** How long the picture takes to come nearer to a guest that has arrived. */
const NEARER_S = 1.2;

export function createColonyCamera() {
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  let view = { width: 4, height: 4 };
  /** @type {{ far: ReturnType<typeof arrivalFrame>, near: ReturnType<typeof arrivalFrame> }|null} */
  let frames = null;
  /** How near a close picture is, 0 to 1. */
  let nearer = 0;

  /** The middle of the screen looks at the ground where `middle` shows. */
  function aim(next, middle) {
    view = next;
    Object.assign(camera, { left: -view.width / 2, right: view.width / 2, top: view.height / 2, bottom: -view.height / 2 });
    const at = new Vector3(middle.u, 0, -middle.v / Math.sin(LOOK_DOWN));
    camera.position.set(at.x, Math.sin(LOOK_DOWN) * 60, at.z + Math.cos(LOOK_DOWN) * 60);
    camera.lookAt(at);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  function aimBetween() {
    const next = between(frames.far, frames.near, nearer);
    aim(next.view, next.middle);
  }

  return {
    camera,
    /** What the screen shows, in world units. */
    get view() { return view; },
    /** A close picture has not come all the way yet. */
    get coming() { return frames !== null && nearer < 1; },
    /** The next close picture starts from the whole way, or in calm motion already near. */
    reset(calm) {
      nearer = calm ? 1 : 0;
    },
    /** All of the island. @param {{ width: number, height: number }} next */
    whole(next) {
      frames = null;
      aim(next, { u: 0, v: 0 });
    },
    /** One guest; answers the widest picture there will be. @param {import('./colony-rooms.js').Room} room @param {number} aspect */
    closeUp(room, aspect) {
      frames = { far: arrivalFrame(room, aspect), near: arrivalFrame({ ...room, way: room.reach }, aspect) };
      aimBetween();
      return frames.far;
    },
    /** @param {number} dt time after the guest has arrived */
    come(dt) {
      if (frames === null || nearer >= 1) return;
      nearer = Math.min(1, nearer + dt / NEARER_S);
      aimBetween();
    },
  };
}
