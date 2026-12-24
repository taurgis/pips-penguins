/**
 * @file The picture behind Pip on the start screen. The sea, the land and what
 * lies still on them are drawn once, copied to a texture as large as the
 * canvas, and laid behind everything that moves in every frame after that.
 * After pips-wind-ups.
 */

import {
  FramebufferTexture, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2,
} from 'three';

/** The layer of what stands still: it is in the picture, and not drawn again. */
export const STILL = 1;

/** @param {import('three').WebGLRenderer} renderer */
export function createBackdrop(renderer) {
  // The copy as it is: where there is sky it stays see-through, for the style sheet's.
  const paper = new ShaderMaterial({
    uniforms: { uPrint: { value: null } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
    fragmentShader: 'uniform sampler2D uPrint; varying vec2 vUv; void main() { gl_FragColor = texture2D( uPrint, vUv ); }',
    depthTest: false,
    depthWrite: false,
  });
  const sheet = new Scene();
  const flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new Mesh(new PlaneGeometry(2, 2), paper);
  quad.frustumCulled = false;
  sheet.add(quad);

  /** @type {FramebufferTexture|null} */
  let texture = null;
  let printed = false;
  const size = new Vector2();

  /** Give the texture back. */
  function free() {
    texture?.dispose();
    texture = null;
    printed = false;
  }

  function print(scene, camera) {
    camera.layers.set(STILL);
    // The renderer clears to see-through only as it draws: a clear by hand before
    // the first picture would leave the sky black.
    renderer.autoClear = true;
    renderer.render(scene, camera);
    renderer.autoClear = false;
    camera.layers.set(0);
    renderer.getDrawingBufferSize(size);
    if (texture?.image.width !== size.x || texture.image.height !== size.y) {
      free();
      texture = new FramebufferTexture(size.x, size.y);
    }
    renderer.copyFramebufferToTexture(texture);
    paper.uniforms.uPrint.value = texture;
    printed = true;
  }

  return {
    /** The picture, and over it what moves: everything of the scene on the first layer. */
    draw(scene, camera) {
      renderer.autoClear = false;
      if (!printed) print(scene, camera);
      renderer.clear();
      renderer.render(sheet, flat);
      // What moves is nearer than what was painted.
      renderer.clearDepth();
      renderer.render(scene, camera);
      renderer.autoClear = true;
    },
    /** Make the picture anew the next time: what stands still looks different now. */
    forget() { printed = false; },
    free,
    dispose() {
      free();
      quad.geometry.dispose();
      paper.dispose();
    },
  };
}
