// Veldra — resolve the browser's import map for Node.
//
// The game imports `three` and `three/addons/...`, which the browser resolves
// through the import map in play/index.html. Node has no import map, so this
// hook points the same specifiers at the vendored copies. Nothing else about
// the resolution changes, which keeps a headless run on the same three.js the
// page loads.

const VENDOR = new URL('../play/vendor/', import.meta.url);

export async function resolve(specifier, context, next) {
  if (specifier === 'three') {
    return { url: new URL('three.module.js', VENDOR).href, shortCircuit: true };
  }
  if (specifier.startsWith('three/addons/')) {
    const rest = specifier.slice('three/addons/'.length);
    return { url: new URL(rest, VENDOR).href, shortCircuit: true };
  }
  return next(specifier, context);
}
