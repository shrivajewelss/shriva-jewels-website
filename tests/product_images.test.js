import test from "node:test";
import assert from "node:assert/strict";
import { readPhotos, writePhotos } from "../admin/src/utils/productImages.js";

const photos = ["cover", "side view", "back", "detail"].map(name =>
  "https://res.cloudinary.com/shop/image/upload/" + name + ".jpg?size=800&crop=fill"
);

test("existing single photos and empty products stay unchanged", () => {
  assert.deepEqual(readPhotos(null), []);
  assert.equal(writePhotos([]), null);
  assert.equal(writePhotos([photos[0]]), photos[0]);
  assert.deepEqual(readPhotos(photos[0]), [photos[0]]);
});

test("four photos round-trip in order and the cover remains the requested URL", () => {
  const value = writePhotos(photos);
  assert.deepEqual(readPhotos(value), photos);
  assert.equal(value.split("#")[0], photos[0]);
  const reordered = [photos[2], photos[0], photos[3]];
  assert.deepEqual(readPhotos(writePhotos(reordered)), reordered);
});

test("duplicate photos, overflow, and malformed fragments", () => {
  assert.deepEqual(readPhotos(writePhotos([...photos, photos[0]])), photos);
  assert.throws(() => writePhotos([...photos, "/extra.png"]), /four/);
  assert.deepEqual(readPhotos(photos[0] + "#shriva-gallery=%"), [photos[0]]);
});
