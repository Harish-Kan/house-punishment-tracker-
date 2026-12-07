/**
 * Shrink a picked image to at most `max` px on its longest side and return a JPEG data URL.
 * Keeps photos small enough for localStorage now, and cheap to upload later.
 */
export async function resizeImage(file: File, max = 360): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Pick an image file.');
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.82);
}
