export async function prepareImage(
  file: File,
  width: number,
  height: number,
  quality = 0.9,
) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Selecciona una imagen JPG, PNG o WebP.");
  }

  if (file.size > 12 * 1024 * 1024) {
    throw new Error(
      "La imagen original no puede superar 12 MB.",
    );
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const image = new window.Image();
    image.src = objectUrl;
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () =>
        reject(new Error("No fue posible leer la imagen."));
    });

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("No fue posible preparar la imagen.");
    }

    const sourceRatio =
      image.naturalWidth / image.naturalHeight;
    const targetRatio = width / height;

    let sx = 0;
    let sy = 0;
    let sw = image.naturalWidth;
    let sh = image.naturalHeight;

    if (sourceRatio > targetRatio) {
      sw = image.naturalHeight * targetRatio;
      sx = (image.naturalWidth - sw) / 2;
    } else if (sourceRatio < targetRatio) {
      sh = image.naturalWidth / targetRatio;
      sy = (image.naturalHeight - sh) / 2;
    }

    context.drawImage(
      image,
      sx,
      sy,
      sw,
      sh,
      0,
      0,
      width,
      height,
    );

    return canvas.toDataURL("image/webp", quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
