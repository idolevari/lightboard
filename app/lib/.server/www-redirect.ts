import {SITE_URL} from '~/lib/seo-urls';

/**
 * www.lightboard.co.il → lightboard.co.il, keeping path and query.
 *
 * Oxygen serves both hosts, so without this the cart cookie and consent
 * choice of someone arriving on www don't follow them to the main address.
 * 308 keeps the method for anything other than a page load.
 */
export function wwwRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  if (url.hostname !== `www.${new URL(SITE_URL).hostname}`) return null;
  const pageLoad = request.method === 'GET' || request.method === 'HEAD';
  return new Response(null, {
    status: pageLoad ? 301 : 308,
    headers: {
      Location: `${SITE_URL}${url.pathname}${url.search}`,
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
