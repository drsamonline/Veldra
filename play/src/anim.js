// Veldra — character animation. One mixer per unit, driven by the shared clip set.

import * as THREE from 'three';
import { state } from './world.js';
import { CLIP_SPEED, CLIP_RATE_MIN, CLIP_RATE_MAX } from './config.js';

// How fast to play a locomotion clip so the feet keep up with the ground. The
// rate is the unit's speed over the clip's own stride speed, clamped to a band
// where the clip still reads as a walk or a run rather than as a flicker.
export function clipRate(speed, clip = 'Jog_Fwd_Loop') {
  const stride = CLIP_SPEED[clip] || CLIP_SPEED.Jog_Fwd_Loop;
  const raw = (Number.isFinite(speed) ? speed : 0) / stride;
  return Math.max(CLIP_RATE_MIN, Math.min(CLIP_RATE_MAX, raw));
}

// Two skeletons, two clip sets, and the two do not interchange: a Mixamo clip
// played on a KayKit rig moves nothing at all. Both rigs carry a bone called
// `root`, so the root is no guide — the hand slots are, and only KayKit has them.
export function rigKind(boneNames) {
  // three.js strips the dots out of a glTF node name, so the hand slots arrive
  // as `handslotl` and `handslotr`: compare with the punctuation and the case
  // taken out, or every KayKit character reads as Mixamo and stands in a T-pose.
  for (const n of boneNames) {
    const k = String(n).toLowerCase().replace(/[^a-z0-9]/g, '');
    if (k === 'handslotl' || k === 'handslotr') return 'kaykit';
  }
  return 'mixamo';
}

export function makeAnimator(obj) {
  if (!obj || !state.clips || state.clips.size === 0) return null;
  const mixer = new THREE.AnimationMixer(obj);
  // The root bone carries each rig's own up-axis correction: identity for one,
  // a quarter turn for another. Remember what it is before any clip touches it.
  let rootBone = null;
  let rootBind = null;
  const bones = [];
  obj.traverse((o) => {
    if (!o.isBone) return;
    bones.push(o.name);
    if (o.name === 'root' && !rootBone) { rootBone = o; rootBind = o.quaternion.clone(); }
  });
  const rig = rigKind(bones);
  let current = null;
  let currentName = '';

  // KayKit characters bring a different clip vocabulary; fall back to it. Both
  // play and once go through this, or a death played on a KayKit rig binds
  // nothing and the unit just stops where it stood.
  const KK = { Jog_Fwd_Loop: 'Walking_A', Sprint_Loop: 'Running_A',
    Idle_Loop: 'Idle_A', Interact: 'Interact', Death01: 'Death_A', Hit01: 'Hit_A' };
  const resolveClip = (name) => {
    const kkName = KK[name] ? `kk:${KK[name]}` : null;
    const plain = state.clips.get(name) || null;
    const kaykitClip = kkName ? state.clips.get(kkName) : null;
    return rig === 'kaykit' ? (kaykitClip || plain) : (plain || kaykitClip);
  };

  return {
    get name() { return currentName; },
    // rate scales the clip to the unit's speed, so feet stop sliding.
    play(name, fade = 0.18, rate = 1) {
      const clip = resolveClip(name);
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
      const clip = resolveClip(name);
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
