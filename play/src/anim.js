// Veldra — character animation. One mixer per unit, driven by the shared clip set.

import * as THREE from 'three';
import { state } from './world.js';

export function makeAnimator(obj) {
  if (!obj || !state.clips || state.clips.size === 0) return null;
  const mixer = new THREE.AnimationMixer(obj);
  let current = null;
  let currentName = '';

  return {
    get name() { return currentName; },
    play(name, fade = 0.18) {
      const clip = state.clips.get(name);
      if (!clip || currentName === name) return;
      const action = mixer.clipAction(clip);
      action.enabled = true;
      action.setEffectiveTimeScale(1);
      action.setEffectiveWeight(1);
      action.reset().play();
      if (current && current !== action) action.crossFadeFrom(current, fade, true);
      current = action;
      currentName = name;
    },
    once(name) {
      const clip = state.clips.get(name);
      if (!clip) return;
      const action = mixer.clipAction(clip);
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.reset().play();
      if (current) current.fadeOut(0.12);
      current = action;
      currentName = name;
    },
    update(dt) { mixer.update(dt); },
  };
}
