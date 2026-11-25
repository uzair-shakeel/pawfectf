# On-device image suggestions

TensorFlow.js 4.22.0 is distributed under the Apache License 2.0. Its original license header is retained in `dist/assets/vision/tf.min.js`.

- Runtime: https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js
- MobileNet V1 1.0 224 Keras model, distributed by TensorFlow.js: https://storage.googleapis.com/tfjs-models/tfjs/mobilenet_v1_1.0_224/model.json
- Original weight shards use the same model directory. They are concatenated in their original manifest order into five local files; tensor names, types and values are unchanged.
- ImageNet class mapping: https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.0/dist/imagenet_classes.js (Google LLC, Apache License 2.0).
- Polish labels and confidence handling are specific to RafRaf. Suggestions cover dogs, domestic cats and a limited set of small pets and birds. The model does not establish breed, age, sex, health or behavior as facts.

Photos are processed in the browser. The model and runtime are served from the Site, and no image is uploaded to an inference API.

Speech recognition uses the browser's SpeechRecognition service and may use the browser vendor's online service. The microphone starts only after the visitor clicks the dictation control.
