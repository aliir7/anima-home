/**
 * Match a route and its descendants without matching unrelated prefixes.
 * The home route is active only on the home page.
 */
export function isRouteActive(pathname: string, href: string): boolean {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}
