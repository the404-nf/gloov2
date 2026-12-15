/** Where each breadcrumb goes: every crumb but the last links to the page whose own crumbs are exactly the trail
 *  up to it (the shortest route wins). A crumb with no page of its own, like a group label, gets no link. */
export function crumbLinks(crumbs: string[], pages: [route: string, crumbs: string[]][]): (string | undefined)[] {
  return crumbs.map((_, i) => {
    if (i === crumbs.length - 1) return undefined;
    const trail = crumbs.slice(0, i + 1).join("\u0000");
    return pages.filter(([, c]) => c.join("\u0000") === trail).map(([r]) => r).sort((a, b) => a.length - b.length)[0];
  });
}
