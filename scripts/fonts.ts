/**
 * Cuts B612 and B612 Mono from the pinned `@fontsource` packages down to the
 * characters in `src/lib/fonts.ts`, drops their TrueType hinting, and writes
 * WOFF2 files and the OFL licences to `src/assets/fonts/`. Run `pnpm fonts`
 * after changing the ranges or bumping `@fontsource`, and commit the result.
 */
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Blob, Face } from 'harfbuzzjs';
import { compress, decompress } from 'wawoff2';
import { codePoints, fontRanges } from '../src/lib/fonts.ts';

const root = process.cwd();
const out = join(root, 'src/assets/fonts');

const faces = [
  { pkg: '@fontsource/b612', file: 'b612-latin-400-normal.woff2', name: 'b612-400.woff2' },
  { pkg: '@fontsource/b612', file: 'b612-latin-700-normal.woff2', name: 'b612-700.woff2' },
  {
    pkg: '@fontsource/b612-mono',
    file: 'b612-mono-latin-400-normal.woff2',
    name: 'b612-mono-400.woff2',
  },
];
const licences = [
  { pkg: '@fontsource/b612', name: 'OFL-B612.txt' },
  { pkg: '@fontsource/b612-mono', name: 'OFL-B612-Mono.txt' },
];

/** `HB_SUBSET_FLAGS_NO_HINTING`: drops fpgm, prep, cvt and glyph instructions. */
const noHinting = 0x1;
/** `HB_SUBSET_SETS_NAME_ID`: the name records kept, 0–6 by default. */
const nameIdSet = 4;
/** The OFL licence description and URL, which the licence asks modified fonts to keep. */
const licenceNameIds = [13, 14];

interface SubsetExports {
  memory: WebAssembly.Memory;
  malloc(size: number): number;
  free(pointer: number): void;
  hb_blob_create(data: number, length: number, mode: number, user: number, destroy: number): number;
  hb_blob_destroy(blob: number): void;
  hb_blob_get_data(blob: number, length: number): number;
  hb_blob_get_length(blob: number): number;
  hb_face_create(blob: number, index: number): number;
  hb_face_destroy(face: number): void;
  hb_face_reference_blob(face: number): number;
  hb_set_add(set: number, codePoint: number): void;
  hb_subset_input_set(input: number, setType: number): number;
  hb_subset_input_create_or_fail(): number;
  hb_subset_input_destroy(input: number): void;
  hb_subset_input_unicode_set(input: number): number;
  hb_subset_input_set_flags(input: number, flags: number): void;
  hb_subset_or_fail(face: number, input: number): number;
}

const packageDir = (pkg: string) => join(root, 'node_modules', pkg);
const wasm = await readFile(join(packageDir('harfbuzzjs'), 'dist/harfbuzz-subset.wasm'));
const { instance } = await WebAssembly.instantiate(wasm);
const hb = instance.exports as unknown as SubsetExports;

/** Runs `hb_subset` on a TrueType font, keeping `keep` and no hinting. */
function subset(font: Uint8Array, keep: readonly number[]): Uint8Array {
  const pointer = hb.malloc(font.byteLength);
  new Uint8Array(hb.memory.buffer).set(font, pointer);
  const blob = hb.hb_blob_create(pointer, font.byteLength, 2, 0, 0);
  const face = hb.hb_face_create(blob, 0);
  hb.hb_blob_destroy(blob);
  const input = hb.hb_subset_input_create_or_fail();
  let result = 0;
  try {
    if (input === 0) throw new Error('hb_subset_input_create_or_fail returned no input');
    const unicodes = hb.hb_subset_input_unicode_set(input);
    for (const codePoint of keep) hb.hb_set_add(unicodes, codePoint);
    const nameIds = hb.hb_subset_input_set(input, nameIdSet);
    for (const nameId of licenceNameIds) hb.hb_set_add(nameIds, nameId);
    hb.hb_subset_input_set_flags(input, noHinting);
    result = hb.hb_subset_or_fail(face, input);
    if (result === 0) throw new Error('hb_subset_or_fail returned no face');
    // The result shares unchanged tables with the source, so free it only after serializing.
    const resultBlob = hb.hb_face_reference_blob(result);
    try {
      const data = hb.hb_blob_get_data(resultBlob, 0);
      const length = hb.hb_blob_get_length(resultBlob);
      return new Uint8Array(hb.memory.buffer, data, length).slice();
    } finally {
      hb.hb_blob_destroy(resultBlob);
    }
  } finally {
    if (result !== 0) hb.hb_face_destroy(result);
    if (input !== 0) hb.hb_subset_input_destroy(input);
    hb.hb_face_destroy(face);
    hb.free(pointer);
  }
}

/** The code points a font maps to a glyph. */
function mappedCodePoints(font: Uint8Array): Set<number> {
  return new Set(new Face(new Blob(font.slice().buffer)).collectUnicodes());
}

const keep = codePoints(fontRanges);
await mkdir(out, { recursive: true });
for (const { pkg, file, name } of faces) {
  const source = await readFile(join(packageDir(pkg), 'files', file));
  const cut = subset(await decompress(source), keep);
  const mapped = mappedCodePoints(cut);
  const missing = keep.filter((codePoint) => !mapped.has(codePoint));
  if (missing.length > 0) {
    const list = missing.map((codePoint) => `U+${codePoint.toString(16).toUpperCase()}`);
    throw new Error(`${pkg}/${file} has no glyph for ${list.join(', ')}`);
  }
  const woff2 = await compress(cut);
  await writeFile(join(out, name), woff2);
  console.log(`${name}: ${source.byteLength} → ${woff2.byteLength} bytes`);
}
for (const { pkg, name } of licences) {
  await copyFile(join(packageDir(pkg), 'LICENSE'), join(out, name));
}
