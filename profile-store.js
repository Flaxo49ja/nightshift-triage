// The only profile persistence in RPG1 is the page's memory. Swapping this
// module for localStorage or a server later must not change rpg.js.
let profile = null;

export function get() {
  return profile;
}

export function set(next) {
  profile = next;
}

export function clear() {
  profile = null;
}
