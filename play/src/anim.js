// Veldra — character animation. One mixer per unit, driven by the shared clip set.

import * as THREE from 'three';
import { state } from './world.js';

export function makeAnimator(obj) {
  if (!obj || !state.clips || state.clips.size === 0) return null;
  const mixer = new THREE.AnimationMixer(obj);
  // The root bone carries each rig's own up-axis correction: identity for one,
  // a quarter turn for another. Remember what it is before any clip touches it.
  let rootBone = null;
  let rootBind = null;
  obj.traverse((o) => { if (o.isBone && o.name === 'root' && !rootBone) { rootBone = o; rootBind = o.quaternion.clone(); } });
  let current = null;
  let currentName = '';

  return {
    get name() { return currentName; },
    // rate scales the clip to the unit's speed, so feet stop sliding.
    play(name, fade = 0.18, rate = 1) {
      // KayKit characters bring a different clip vocabulary; fall back to it.
      const KK = { Jog_Fwd_Loop: 'Walking_A', Sprint_Loop: 'Running_A',
        Idle_Loop: 'Idle_A', Interact: 'Interact', Death01: 'Death_A', Hit01: 'Hit_A' };
      const clip = state.clips.get(name)
        || (KK[name] ? state.clips.get(`kk:${KK[name]}`) : null);
      if (!clip) return;
      if (currentName === name) {
        if (current) current.setEffectiveTimeScale(rate);
        return;
      }
      const action = mixer.clipAction(clip);
      action.enabled = true;
      action.setEffectiveTimeScale(rate);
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
    update(dt) {
      mixer.update(dt);
      // The KayKit rig keeps its Z-up to Y-up correction on a bone called root,
      // and the mixer writes a Z-up value back onto it, laying the character flat.
      // Hold that bone upright; every other bone is the clip's business.
      // Hold the root at its bind pose: the clips write their own up-axis value
      // there, which flattens a character whose rig expects a different one.
      if (rootBone && rootBind) rootBone.quaternion.copy(rootBind);
    },
  };
}
