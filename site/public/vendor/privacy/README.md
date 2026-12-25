# On-device privacy detection assets

These files are self-hosted static library/model assets for local face and text detection. Inference takes place in browser memory. No raw photo, OCR text, face coordinates, or biometric identifier needs to be sent to Google, Naptha, a Russian provider, or any other inference API.

## Versions / upstream provenance

- TensorFlow.js 4.22.0: https://github.com/tensorflow/tfjs ; Apache 2.0.
- TensorFlow Models Face Detection 1.0.3: https://github.com/tensorflow/tfjs-models/tree/master/face-detection ; Apache 2.0.
- MediaPipe full-range sparse face detector v1, official TFHub distribution: https://tfhub.dev/mediapipe/tfjs-model/face_detection/full/1/model.json?tfjs-format=file . Model page: https://www.kaggle.com/models/mediapipe/face-detection/tfJs/full/1 . MediaPipe Apache 2.0 licence is included.
- Tesseract.js 6.0.1: https://github.com/naptha/tesseract.js/tree/v6.0.1 ; Apache 2.0.
- Tesseract.js-core 6.0.0: https://github.com/naptha/tesseract.js-core/tree/v6.0.0 ; Apache 2.0.
- English and Georgian OCR trained data: @tesseract.js-data/eng@1.0.0 and @tesseract.js-data/kat@1.0.0, 4.0.0_best_int. Upstream https://github.com/naptha/tessdata ; Apache 2.0.

Google/TensorFlow/MediaPipe and the open-source Naptha/Tesseract ecosystem are the selected upstreams, not Russian inference services. This is not a certificate about every historical contributor or training-data source. At runtime all asset URLs below must remain same-origin.

Full licence texts and bundled third-party notices are beside the assets. asset-manifest.json records exact files, original download URLs, sizes and SHA-256 hashes.

## Face detector initialization

Load scripts sequentially from:

1. /vendor/privacy/tf.min.js (global tf)
2. /vendor/privacy/face-detection.min.js (global faceDetection)

The latter's TFJS runtime does NOT require downloading or running the separate MediaPipe JS/WASM solution.

Example:

    const base = location.origin + "/vendor/privacy";
    try { await tf.setBackend("webgl"); } catch { await tf.setBackend("cpu"); }
    await tf.ready();
    const faceDetector = await faceDetection.createDetector(
      faceDetection.SupportedModels.MediaPipeFaceDetector,
      {runtime:"tfjs", modelType:"full", maxFaces:100,
       detectorModelUrl:base + "/face-model/model.json"}
    );
    const faces = await faceDetector.estimateFaces(canvas, {flipHorizontal:false});
    // Each face.box: xMin, yMin, xMax, yMax, width, height in ORIGINAL canvas pixels.
    // Enlarge boxes generously; use opaque pixel replacement for strongest privacy.
    faceDetector.dispose();

Official model docs: https://github.com/tensorflow/tfjs-models/blob/master/face-detection/src/tfjs/README.md

A local CPU smoke test loaded the graph and weights, ran estimateFaces on a synthetic blank 192x192 tensor, returned zero faces, and released all tensors. The graph's declared float16/int32 weight byte lengths exactly match the downloaded shard.

## Text / number-plate protection

Load /vendor/privacy/tesseract.min.js (global Tesseract). All OCR engine variants are included because the worker chooses according to browser SIMD support and OEM options. These .wasm.js bundles embed their own WASM; separate .wasm files are not required by this distribution.

    const base = location.origin + "/vendor/privacy";
    const worker = await Tesseract.createWorker(["eng","kat"], 1, {
      workerPath:base + "/worker.min.js",
      corePath:base + "/ocr-core",
      langPath:base + "/lang",
      workerBlobURL:false,
      gzip:true,
      cacheMethod:"write"
    });
    await worker.setParameters({
      tessedit_pageseg_mode:Tesseract.PSM.SPARSE_TEXT
    });
    const {data} = await worker.recognize(canvas, {}, {blocks:true, tsv:true});
    // Traverse data.blocks[].paragraphs[].lines[].words[].bbox,
    // or parse data.tsv word (level 5) / line (level 4) boxes:
    // level page_num block_num par_num line_num word_num left top width height conf text.
    // Hide ALL detected text conservatively; this is not a plate-specific classifier.
    // Do not log or persist the recognized text. Keep only redaction boxes locally.
    await worker.terminate();

Official API: https://github.com/naptha/tesseract.js/blob/master/docs/api.md
Self-hosting: https://github.com/naptha/tesseract.js/blob/master/docs/local-installation.md

The traineddata gzip files were decompressed to check integrity: eng=5,199,098 bytes, kat=2,524,777 bytes. Browser OCR still needs an end-to-end smoke test through the application's actual worker and CSP setup.

## Mobile size / behavior

Four OCR core builds are hosted, but normally only ONE is downloaded by the worker. With OEM 1 and default legacyCore=false this will be the SIMD-LSTM or non-SIMD-LSTM build, about 3.95 MB. The main face library/runtime/models total about 2.71 MB; OCR main+worker+one core+eng+kat total about 8.17 MB, approximately 10.88 MB combined first-use asset bytes before HTTP compression and caching. Lazy-load only when privacy checking is needed; reuse initialized models within a capture batch and cache traineddata.

## Important limits

- Face detection is NOT facial recognition. Do not add identity matching, face embeddings, or tracking.
- The full model is documented for faces within roughly 5 m, with a 192px network input. Whole-photo processing misses tiny/distant faces. Overlapping tiles can help but do not make detection complete.
- OCR is not a dedicated plate detector. Small, angled, dirty, low-contrast, blurred, or stylized plates may be missed; textless plate frames and some scripts may not be detected.
- OCR boxes can remove useful street signs too. This is the conservative privacy trade-off.
- Absence of detections is never proof that a photo is safe. Do not label the output 'guaranteed anonymous' or claim perfect detection.
- Inflate face/plate/text boxes. Opaque fill is safer than weak pixelation or reversible blur.
- If model loading, OCR, inference, or image conversion fails, fail closed: keep the raw image only in transient memory and do not save/upload it. Offer retry or complete opaque redaction.
- Apply automatic redaction before constructing any draft blob, IndexedDB entry, preview upload, report submission, or backup. Do not retain an unredacted original or add an undo path that recovers it.
- Strip metadata through a new canvas-rendered output. Do not carry original JPEG/EXIF bytes.
- Require human visual review as an additional check, not as the only privacy protection.
- Consider a Content-Security-Policy with worker-src 'self' blob: and connect-src limited to self plus required map tile origins; test TFJS WebGL and Tesseract WASM under the exact deployed CSP.
