/** Web preview: open the photo in a new tab, where the browser can save it. */
export async function savePhoto(url: string): Promise<boolean> {
  window.open(url, '_blank', 'noopener')
  return true
}
