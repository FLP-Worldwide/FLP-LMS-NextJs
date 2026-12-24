/**
 * The access rules the API sends with /me ({ "path pattern": "" | "r" | "rw" }).
 * The API enforces them; here they only decide what is shown. The longest matching pattern wins.
 */
export function canAccess(rules, path, write = false) {
  const match = Object.keys(rules || {})
    .filter((pattern) => matches(pattern, path))
    .sort((a, b) => b.length - a.length)[0];

  const access = match === undefined ? "" : rules[match];

  return write ? access === "rw" : access !== "";
}

function matches(pattern, path) {
  const source = pattern
    .split("*")
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");

  return new RegExp(`^${source}(/.*)?$`).test(path);
}

/** Every login may open its own profile; the panel needs more than that. */
export function hasPanelAccess(rules) {
  return Object.keys(rules || {}).some(
    (pattern) => !["me", "logout"].includes(pattern) && rules[pattern] !== ""
  );
}

/** Menu entries the user can open. Entries name the API path their page needs in `api`. */
export function visibleMenu(nav, me) {
  if (!me) return [];

  const shown = (item) =>
    (!item.api || canAccess(me.access, item.api, item.write)) &&
    (!item.courseApp || me.course_app);

  return nav
    .map((item) => (item.children ? { ...item, children: item.children.filter(shown) } : item))
    .filter((item) => (item.children ? item.children.length > 0 : shown(item)));
}
