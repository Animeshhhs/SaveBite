const MAX_SIDE = 1200;
const TARGET_BYTES = 350_000;

/**
 * Turns whatever the seller picked into a small JPEG: phone photos are often
 * 5 MB or more, and redrawing also drops hidden data such as GPS location.
 */
export async function preparePhoto(file: File): Promise<Blob> {
  let image: ImageBitmap;
  try {
    image = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("That photo couldn't be opened. Try a JPG or PNG.");
  }

  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const ctx = canvas.getContext("2d")!;
  // JPEG has no transparency, so see-through PNGs get a white background
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();

  let photo: Blob | null = null;
  for (const quality of [0.82, 0.7, 0.55]) {
    photo = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (photo && photo.size <= TARGET_BYTES) break;
  }
  if (!photo) throw new Error("That photo couldn't be prepared. Try another one.");
  return photo;
}
