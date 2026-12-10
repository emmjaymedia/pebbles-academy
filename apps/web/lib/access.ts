/**
 * Access rules while Pebbles is in testing mode.
 *
 * Until payments go live, bite-size courses are open to everyone: no account and no
 * Academy Plus needed. Set ACCESS_MODE=paid to bring back sign-in and the Plus paywall.
 */
export function openAccess() {
  return process.env.ACCESS_MODE !== "paid";
}

/** True when anyone, signed in or not, may take lessons in a course with this format. */
export function isOpenFormat(format: string) {
  return openAccess() && format === "bite_size";
}
