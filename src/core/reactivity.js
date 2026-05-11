/**
 * REACTIVITY SYSTEM (Observable / Signals)
 * ---------------------------------------
 * A vanilla JS implementation of a dependency-tracking system using Proxies.
 */

// Global stack to track the currently running effect
const effectStack = [];

// WeakMap to store dependencies: Target -> Key -> Set of Effects
const targetMap = new WeakMap();

/**
 * Tracks a dependency between the current effect and a target property.
 */
function track(target, key) {
  const activeEffect = effectStack[effectStack.length - 1];
  if (!activeEffect) return;

  let depsMap = targetMap.get(target);
  if (!depsMap) {
    depsMap = new Map();
    targetMap.set(target, depsMap);
  }

  let dep = depsMap.get(key);
  if (!dep) {
    dep = new Set();
    depsMap.set(key, dep);
  }

  dep.add(activeEffect);
}

/**
 * Notifies all effects that depend on a specific target property.
 */
function trigger(target, key) {
  const depsMap = targetMap.get(target);
  if (!depsMap) return;

  const dep = depsMap.get(key);
  if (dep) {
    // We create a new Set to avoid infinite loops if an effect modifies the same key
    const effectsToRun = new Set(dep);
    effectsToRun.forEach((effect) => effect());
  }
}

/**
 * Creates an Observable Proxy.
 * Supports the '$property' syntax to return an accessor function (Signal).
 */
export function observable(obj) {
  return new Proxy(obj, {
    get(target, key, receiver) {
      // Handle the '$' prefix for "Signals"
      if (typeof key === "string" && key.startsWith("$")) {
        const actualKey = key.slice(1);
        if (actualKey in target) {
          // Return an accessor function that automatically tracks dependencies
          return () => {
            track(target, actualKey);
            return target[actualKey];
          };
        }
      }

      // Standard tracking for direct access
      track(target, key);
      return Reflect.get(target, key, receiver);
    },

    set(target, key, value, receiver) {
      const oldValue = target[key];
      const result = Reflect.set(target, key, value, receiver);
      
      // Only trigger if the value actually changed
      if (oldValue !== value) {
        trigger(target, key);
      }
      
      return result;
    },
  });
}

/**
 * Creates a Side Effect that reacts to observable changes.
 * Can be used with a Getter Function (like state.$score) or a whole function block.
 */
export function react(triggerOrFn, effect) {
  let isFirstRun = true;

  const runner = () => {
    try {
      effectStack.push(runner);
      // If we provided two arguments, the first is a trigger signal/accessor
      if (effect) {
        triggerOrFn(); // Link the dependency
        
        // Skip calling the side effect on the very first run
        if (!isFirstRun) {
          effect();
        }
      } else {
        // If one argument, it's an auto-tracking function (like a 'watch')
        triggerOrFn();
      }
      isFirstRun = false;
    } finally {
      effectStack.pop();
    }
  };

  runner(); // Run once immediately to establish dependencies
}
