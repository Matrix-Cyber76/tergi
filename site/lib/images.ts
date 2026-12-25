import jpegCodec from "jpeg-js";

export class InvalidImage extends Error {}
export const IMAGE_LIMITS = { bytes: 2 * 1024 * 1024, side: 1600, pixels: 1920000, decoderMB: 48 };

// Camera canvas output is baseline JPEG. Reject other formats, progressive scans,
// oversized metadata, and invalid marker lengths before allocating decoded pixels.
export function imageDimensions(bytes: Uint8Array) {
  if (bytes.length < 100 || bytes.length > IMAGE_LIMITS.bytes || bytes[0] !== 255 || bytes[1] !== 216 || bytes.at(-2) !== 255 || bytes.at(-1) !== 217) throw new InvalidImage();
  let offset = 2, dimensions: { width: number; height: number } | undefined;
  for (let segments = 0; segments < 128 && offset < bytes.length; segments++) {
    if (bytes[offset++] !== 255) throw new InvalidImage();
    while (bytes[offset] === 255) offset++;
    const marker = bytes[offset++];
    if (marker === 218) { if (!dimensions) throw new InvalidImage(); return dimensions; }
    if (marker === 217 || marker === 216 || marker < 192) throw new InvalidImage();
    const length = bytes[offset] * 256 + bytes[offset + 1];
    if (!Number.isFinite(length) || length < 2 || offset + length > bytes.length) throw new InvalidImage();
    if ([193, 194, 195, 197, 198, 199, 201, 202, 203, 205, 206, 207].includes(marker)) throw new InvalidImage();
    if (marker === 192) {
      if (dimensions || length < 11 || bytes[offset + 2] !== 8) throw new InvalidImage();
      const height = bytes[offset + 3] * 256 + bytes[offset + 4], width = bytes[offset + 5] * 256 + bytes[offset + 6];
      if (width < 100 || height < 100 || width > IMAGE_LIMITS.side || height > IMAGE_LIMITS.side || width * height > IMAGE_LIMITS.pixels) throw new InvalidImage();
      dimensions = { width, height };
    }
    offset += length;
  }
  throw new InvalidImage();
}

export function sanitizeImage(bytes: Uint8Array) {
  const expected = imageDimensions(bytes);
  try {
    const image = jpegCodec.decode(bytes, { useTArray: true, formatAsRGBA: true, tolerantDecoding: false, maxResolutionInMP: 1.92, maxMemoryUsageInMB: IMAGE_LIMITS.decoderMB });
    if (image.width !== expected.width || image.height !== expected.height) throw new InvalidImage();
    // Copy pixels only. Never pass decoder comments/EXIF to the encoder.
    const clean = new Uint8Array(jpegCodec.encode({ width: image.width, height: image.height, data: image.data }, 80).data);
    const scale = Math.min(1, 400 / Math.max(image.width, image.height));
    const width = Math.round(image.width * scale), height = Math.round(image.height * scale), pixels = new Uint8Array(width * height * 4);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const source = (Math.min(image.height - 1, Math.floor(y / scale)) * image.width + Math.min(image.width - 1, Math.floor(x / scale))) * 4;
      pixels.set(image.data.subarray(source, source + 4), (y * width + x) * 4);
    }
    const thumb = new Uint8Array(jpegCodec.encode({ width, height, data: pixels }, 65).data);
    image.data.fill(0); pixels.fill(0);
    return { bytes: clean, thumb };
  } catch { throw new InvalidImage(); }
}
