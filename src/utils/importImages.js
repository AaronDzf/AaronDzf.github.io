/**
 * Maps a webpack require.context() result into a filename -> resolved asset URL object.
 */
export function importImages(context) {
  const images = {};
  context.keys().forEach((item) => {
    images[item.replace('./', '')] = context(item);
  });
  return images;
}
