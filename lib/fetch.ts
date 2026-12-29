/** How long an answer is used before Next asks again, in seconds. */
export const hour = 3600;
export const day = 24 * hour;

/**
 * One GET, whose answer Next keeps and shares between pages. Anything but a
 * 200 throws. GITHUB_TOKEN is optional: it lifts the API's hourly limit, which
 * the machines of GitHub Actions share.
 */
export async function get(url: string, revalidate: number): Promise<Response> {
  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(url, {
    next: { revalidate },
    signal: AbortSignal.timeout(20_000),
    headers: token && url.startsWith("https://api.github.com/") ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) throw new Error(`${url} answered ${response.status}.`);
  return response;
}
