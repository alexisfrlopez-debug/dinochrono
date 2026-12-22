/* DINOCHRONO v1.14.0 — manifeste des voix dictées (TTS).
   GÉNÉRÉ PAR scripts/tts_generer.py — NE PAS ÉDITER À LA MAIN.
   Voix : Piper fr_FR-siwis-medium + fr_FR-tom-medium, réglages
   cuits par personnage (cf. TTS_VOIX). Lecture : js/tts.js. */
'use strict';

const TTS_META = {
  "v": "1.14.0",
  "clips": 453,
  "personnages": 106,
  "modeles": [
    "piper fr_FR-siwis-medium",
    "piper fr_FR-tom-medium"
  ]
};

const TTS_VOIX = {
  "siwis": {
    "modele": "siwis",
    "ls": 1.02,
    "ns": 0.55,
    "nw": 0.65,
    "doc": "obstacles (moitié féminine) — moqueuse, claire, posée"
  },
  "tom": {
    "modele": "tom",
    "ls": 1.02,
    "ns": 0.48,
    "nw": 0.55,
    "doc": "obstacles (moitié masculine) — complice, un brin grave"
  },
  "gardien": {
    "modele": "tom",
    "ls": 1.14,
    "ns": 0.33,
    "nw": 0.5,
    "doc": "le gardien — Tom posé, lent, autoritaire"
  }
};

const TTS_CLIPS = {
 "d000_nom": {
  "f": "assets/tts/d000_nom.ogg",
  "d": 1.405
 },
 "d000_nomg": {
  "f": "assets/tts/d000_nomg.ogg",
  "d": 1.445
 },
 "d000_blg": {
  "f": "assets/tts/d000_blg.ogg",
  "d": 2.403
 },
 "d001_nom": {
  "f": "assets/tts/d001_nom.ogg",
  "d": 1.614
 },
 "d001_nomg": {
  "f": "assets/tts/d001_nomg.ogg",
  "d": 1.863
 },
 "d001_blg": {
  "f": "assets/tts/d001_blg.ogg",
  "d": 2.856
 },
 "d002_nom": {
  "f": "assets/tts/d002_nom.ogg",
  "d": 1.26
 },
 "d002_nomg": {
  "f": "assets/tts/d002_nomg.ogg",
  "d": 1.521
 },
 "d002_blg": {
  "f": "assets/tts/d002_blg.ogg",
  "d": 1.637
 },
 "d003_nom": {
  "f": "assets/tts/d003_nom.ogg",
  "d": 1.573
 },
 "d003_nomg": {
  "f": "assets/tts/d003_nomg.ogg",
  "d": 1.701
 },
 "d003_blg": {
  "f": "assets/tts/d003_blg.ogg",
  "d": 2.096
 },
 "d004_nom": {
  "f": "assets/tts/d004_nom.ogg",
  "d": 1.567
 },
 "d004_nomg": {
  "f": "assets/tts/d004_nomg.ogg",
  "d": 2.148
 },
 "d004_blg": {
  "f": "assets/tts/d004_blg.ogg",
  "d": 1.44
 },
 "d005_nom": {
  "f": "assets/tts/d005_nom.ogg",
  "d": 2.206
 },
 "d005_nomg": {
  "f": "assets/tts/d005_nomg.ogg",
  "d": 2.264
 },
 "d005_blg": {
  "f": "assets/tts/d005_blg.ogg",
  "d": 2.769
 },
 "d006_nom": {
  "f": "assets/tts/d006_nom.ogg",
  "d": 2.485
 },
 "d006_nomg": {
  "f": "assets/tts/d006_nomg.ogg",
  "d": 2.328
 },
 "d006_blg": {
  "f": "assets/tts/d006_blg.ogg",
  "d": 2.38
 },
 "d007_nom": {
  "f": "assets/tts/d007_nom.ogg",
  "d": 1.486
 },
 "d007_nomg": {
  "f": "assets/tts/d007_nomg.ogg",
  "d": 1.776
 },
 "d007_blg": {
  "f": "assets/tts/d007_blg.ogg",
  "d": 2.705
 },
 "d008_nom": {
  "f": "assets/tts/d008_nom.ogg",
  "d": 1.573
 },
 "d008_nomg": {
  "f": "assets/tts/d008_nomg.ogg",
  "d": 1.701
 },
 "d008_blg": {
  "f": "assets/tts/d008_blg.ogg",
  "d": 3.338
 },
 "d009_nom": {
  "f": "assets/tts/d009_nom.ogg",
  "d": 1.794
 },
 "d009_nomg": {
  "f": "assets/tts/d009_nomg.ogg",
  "d": 1.765
 },
 "d009_blg": {
  "f": "assets/tts/d009_blg.ogg",
  "d": 2.096
 },
 "d010_nom": {
  "f": "assets/tts/d010_nom.ogg",
  "d": 1.196
 },
 "d010_nomg": {
  "f": "assets/tts/d010_nomg.ogg",
  "d": 2.136
 },
 "d010_blg": {
  "f": "assets/tts/d010_blg.ogg",
  "d": 2.067
 },
 "d011_nom": {
  "f": "assets/tts/d011_nom.ogg",
  "d": 1.277
 },
 "d011_nomg": {
  "f": "assets/tts/d011_nomg.ogg",
  "d": 1.393
 },
 "d011_blg": {
  "f": "assets/tts/d011_blg.ogg",
  "d": 2.165
 },
 "d012_nom": {
  "f": "assets/tts/d012_nom.ogg",
  "d": 1.37
 },
 "d012_nomg": {
  "f": "assets/tts/d012_nomg.ogg",
  "d": 1.521
 },
 "d012_blg": {
  "f": "assets/tts/d012_blg.ogg",
  "d": 1.753
 },
 "d013_nom": {
  "f": "assets/tts/d013_nom.ogg",
  "d": 1.219
 },
 "d013_nomg": {
  "f": "assets/tts/d013_nomg.ogg",
  "d": 1.637
 },
 "d013_blg": {
  "f": "assets/tts/d013_blg.ogg",
  "d": 1.649
 },
 "d014_nom": {
  "f": "assets/tts/d014_nom.ogg",
  "d": 1.701
 },
 "d014_nomg": {
  "f": "assets/tts/d014_nomg.ogg",
  "d": 2.043
 },
 "d014_blg": {
  "f": "assets/tts/d014_blg.ogg",
  "d": 2.038
 },
 "d015_nom": {
  "f": "assets/tts/d015_nom.ogg",
  "d": 2.026
 },
 "d015_nomg": {
  "f": "assets/tts/d015_nomg.ogg",
  "d": 2.235
 },
 "d015_blg": {
  "f": "assets/tts/d015_blg.ogg",
  "d": 3.582
 },
 "d016_nom": {
  "f": "assets/tts/d016_nom.ogg",
  "d": 1.718
 },
 "d016_nomg": {
  "f": "assets/tts/d016_nomg.ogg",
  "d": 2.392
 },
 "d016_blg": {
  "f": "assets/tts/d016_blg.ogg",
  "d": 1.73
 },
 "d017_nom": {
  "f": "assets/tts/d017_nom.ogg",
  "d": 1.312
 },
 "d017_nomg": {
  "f": "assets/tts/d017_nomg.ogg",
  "d": 1.585
 },
 "d017_blg": {
  "f": "assets/tts/d017_blg.ogg",
  "d": 1.695
 },
 "d018_nom": {
  "f": "assets/tts/d018_nom.ogg",
  "d": 0.964
 },
 "d018_nomg": {
  "f": "assets/tts/d018_nomg.ogg",
  "d": 1.585
 },
 "d018_blg": {
  "f": "assets/tts/d018_blg.ogg",
  "d": 2.682
 },
 "d019_nom": {
  "f": "assets/tts/d019_nom.ogg",
  "d": 1.364
 },
 "d019_nomg": {
  "f": "assets/tts/d019_nomg.ogg",
  "d": 1.585
 },
 "d019_blg": {
  "f": "assets/tts/d019_blg.ogg",
  "d": 3.135
 },
 "d020_nom": {
  "f": "assets/tts/d020_nom.ogg",
  "d": 1.149
 },
 "d020_nomg": {
  "f": "assets/tts/d020_nomg.ogg",
  "d": 2.009
 },
 "d020_blg": {
  "f": "assets/tts/d020_blg.ogg",
  "d": 2.67
 },
 "d021_nom": {
  "f": "assets/tts/d021_nom.ogg",
  "d": 1.219
 },
 "d021_nomg": {
  "f": "assets/tts/d021_nomg.ogg",
  "d": 1.26
 },
 "d021_blg": {
  "f": "assets/tts/d021_blg.ogg",
  "d": 2.27
 },
 "d022_nom": {
  "f": "assets/tts/d022_nom.ogg",
  "d": 1.324
 },
 "d022_nomg": {
  "f": "assets/tts/d022_nomg.ogg",
  "d": 1.8
 },
 "d022_blg": {
  "f": "assets/tts/d022_blg.ogg",
  "d": 2.159
 },
 "d023_nom": {
  "f": "assets/tts/d023_nom.ogg",
  "d": 1.248
 },
 "d023_nomg": {
  "f": "assets/tts/d023_nomg.ogg",
  "d": 1.393
 },
 "d023_blg": {
  "f": "assets/tts/d023_blg.ogg",
  "d": 2.363
 },
 "d024_nom": {
  "f": "assets/tts/d024_nom.ogg",
  "d": 2.032
 },
 "d024_nomg": {
  "f": "assets/tts/d024_nomg.ogg",
  "d": 2.316
 },
 "d024_blg": {
  "f": "assets/tts/d024_blg.ogg",
  "d": 1.939
 },
 "d025_nom": {
  "f": "assets/tts/d025_nom.ogg",
  "d": 1.533
 },
 "d025_nomg": {
  "f": "assets/tts/d025_nomg.ogg",
  "d": 2.252
 },
 "d025_blg": {
  "f": "assets/tts/d025_blg.ogg",
  "d": 2.902
 },
 "d026_nom": {
  "f": "assets/tts/d026_nom.ogg",
  "d": 1.73
 },
 "d026_nomg": {
  "f": "assets/tts/d026_nomg.ogg",
  "d": 2.572
 },
 "d026_blg": {
  "f": "assets/tts/d026_blg.ogg",
  "d": 2.078
 },
 "d027_nom": {
  "f": "assets/tts/d027_nom.ogg",
  "d": 1.991
 },
 "d027_nomg": {
  "f": "assets/tts/d027_nomg.ogg",
  "d": 2.055
 },
 "d027_blg": {
  "f": "assets/tts/d027_blg.ogg",
  "d": 1.881
 },
 "d028_nom": {
  "f": "assets/tts/d028_nom.ogg",
  "d": 1.637
 },
 "d028_nomg": {
  "f": "assets/tts/d028_nomg.ogg",
  "d": 1.73
 },
 "d028_blg": {
  "f": "assets/tts/d028_blg.ogg",
  "d": 3.437
 },
 "d029_nom": {
  "f": "assets/tts/d029_nom.ogg",
  "d": 1.486
 },
 "d029_nomg": {
  "f": "assets/tts/d029_nomg.ogg",
  "d": 2.171
 },
 "d029_blg": {
  "f": "assets/tts/d029_blg.ogg",
  "d": 2.728
 },
 "d030_nom": {
  "f": "assets/tts/d030_nom.ogg",
  "d": 1.382
 },
 "d030_nomg": {
  "f": "assets/tts/d030_nomg.ogg",
  "d": 2.159
 },
 "d030_blg": {
  "f": "assets/tts/d030_blg.ogg",
  "d": 2.125
 },
 "d031_nom": {
  "f": "assets/tts/d031_nom.ogg",
  "d": 1.451
 },
 "d031_nomg": {
  "f": "assets/tts/d031_nomg.ogg",
  "d": 1.591
 },
 "d031_blg": {
  "f": "assets/tts/d031_blg.ogg",
  "d": 1.921
 },
 "d032_nom": {
  "f": "assets/tts/d032_nom.ogg",
  "d": 1.149
 },
 "d032_nomg": {
  "f": "assets/tts/d032_nomg.ogg",
  "d": 1.289
 },
 "d032_blg": {
  "f": "assets/tts/d032_blg.ogg",
  "d": 2.328
 },
 "d033_nom": {
  "f": "assets/tts/d033_nom.ogg",
  "d": 1.126
 },
 "d033_nomg": {
  "f": "assets/tts/d033_nomg.ogg",
  "d": 1.312
 },
 "d033_blg": {
  "f": "assets/tts/d033_blg.ogg",
  "d": 2.229
 },
 "d034_nom": {
  "f": "assets/tts/d034_nom.ogg",
  "d": 1.567
 },
 "d034_nomg": {
  "f": "assets/tts/d034_nomg.ogg",
  "d": 1.829
 },
 "d034_blg": {
  "f": "assets/tts/d034_blg.ogg",
  "d": 2.13
 },
 "d035_nom": {
  "f": "assets/tts/d035_nom.ogg",
  "d": 1.498
 },
 "d035_nomg": {
  "f": "assets/tts/d035_nomg.ogg",
  "d": 1.956
 },
 "d035_blg": {
  "f": "assets/tts/d035_blg.ogg",
  "d": 3.111
 },
 "d036_nom": {
  "f": "assets/tts/d036_nom.ogg",
  "d": 1.544
 },
 "d036_nomg": {
  "f": "assets/tts/d036_nomg.ogg",
  "d": 2.194
 },
 "d036_blg": {
  "f": "assets/tts/d036_blg.ogg",
  "d": 2.299
 },
 "d037_nom": {
  "f": "assets/tts/d037_nom.ogg",
  "d": 1.265
 },
 "d037_nomg": {
  "f": "assets/tts/d037_nomg.ogg",
  "d": 1.666
 },
 "d037_blg": {
  "f": "assets/tts/d037_blg.ogg",
  "d": 1.474
 },
 "d038_nom": {
  "f": "assets/tts/d038_nom.ogg",
  "d": 1.219
 },
 "d038_nomg": {
  "f": "assets/tts/d038_nomg.ogg",
  "d": 1.498
 },
 "d038_blg": {
  "f": "assets/tts/d038_blg.ogg",
  "d": 1.962
 },
 "d039_nom": {
  "f": "assets/tts/d039_nom.ogg",
  "d": 1.416
 },
 "d039_nomg": {
  "f": "assets/tts/d039_nomg.ogg",
  "d": 1.701
 },
 "d039_blg": {
  "f": "assets/tts/d039_blg.ogg",
  "d": 3.111
 },
 "d040_nom": {
  "f": "assets/tts/d040_nom.ogg",
  "d": 1.8
 },
 "d040_nomg": {
  "f": "assets/tts/d040_nomg.ogg",
  "d": 2.125
 },
 "d040_blg": {
  "f": "assets/tts/d040_blg.ogg",
  "d": 2.426
 },
 "d041_nom": {
  "f": "assets/tts/d041_nom.ogg",
  "d": 1.207
 },
 "d041_nomg": {
  "f": "assets/tts/d041_nomg.ogg",
  "d": 1.335
 },
 "d041_blg": {
  "f": "assets/tts/d041_blg.ogg",
  "d": 1.66
 },
 "d042_nom": {
  "f": "assets/tts/d042_nom.ogg",
  "d": 1.457
 },
 "d042_nomg": {
  "f": "assets/tts/d042_nomg.ogg",
  "d": 1.585
 },
 "d042_blg": {
  "f": "assets/tts/d042_blg.ogg",
  "d": 3.216
 },
 "d043_nom": {
  "f": "assets/tts/d043_nom.ogg",
  "d": 1.678
 },
 "d043_nomg": {
  "f": "assets/tts/d043_nomg.ogg",
  "d": 1.834
 },
 "d043_blg": {
  "f": "assets/tts/d043_blg.ogg",
  "d": 4.569
 },
 "d044_nom": {
  "f": "assets/tts/d044_nom.ogg",
  "d": 0.998
 },
 "d044_nomg": {
  "f": "assets/tts/d044_nomg.ogg",
  "d": 1.254
 },
 "d044_blg": {
  "f": "assets/tts/d044_blg.ogg",
  "d": 2.926
 },
 "d045_nom": {
  "f": "assets/tts/d045_nom.ogg",
  "d": 1.892
 },
 "d045_nomg": {
  "f": "assets/tts/d045_nomg.ogg",
  "d": 2.432
 },
 "d045_blg": {
  "f": "assets/tts/d045_blg.ogg",
  "d": 1.962
 },
 "d046_nom": {
  "f": "assets/tts/d046_nom.ogg",
  "d": 1.364
 },
 "d046_nomg": {
  "f": "assets/tts/d046_nomg.ogg",
  "d": 1.614
 },
 "d046_blg": {
  "f": "assets/tts/d046_blg.ogg",
  "d": 2.287
 },
 "d047_nom": {
  "f": "assets/tts/d047_nom.ogg",
  "d": 1.776
 },
 "d047_nomg": {
  "f": "assets/tts/d047_nomg.ogg",
  "d": 1.811
 },
 "d047_blg": {
  "f": "assets/tts/d047_blg.ogg",
  "d": 1.625
 },
 "d048_nom": {
  "f": "assets/tts/d048_nom.ogg",
  "d": 1.254
 },
 "d048_nomg": {
  "f": "assets/tts/d048_nomg.ogg",
  "d": 1.387
 },
 "d048_blg": {
  "f": "assets/tts/d048_blg.ogg",
  "d": 2.943
 },
 "d049_nom": {
  "f": "assets/tts/d049_nom.ogg",
  "d": 1.184
 },
 "d049_nomg": {
  "f": "assets/tts/d049_nomg.ogg",
  "d": 1.405
 },
 "d049_blg": {
  "f": "assets/tts/d049_blg.ogg",
  "d": 3.855
 },
 "d050_nom": {
  "f": "assets/tts/d050_nom.ogg",
  "d": 1.533
 },
 "d050_nomg": {
  "f": "assets/tts/d050_nomg.ogg",
  "d": 1.962
 },
 "d050_blg": {
  "f": "assets/tts/d050_blg.ogg",
  "d": 2.723
 },
 "d051_nom": {
  "f": "assets/tts/d051_nom.ogg",
  "d": 1.057
 },
 "d051_nomg": {
  "f": "assets/tts/d051_nomg.ogg",
  "d": 1.829
 },
 "d051_blg": {
  "f": "assets/tts/d051_blg.ogg",
  "d": 0.848
 },
 "d052_nom": {
  "f": "assets/tts/d052_nom.ogg",
  "d": 1.312
 },
 "d052_nomg": {
  "f": "assets/tts/d052_nomg.ogg",
  "d": 1.887
 },
 "d052_blg": {
  "f": "assets/tts/d052_blg.ogg",
  "d": 2.334
 },
 "d053_nom": {
  "f": "assets/tts/d053_nom.ogg",
  "d": 1.37
 },
 "d053_nomg": {
  "f": "assets/tts/d053_nomg.ogg",
  "d": 1.567
 },
 "d053_blg": {
  "f": "assets/tts/d053_blg.ogg",
  "d": 2.752
 },
 "d054_nom": {
  "f": "assets/tts/d054_nom.ogg",
  "d": 1.904
 },
 "d054_nomg": {
  "f": "assets/tts/d054_nomg.ogg",
  "d": 2.038
 },
 "d054_blg": {
  "f": "assets/tts/d054_blg.ogg",
  "d": 2.235
 },
 "d055_nom": {
  "f": "assets/tts/d055_nom.ogg",
  "d": 1.37
 },
 "d055_nomg": {
  "f": "assets/tts/d055_nomg.ogg",
  "d": 2.055
 },
 "d055_blg": {
  "f": "assets/tts/d055_blg.ogg",
  "d": 3.413
 },
 "d056_nom": {
  "f": "assets/tts/d056_nom.ogg",
  "d": 1.747
 },
 "d056_nomg": {
  "f": "assets/tts/d056_nomg.ogg",
  "d": 1.858
 },
 "d056_blg": {
  "f": "assets/tts/d056_blg.ogg",
  "d": 2.879
 },
 "d057_nom": {
  "f": "assets/tts/d057_nom.ogg",
  "d": 1.324
 },
 "d057_nomg": {
  "f": "assets/tts/d057_nomg.ogg",
  "d": 1.422
 },
 "d057_blg": {
  "f": "assets/tts/d057_blg.ogg",
  "d": 2.101
 },
 "d058_nom": {
  "f": "assets/tts/d058_nom.ogg",
  "d": 1.405
 },
 "d058_nomg": {
  "f": "assets/tts/d058_nomg.ogg",
  "d": 1.974
 },
 "d058_blg": {
  "f": "assets/tts/d058_blg.ogg",
  "d": 2.705
 },
 "d059_nom": {
  "f": "assets/tts/d059_nom.ogg",
  "d": 2.159
 },
 "d059_nomg": {
  "f": "assets/tts/d059_nomg.ogg",
  "d": 2.676
 },
 "d059_blg": {
  "f": "assets/tts/d059_blg.ogg",
  "d": 2.705
 },
 "d060_nom": {
  "f": "assets/tts/d060_nom.ogg",
  "d": 1.567
 },
 "d060_nomg": {
  "f": "assets/tts/d060_nomg.ogg",
  "d": 2.496
 },
 "d060_blg": {
  "f": "assets/tts/d060_blg.ogg",
  "d": 2.566
 },
 "d061_nom": {
  "f": "assets/tts/d061_nom.ogg",
  "d": 1.254
 },
 "d061_nomg": {
  "f": "assets/tts/d061_nomg.ogg",
  "d": 1.562
 },
 "d061_blg": {
  "f": "assets/tts/d061_blg.ogg",
  "d": 2.856
 },
 "d062_nom": {
  "f": "assets/tts/d062_nom.ogg",
  "d": 3.297
 },
 "d062_nomg": {
  "f": "assets/tts/d062_nomg.ogg",
  "d": 3.564
 },
 "d062_blg": {
  "f": "assets/tts/d062_blg.ogg",
  "d": 3.111
 },
 "d063_nom": {
  "f": "assets/tts/d063_nom.ogg",
  "d": 1.149
 },
 "d063_nomg": {
  "f": "assets/tts/d063_nomg.ogg",
  "d": 1.66
 },
 "d063_blg": {
  "f": "assets/tts/d063_blg.ogg",
  "d": 2.844
 },
 "d064_nom": {
  "f": "assets/tts/d064_nom.ogg",
  "d": 1.788
 },
 "d064_nomg": {
  "f": "assets/tts/d064_nomg.ogg",
  "d": 1.985
 },
 "d064_blg": {
  "f": "assets/tts/d064_blg.ogg",
  "d": 1.631
 },
 "d065_nom": {
  "f": "assets/tts/d065_nom.ogg",
  "d": 2.351
 },
 "d065_nomg": {
  "f": "assets/tts/d065_nomg.ogg",
  "d": 3.129
 },
 "d065_blg": {
  "f": "assets/tts/d065_blg.ogg",
  "d": 2.287
 },
 "d066_nom": {
  "f": "assets/tts/d066_nom.ogg",
  "d": 1.521
 },
 "d066_nomg": {
  "f": "assets/tts/d066_nomg.ogg",
  "d": 2.305
 },
 "d066_blg": {
  "f": "assets/tts/d066_blg.ogg",
  "d": 2.264
 },
 "d067_nom": {
  "f": "assets/tts/d067_nom.ogg",
  "d": 1.161
 },
 "d067_nomg": {
  "f": "assets/tts/d067_nomg.ogg",
  "d": 1.608
 },
 "d067_blg": {
  "f": "assets/tts/d067_blg.ogg",
  "d": 1.509
 },
 "d068_nom": {
  "f": "assets/tts/d068_nom.ogg",
  "d": 1.544
 },
 "d068_nomg": {
  "f": "assets/tts/d068_nomg.ogg",
  "d": 2.154
 },
 "d068_blg": {
  "f": "assets/tts/d068_blg.ogg",
  "d": 1.846
 },
 "d069_nom": {
  "f": "assets/tts/d069_nom.ogg",
  "d": 1.457
 },
 "d069_nomg": {
  "f": "assets/tts/d069_nomg.ogg",
  "d": 1.562
 },
 "d069_blg": {
  "f": "assets/tts/d069_blg.ogg",
  "d": 2.514
 },
 "d070_nom": {
  "f": "assets/tts/d070_nom.ogg",
  "d": 1.817
 },
 "d070_nomg": {
  "f": "assets/tts/d070_nomg.ogg",
  "d": 1.91
 },
 "d070_blg": {
  "f": "assets/tts/d070_blg.ogg",
  "d": 3.262
 },
 "d071_nom": {
  "f": "assets/tts/d071_nom.ogg",
  "d": 1.562
 },
 "d071_nomg": {
  "f": "assets/tts/d071_nomg.ogg",
  "d": 1.776
 },
 "d071_blg": {
  "f": "assets/tts/d071_blg.ogg",
  "d": 2.148
 },
 "d072_nom": {
  "f": "assets/tts/d072_nom.ogg",
  "d": 1.66
 },
 "d072_nomg": {
  "f": "assets/tts/d072_nomg.ogg",
  "d": 1.689
 },
 "d072_blg": {
  "f": "assets/tts/d072_blg.ogg",
  "d": 2.937
 },
 "d073_nom": {
  "f": "assets/tts/d073_nom.ogg",
  "d": 2.717
 },
 "d073_nomg": {
  "f": "assets/tts/d073_nomg.ogg",
  "d": 2.862
 },
 "d073_blg": {
  "f": "assets/tts/d073_blg.ogg",
  "d": 2.067
 },
 "d074_nom": {
  "f": "assets/tts/d074_nom.ogg",
  "d": 1.73
 },
 "d074_nomg": {
  "f": "assets/tts/d074_nomg.ogg",
  "d": 1.863
 },
 "d074_blg": {
  "f": "assets/tts/d074_blg.ogg",
  "d": 2.67
 },
 "d075_nom": {
  "f": "assets/tts/d075_nom.ogg",
  "d": 0.964
 },
 "d075_nomg": {
  "f": "assets/tts/d075_nomg.ogg",
  "d": 1.527
 },
 "d075_blg": {
  "f": "assets/tts/d075_blg.ogg",
  "d": 3.402
 },
 "d076_nom": {
  "f": "assets/tts/d076_nom.ogg",
  "d": 1.207
 },
 "d076_nomg": {
  "f": "assets/tts/d076_nomg.ogg",
  "d": 1.585
 },
 "d076_blg": {
  "f": "assets/tts/d076_blg.ogg",
  "d": 2.461
 },
 "d077_nom": {
  "f": "assets/tts/d077_nom.ogg",
  "d": 1.724
 },
 "d077_nomg": {
  "f": "assets/tts/d077_nomg.ogg",
  "d": 1.933
 },
 "d077_blg": {
  "f": "assets/tts/d077_blg.ogg",
  "d": 3.396
 },
 "d078_nom": {
  "f": "assets/tts/d078_nom.ogg",
  "d": 1.776
 },
 "d078_nomg": {
  "f": "assets/tts/d078_nomg.ogg",
  "d": 2.02
 },
 "d078_blg": {
  "f": "assets/tts/d078_blg.ogg",
  "d": 4.052
 },
 "d079_nom": {
  "f": "assets/tts/d079_nom.ogg",
  "d": 2.258
 },
 "d079_nomg": {
  "f": "assets/tts/d079_nomg.ogg",
  "d": 2.055
 },
 "d079_blg": {
  "f": "assets/tts/d079_blg.ogg",
  "d": 3.251
 },
 "d080_nom": {
  "f": "assets/tts/d080_nom.ogg",
  "d": 1.945
 },
 "d080_nomg": {
  "f": "assets/tts/d080_nomg.ogg",
  "d": 2.142
 },
 "d080_blg": {
  "f": "assets/tts/d080_blg.ogg",
  "d": 3.251
 },
 "d081_nom": {
  "f": "assets/tts/d081_nom.ogg",
  "d": 1.463
 },
 "d081_nomg": {
  "f": "assets/tts/d081_nomg.ogg",
  "d": 1.962
 },
 "d081_blg": {
  "f": "assets/tts/d081_blg.ogg",
  "d": 1.614
 },
 "d082_nom": {
  "f": "assets/tts/d082_nom.ogg",
  "d": 1.724
 },
 "d082_nomg": {
  "f": "assets/tts/d082_nomg.ogg",
  "d": 1.898
 },
 "d082_blg": {
  "f": "assets/tts/d082_blg.ogg",
  "d": 1.649
 },
 "d083_nom": {
  "f": "assets/tts/d083_nom.ogg",
  "d": 1.393
 },
 "d083_nomg": {
  "f": "assets/tts/d083_nomg.ogg",
  "d": 2.009
 },
 "d083_blg": {
  "f": "assets/tts/d083_blg.ogg",
  "d": 3.193
 },
 "d084_nom": {
  "f": "assets/tts/d084_nom.ogg",
  "d": 1.498
 },
 "d084_nomg": {
  "f": "assets/tts/d084_nomg.ogg",
  "d": 2.2
 },
 "d084_blg": {
  "f": "assets/tts/d084_blg.ogg",
  "d": 2.531
 },
 "d085_nom": {
  "f": "assets/tts/d085_nom.ogg",
  "d": 2.444
 },
 "d085_nomg": {
  "f": "assets/tts/d085_nomg.ogg",
  "d": 2.734
 },
 "d085_blg": {
  "f": "assets/tts/d085_blg.ogg",
  "d": 4.133
 },
 "d086_nom": {
  "f": "assets/tts/d086_nom.ogg",
  "d": 1.521
 },
 "d086_nomg": {
  "f": "assets/tts/d086_nomg.ogg",
  "d": 2.159
 },
 "d086_blg": {
  "f": "assets/tts/d086_blg.ogg",
  "d": 1.683
 },
 "d087_nom": {
  "f": "assets/tts/d087_nom.ogg",
  "d": 1.718
 },
 "d087_nomg": {
  "f": "assets/tts/d087_nomg.ogg",
  "d": 2.02
 },
 "d087_blg": {
  "f": "assets/tts/d087_blg.ogg",
  "d": 2.485
 },
 "d088_nom": {
  "f": "assets/tts/d088_nom.ogg",
  "d": 1.474
 },
 "d088_nomg": {
  "f": "assets/tts/d088_nomg.ogg",
  "d": 1.823
 },
 "d088_blg": {
  "f": "assets/tts/d088_blg.ogg",
  "d": 1.869
 },
 "d089_nom": {
  "f": "assets/tts/d089_nom.ogg",
  "d": 2.374
 },
 "d089_nomg": {
  "f": "assets/tts/d089_nomg.ogg",
  "d": 2.705
 },
 "d089_blg": {
  "f": "assets/tts/d089_blg.ogg",
  "d": 2.531
 },
 "d090_nom": {
  "f": "assets/tts/d090_nom.ogg",
  "d": 2.136
 },
 "d090_nomg": {
  "f": "assets/tts/d090_nomg.ogg",
  "d": 2.009
 },
 "d090_blg": {
  "f": "assets/tts/d090_blg.ogg",
  "d": 2.612
 },
 "d091_nom": {
  "f": "assets/tts/d091_nom.ogg",
  "d": 1.312
 },
 "d091_nomg": {
  "f": "assets/tts/d091_nomg.ogg",
  "d": 1.678
 },
 "d091_blg": {
  "f": "assets/tts/d091_blg.ogg",
  "d": 2.136
 },
 "d092_nom": {
  "f": "assets/tts/d092_nom.ogg",
  "d": 1.405
 },
 "d092_nomg": {
  "f": "assets/tts/d092_nomg.ogg",
  "d": 1.503
 },
 "d092_blg": {
  "f": "assets/tts/d092_blg.ogg",
  "d": 2.322
 },
 "d093_nom": {
  "f": "assets/tts/d093_nom.ogg",
  "d": 1.625
 },
 "d093_nomg": {
  "f": "assets/tts/d093_nomg.ogg",
  "d": 1.974
 },
 "d093_blg": {
  "f": "assets/tts/d093_blg.ogg",
  "d": 2.287
 },
 "d094_nom": {
  "f": "assets/tts/d094_nom.ogg",
  "d": 1.057
 },
 "d094_nomg": {
  "f": "assets/tts/d094_nomg.ogg",
  "d": 1.167
 },
 "d094_blg": {
  "f": "assets/tts/d094_blg.ogg",
  "d": 2.276
 },
 "d095_nom": {
  "f": "assets/tts/d095_nom.ogg",
  "d": 1.625
 },
 "d095_nomg": {
  "f": "assets/tts/d095_nomg.ogg",
  "d": 1.84
 },
 "d095_blg": {
  "f": "assets/tts/d095_blg.ogg",
  "d": 2.601
 },
 "d096_nom": {
  "f": "assets/tts/d096_nom.ogg",
  "d": 1.654
 },
 "d096_nomg": {
  "f": "assets/tts/d096_nomg.ogg",
  "d": 1.8
 },
 "d096_blg": {
  "f": "assets/tts/d096_blg.ogg",
  "d": 2.618
 },
 "d097_nom": {
  "f": "assets/tts/d097_nom.ogg",
  "d": 1.091
 },
 "d097_nomg": {
  "f": "assets/tts/d097_nomg.ogg",
  "d": 1.202
 },
 "d097_blg": {
  "f": "assets/tts/d097_blg.ogg",
  "d": 1.881
 },
 "d098_nom": {
  "f": "assets/tts/d098_nom.ogg",
  "d": 1.695
 },
 "d098_nomg": {
  "f": "assets/tts/d098_nomg.ogg",
  "d": 1.974
 },
 "d098_blg": {
  "f": "assets/tts/d098_blg.ogg",
  "d": 2.723
 },
 "d099_nom": {
  "f": "assets/tts/d099_nom.ogg",
  "d": 1.498
 },
 "d099_nomg": {
  "f": "assets/tts/d099_nomg.ogg",
  "d": 2.322
 },
 "d099_blg": {
  "f": "assets/tts/d099_blg.ogg",
  "d": 2.821
 },
 "d100_nom": {
  "f": "assets/tts/d100_nom.ogg",
  "d": 1.73
 },
 "d100_nomg": {
  "f": "assets/tts/d100_nomg.ogg",
  "d": 2.357
 },
 "d100_blg": {
  "f": "assets/tts/d100_blg.ogg",
  "d": 3.181
 },
 "d101_nom": {
  "f": "assets/tts/d101_nom.ogg",
  "d": 1.236
 },
 "d101_nomg": {
  "f": "assets/tts/d101_nomg.ogg",
  "d": 1.387
 },
 "d101_blg": {
  "f": "assets/tts/d101_blg.ogg",
  "d": 1.503
 },
 "d102_nom": {
  "f": "assets/tts/d102_nom.ogg",
  "d": 0.848
 },
 "d102_nomg": {
  "f": "assets/tts/d102_nomg.ogg",
  "d": 0.969
 },
 "d102_blg": {
  "f": "assets/tts/d102_blg.ogg",
  "d": 1.869
 },
 "d103_nom": {
  "f": "assets/tts/d103_nom.ogg",
  "d": 1.411
 },
 "d103_nomg": {
  "f": "assets/tts/d103_nomg.ogg",
  "d": 1.48
 },
 "d103_blg": {
  "f": "assets/tts/d103_blg.ogg",
  "d": 2.514
 },
 "d104_nom": {
  "f": "assets/tts/d104_nom.ogg",
  "d": 0.807
 },
 "d104_nomg": {
  "f": "assets/tts/d104_nomg.ogg",
  "d": 0.9
 },
 "d104_blg": {
  "f": "assets/tts/d104_blg.ogg",
  "d": 2.159
 },
 "d105_nom": {
  "f": "assets/tts/d105_nom.ogg",
  "d": 1.219
 },
 "d105_nomg": {
  "f": "assets/tts/d105_nomg.ogg",
  "d": 1.364
 },
 "d105_blg": {
  "f": "assets/tts/d105_blg.ogg",
  "d": 2.241
 },
 "d106_nom": {
  "f": "assets/tts/d106_nom.ogg",
  "d": 1.596
 },
 "d106_nomg": {
  "f": "assets/tts/d106_nomg.ogg",
  "d": 1.312
 },
 "d106_blg": {
  "f": "assets/tts/d106_blg.ogg",
  "d": 1.892
 },
 "pd_siwis": {
  "f": "assets/tts/pd_siwis.ogg",
  "d": 1.858
 },
 "pd_tom": {
  "f": "assets/tts/pd_tom.ogg",
  "d": 2.084
 },
 "pd3d_siwis": {
  "f": "assets/tts/pd3d_siwis.ogg",
  "d": 2.009
 },
 "pd3d_tom": {
  "f": "assets/tts/pd3d_tom.ogg",
  "d": 2.055
 },
 "moqT_siwis": {
  "f": "assets/tts/moqT_siwis.ogg",
  "d": 1.544
 },
 "moq0_siwis": {
  "f": "assets/tts/moq0_siwis.ogg",
  "d": 1.672
 },
 "moq1_siwis": {
  "f": "assets/tts/moq1_siwis.ogg",
  "d": 1.962
 },
 "moq2_siwis": {
  "f": "assets/tts/moq2_siwis.ogg",
  "d": 1.695
 },
 "moq3_siwis": {
  "f": "assets/tts/moq3_siwis.ogg",
  "d": 2.926
 },
 "moq4_siwis": {
  "f": "assets/tts/moq4_siwis.ogg",
  "d": 0.952
 },
 "moq5_siwis": {
  "f": "assets/tts/moq5_siwis.ogg",
  "d": 1.974
 },
 "moqT_tom": {
  "f": "assets/tts/moqT_tom.ogg",
  "d": 1.358
 },
 "moq0_tom": {
  "f": "assets/tts/moq0_tom.ogg",
  "d": 2.705
 },
 "moq1_tom": {
  "f": "assets/tts/moq1_tom.ogg",
  "d": 2.386
 },
 "moq2_tom": {
  "f": "assets/tts/moq2_tom.ogg",
  "d": 2.043
 },
 "moq3_tom": {
  "f": "assets/tts/moq3_tom.ogg",
  "d": 3.21
 },
 "moq4_tom": {
  "f": "assets/tts/moq4_tom.ogg",
  "d": 1.115
 },
 "moq5_tom": {
  "f": "assets/tts/moq5_tom.ogg",
  "d": 2.74
 },
 "boss_prehistoire": {
  "f": "assets/tts/boss_prehistoire.ogg",
  "d": 4.719
 },
 "boss_egypte": {
  "f": "assets/tts/boss_egypte.ogg",
  "d": 4.197
 },
 "boss_rome": {
  "f": "assets/tts/boss_rome.ogg",
  "d": 4.51
 },
 "boss_moyenage": {
  "f": "assets/tts/boss_moyenage.ogg",
  "d": 4.209
 },
 "boss_farwest": {
  "f": "assets/tts/boss_farwest.ogg",
  "d": 4.702
 },
 "boss_usines": {
  "f": "assets/tts/boss_usines.ogg",
  "d": 4.458
 },
 "boss_neon": {
  "f": "assets/tts/boss_neon.ogg",
  "d": 4.389
 },
 "boss_ville": {
  "f": "assets/tts/boss_ville.ogg",
  "d": 5.259
 },
 "boss_cyberpunk": {
  "f": "assets/tts/boss_cyberpunk.ogg",
  "d": 4.702
 },
 "boss_magique": {
  "f": "assets/tts/boss_magique.ogg",
  "d": 5.01
 },
 "boss_base": {
  "f": "assets/tts/boss_base.ogg",
  "d": 3.825
 },
 "f_causee": {
  "f": "assets/tts/f_causee.ogg",
  "d": 1.643
 },
 "f_et": {
  "f": "assets/tts/f_et.ogg",
  "d": 0.488
 },
 "f_raconte": {
  "f": "assets/tts/f_raconte.ogg",
  "d": 1.556
 },
 "f_decrit": {
  "f": "assets/tts/f_decrit.ogg",
  "d": 3.204
 },
 "f_croises": {
  "f": "assets/tts/f_croises.ogg",
  "d": 3.315
 },
 "num_2": {
  "f": "assets/tts/num_2.ogg",
  "d": 0.691
 },
 "num_3": {
  "f": "assets/tts/num_3.ogg",
  "d": 0.575
 },
 "num_4": {
  "f": "assets/tts/num_4.ogg",
  "d": 0.772
 },
 "num_5": {
  "f": "assets/tts/num_5.ogg",
  "d": 0.702
 },
 "num_6": {
  "f": "assets/tts/num_6.ogg",
  "d": 0.824
 },
 "num_7": {
  "f": "assets/tts/num_7.ogg",
  "d": 0.784
 },
 "num_8": {
  "f": "assets/tts/num_8.ogg",
  "d": 0.726
 },
 "num_9": {
  "f": "assets/tts/num_9.ogg",
  "d": 1.016
 },
 "num_10": {
  "f": "assets/tts/num_10.ogg",
  "d": 0.807
 },
 "num_11": {
  "f": "assets/tts/num_11.ogg",
  "d": 0.72
 },
 "num_12": {
  "f": "assets/tts/num_12.ogg",
  "d": 1.033
 },
 "num_13": {
  "f": "assets/tts/num_13.ogg",
  "d": 0.981
 },
 "num_14": {
  "f": "assets/tts/num_14.ogg",
  "d": 0.975
 },
 "num_15": {
  "f": "assets/tts/num_15.ogg",
  "d": 0.702
 },
 "num_16": {
  "f": "assets/tts/num_16.ogg",
  "d": 0.842
 },
 "num_17": {
  "f": "assets/tts/num_17.ogg",
  "d": 0.964
 },
 "num_18": {
  "f": "assets/tts/num_18.ogg",
  "d": 1.057
 },
 "num_19": {
  "f": "assets/tts/num_19.ogg",
  "d": 0.946
 },
 "num_20": {
  "f": "assets/tts/num_20.ogg",
  "d": 0.906
 },
 "num_21": {
  "f": "assets/tts/num_21.ogg",
  "d": 1.167
 },
 "num_22": {
  "f": "assets/tts/num_22.ogg",
  "d": 1.033
 },
 "num_23": {
  "f": "assets/tts/num_23.ogg",
  "d": 0.998
 },
 "num_24": {
  "f": "assets/tts/num_24.ogg",
  "d": 1.289
 },
 "num_25": {
  "f": "assets/tts/num_25.ogg",
  "d": 1.376
 },
 "num_26": {
  "f": "assets/tts/num_26.ogg",
  "d": 1.387
 },
 "num_27": {
  "f": "assets/tts/num_27.ogg",
  "d": 1.289
 },
 "num_28": {
  "f": "assets/tts/num_28.ogg",
  "d": 1.341
 },
 "num_29": {
  "f": "assets/tts/num_29.ogg",
  "d": 1.445
 },
 "num_30": {
  "f": "assets/tts/num_30.ogg",
  "d": 1.103
 },
 "num_31": {
  "f": "assets/tts/num_31.ogg",
  "d": 1.225
 },
 "num_32": {
  "f": "assets/tts/num_32.ogg",
  "d": 1.26
 },
 "num_33": {
  "f": "assets/tts/num_33.ogg",
  "d": 1.254
 },
 "num_34": {
  "f": "assets/tts/num_34.ogg",
  "d": 1.341
 },
 "num_35": {
  "f": "assets/tts/num_35.ogg",
  "d": 1.225
 },
 "num_36": {
  "f": "assets/tts/num_36.ogg",
  "d": 1.207
 },
 "num_37": {
  "f": "assets/tts/num_37.ogg",
  "d": 1.358
 },
 "num_38": {
  "f": "assets/tts/num_38.ogg",
  "d": 1.225
 },
 "num_39": {
  "f": "assets/tts/num_39.ogg",
  "d": 1.283
 },
 "num_40": {
  "f": "assets/tts/num_40.ogg",
  "d": 1.242
 },
 "num_41": {
  "f": "assets/tts/num_41.ogg",
  "d": 1.335
 },
 "num_42": {
  "f": "assets/tts/num_42.ogg",
  "d": 1.382
 },
 "num_43": {
  "f": "assets/tts/num_43.ogg",
  "d": 1.358
 },
 "num_44": {
  "f": "assets/tts/num_44.ogg",
  "d": 1.515
 },
 "num_45": {
  "f": "assets/tts/num_45.ogg",
  "d": 1.48
 },
 "num_46": {
  "f": "assets/tts/num_46.ogg",
  "d": 1.486
 },
 "num_47": {
  "f": "assets/tts/num_47.ogg",
  "d": 1.399
 },
 "num_48": {
  "f": "assets/tts/num_48.ogg",
  "d": 1.416
 },
 "num_49": {
  "f": "assets/tts/num_49.ogg",
  "d": 1.399
 },
 "num_50": {
  "f": "assets/tts/num_50.ogg",
  "d": 0.987
 },
 "num_51": {
  "f": "assets/tts/num_51.ogg",
  "d": 1.213
 },
 "num_52": {
  "f": "assets/tts/num_52.ogg",
  "d": 1.144
 },
 "num_53": {
  "f": "assets/tts/num_53.ogg",
  "d": 1.236
 },
 "num_54": {
  "f": "assets/tts/num_54.ogg",
  "d": 1.353
 },
 "num_55": {
  "f": "assets/tts/num_55.ogg",
  "d": 1.248
 },
 "num_56": {
  "f": "assets/tts/num_56.ogg",
  "d": 1.376
 },
 "num_57": {
  "f": "assets/tts/num_57.ogg",
  "d": 1.295
 },
 "num_58": {
  "f": "assets/tts/num_58.ogg",
  "d": 1.196
 },
 "num_59": {
  "f": "assets/tts/num_59.ogg",
  "d": 1.196
 },
 "num_60": {
  "f": "assets/tts/num_60.ogg",
  "d": 1.399
 },
 "num_61": {
  "f": "assets/tts/num_61.ogg",
  "d": 1.225
 },
 "num_62": {
  "f": "assets/tts/num_62.ogg",
  "d": 1.26
 },
 "num_63": {
  "f": "assets/tts/num_63.ogg",
  "d": 1.236
 },
 "num_64": {
  "f": "assets/tts/num_64.ogg",
  "d": 1.335
 },
 "num_65": {
  "f": "assets/tts/num_65.ogg",
  "d": 1.318
 },
 "num_66": {
  "f": "assets/tts/num_66.ogg",
  "d": 1.678
 },
 "num_67": {
  "f": "assets/tts/num_67.ogg",
  "d": 1.295
 },
 "num_68": {
  "f": "assets/tts/num_68.ogg",
  "d": 1.242
 },
 "num_69": {
  "f": "assets/tts/num_69.ogg",
  "d": 1.335
 },
 "num_70": {
  "f": "assets/tts/num_70.ogg",
  "d": 1.312
 },
 "num_71": {
  "f": "assets/tts/num_71.ogg",
  "d": 1.3
 },
 "num_72": {
  "f": "assets/tts/num_72.ogg",
  "d": 1.399
 },
 "num_73": {
  "f": "assets/tts/num_73.ogg",
  "d": 1.515
 },
 "num_74": {
  "f": "assets/tts/num_74.ogg",
  "d": 1.596
 },
 "num_75": {
  "f": "assets/tts/num_75.ogg",
  "d": 1.382
 },
 "num_76": {
  "f": "assets/tts/num_76.ogg",
  "d": 1.492
 },
 "num_77": {
  "f": "assets/tts/num_77.ogg",
  "d": 1.538
 },
 "num_78": {
  "f": "assets/tts/num_78.ogg",
  "d": 1.469
 },
 "num_79": {
  "f": "assets/tts/num_79.ogg",
  "d": 1.579
 },
 "num_80": {
  "f": "assets/tts/num_80.ogg",
  "d": 0.929
 },
 "num_81": {
  "f": "assets/tts/num_81.ogg",
  "d": 1.184
 },
 "num_82": {
  "f": "assets/tts/num_82.ogg",
  "d": 1.399
 },
 "num_83": {
  "f": "assets/tts/num_83.ogg",
  "d": 1.759
 },
 "num_84": {
  "f": "assets/tts/num_84.ogg",
  "d": 1.474
 },
 "num_85": {
  "f": "assets/tts/num_85.ogg",
  "d": 1.863
 },
 "num_86": {
  "f": "assets/tts/num_86.ogg",
  "d": 1.445
 },
 "num_87": {
  "f": "assets/tts/num_87.ogg",
  "d": 1.637
 },
 "num_88": {
  "f": "assets/tts/num_88.ogg",
  "d": 1.654
 },
 "num_89": {
  "f": "assets/tts/num_89.ogg",
  "d": 1.422
 },
 "num_90": {
  "f": "assets/tts/num_90.ogg",
  "d": 1.707
 },
 "num_91": {
  "f": "assets/tts/num_91.ogg",
  "d": 1.498
 },
 "num_92": {
  "f": "assets/tts/num_92.ogg",
  "d": 1.591
 },
 "num_93": {
  "f": "assets/tts/num_93.ogg",
  "d": 1.695
 },
 "num_94": {
  "f": "assets/tts/num_94.ogg",
  "d": 1.991
 },
 "num_95": {
  "f": "assets/tts/num_95.ogg",
  "d": 1.73
 },
 "num_96": {
  "f": "assets/tts/num_96.ogg",
  "d": 1.747
 },
 "num_97": {
  "f": "assets/tts/num_97.ogg",
  "d": 1.91
 },
 "num_98": {
  "f": "assets/tts/num_98.ogg",
  "d": 1.37
 },
 "num_99": {
  "f": "assets/tts/num_99.ogg",
  "d": 1.858
 }
};

const TTS_DEFS = {
 "0__cactus1__Cactus Placide": {
  "fam": 0,
  "jit": 0.98,
  "nom": "d000_nom",
  "nomg": "d000_nomg",
  "blg": "d000_blg"
 },
 "0__cactus2__Grand Cactus Grognon": {
  "fam": 1,
  "jit": 0.93,
  "nom": "d001_nom",
  "nomg": "d001_nomg",
  "blg": "d001_blg"
 },
 "0__rocher__Rocher Discret": {
  "fam": 1,
  "jit": 0.95,
  "nom": "d002_nom",
  "nomg": "d002_nomg",
  "blg": "d002_blg"
 },
 "0__crane__Crâne de cousin": {
  "fam": 1,
  "jit": 0.97,
  "nom": "d003_nom",
  "nomg": "d003_nomg",
  "blg": "d003_blg"
 },
 "0__distributeur__Distributeur de sodas": {
  "fam": 0,
  "jit": 0.99,
  "nom": "d004_nom",
  "nomg": "d004_nomg",
  "blg": "d004_blg"
 },
 "0__borne_wifi__Borne Wi-Fi des cavernes": {
  "fam": 1,
  "jit": 1.07,
  "nom": "d005_nom",
  "nomg": "d005_nomg",
  "blg": "d005_blg"
 },
 "0__ptero__Ptérodactyle en retard": {
  "fam": 1,
  "jit": 1.04,
  "nom": "d006_nom",
  "nomg": "d006_nomg",
  "blg": "d006_blg"
 },
 "0__ptero__Ptérodactyle distrait": {
  "fam": 1,
  "jit": 0.95,
  "nom": "d007_nom",
  "nomg": "d007_nomg",
  "blg": "d007_blg"
 },
 "0__raptor_nuit__Raptor nocturne": {
  "fam": 1,
  "jit": 1.04,
  "nom": "d008_nom",
  "nomg": "d008_nomg",
  "blg": "d008_blg"
 },
 "0__champi_lum__Champignon phosphorescent": {
  "fam": 1,
  "jit": 0.95,
  "nom": "d009_nom",
  "nomg": "d009_nomg",
  "blg": "d009_blg"
 },
 "0__chauvesouris__Chauve-souris de garde": {
  "fam": 0,
  "jit": 1.0,
  "nom": "d010_nom",
  "nomg": "d010_nomg",
  "blg": "d010_blg"
 },
 "1__colonne__Colonne papyri": {
  "fam": 1,
  "jit": 1.01,
  "nom": "d011_nom",
  "nomg": "d011_nomg",
  "blg": "d011_blg"
 },
 "1__obelisque__Obélisque pressé": {
  "fam": 0,
  "jit": 0.93,
  "nom": "d012_nom",
  "nomg": "d012_nomg",
  "blg": "d012_blg"
 },
 "1__amphore__Grande amphore": {
  "fam": 0,
  "jit": 1.04,
  "nom": "d013_nom",
  "nomg": "d013_nomg",
  "blg": "d013_blg"
 },
 "1__palmier_egypte__Palmier de l'oasis": {
  "fam": 1,
  "jit": 0.93,
  "nom": "d014_nom",
  "nomg": "d014_nomg",
  "blg": "d014_blg"
 },
 "1__pyramide_vente__Pyramide à saisir": {
  "fam": 1,
  "jit": 0.99,
  "nom": "d015_nom",
  "nomg": "d015_nomg",
  "blg": "d015_blg"
 },
 "1__ibis__Ibis sacré (contractuel)": {
  "fam": 0,
  "jit": 1.06,
  "nom": "d016_nom",
  "nomg": "d016_nomg",
  "blg": "d016_blg"
 },
 "1__scarabee__Scarabée pressé": {
  "fam": 0,
  "jit": 1.03,
  "nom": "d017_nom",
  "nomg": "d017_nomg",
  "blg": "d017_blg"
 },
 "1__scorpion_nuit__Scorpion de nuit": {
  "fam": 0,
  "jit": 0.93,
  "nom": "d018_nom",
  "nomg": "d018_nomg",
  "blg": "d018_blg"
 },
 "1__momie__Momie noctambule": {
  "fam": 1,
  "jit": 0.94,
  "nom": "d019_nom",
  "nomg": "d019_nomg",
  "blg": "d019_blg"
 },
 "1__chauvesouris__Chauve-souris du Nil": {
  "fam": 0,
  "jit": 0.98,
  "nom": "d020_nom",
  "nomg": "d020_nomg",
  "blg": "d020_blg"
 },
 "2__colonne_rompue__Colonne fatiguée": {
  "fam": 1,
  "jit": 1.04,
  "nom": "d021_nom",
  "nomg": "d021_nomg",
  "blg": "d021_blg"
 },
 "2__amphore_rome__Amphore légionnaire": {
  "fam": 0,
  "jit": 0.99,
  "nom": "d022_nom",
  "nomg": "d022_nomg",
  "blg": "d022_blg"
 },
 "2__char__Char de course": {
  "fam": 1,
  "jit": 1.03,
  "nom": "d023_nom",
  "nomg": "d023_nomg",
  "blg": "d023_blg"
 },
 "2__lion__Lion en pause syndicale": {
  "fam": 0,
  "jit": 0.95,
  "nom": "d024_nom",
  "nomg": "d024_nomg",
  "blg": "d024_blg"
 },
 "2__caminus_pizza__Caminus Pizza (food truck)": {
  "fam": 0,
  "jit": 1.06,
  "nom": "d025_nom",
  "nomg": "d025_nomg",
  "blg": "d025_blg"
 },
 "2__aigle__Aigle impérial (en RTT)": {
  "fam": 0,
  "jit": 0.94,
  "nom": "d026_nom",
  "nomg": "d026_nomg",
  "blg": "d026_blg"
 },
 "2__javelot__Javelot d'entraînement": {
  "fam": 1,
  "jit": 1.06,
  "nom": "d027_nom",
  "nomg": "d027_nomg",
  "blg": "d027_blg"
 },
 "2__loup_nuit__Louve de Rome nocturne": {
  "fam": 0,
  "jit": 1.07,
  "nom": "d028_nom",
  "nomg": "d028_nomg",
  "blg": "d028_blg"
 },
 "2__lanterne_nuit__Lanterne de vigile": {
  "fam": 0,
  "jit": 0.96,
  "nom": "d029_nom",
  "nomg": "d029_nomg",
  "blg": "d029_blg"
 },
 "2__chouette__Chouette d'Athéna importée": {
  "fam": 0,
  "jit": 1.02,
  "nom": "d030_nom",
  "nomg": "d030_nomg",
  "blg": "d030_blg"
 },
 "3__tonneau__Tonneau de cidre": {
  "fam": 1,
  "jit": 0.99,
  "nom": "d031_nom",
  "nomg": "d031_nomg",
  "blg": "d031_blg"
 },
 "3__chevalier__Chevalier Dupont": {
  "fam": 1,
  "jit": 0.94,
  "nom": "d032_nom",
  "nomg": "d032_nomg",
  "blg": "d032_blg"
 },
 "3__mur_pierre__Pan de muraille": {
  "fam": 0,
  "jit": 1.01,
  "nom": "d033_nom",
  "nomg": "d033_nomg",
  "blg": "d033_blg"
 },
 "3__catapulte__Catapulte de foire": {
  "fam": 1,
  "jit": 0.98,
  "nom": "d034_nom",
  "nomg": "d034_nomg",
  "blg": "d034_blg"
 },
 "3__guichet__Guichet des doléances": {
  "fam": 0,
  "jit": 1.0,
  "nom": "d035_nom",
  "nomg": "d035_nomg",
  "blg": "d035_blg"
 },
 "3__dragon__Dragon en télétravail": {
  "fam": 0,
  "jit": 0.97,
  "nom": "d036_nom",
  "nomg": "d036_nomg",
  "blg": "d036_blg"
 },
 "3__hache__Hache catapultée": {
  "fam": 0,
  "jit": 1.02,
  "nom": "d037_nom",
  "nomg": "d037_nomg",
  "blg": "d037_blg"
 },
 "3__fantome__Fantôme du château": {
  "fam": 0,
  "jit": 0.95,
  "nom": "d038_nom",
  "nomg": "d038_nomg",
  "blg": "d038_blg"
 },
 "3__loup_nuit__Loup-garou pointilleux": {
  "fam": 0,
  "jit": 1.02,
  "nom": "d039_nom",
  "nomg": "d039_nomg",
  "blg": "d039_blg"
 },
 "3__chauvesouris__Chauve-souris des donjons": {
  "fam": 0,
  "jit": 1.0,
  "nom": "d040_nom",
  "nomg": "d040_nomg",
  "blg": "d040_blg"
 },
 "4__cactus_cowboy__Cactus Cowboy": {
  "fam": 0,
  "jit": 0.94,
  "nom": "d041_nom",
  "nomg": "d041_nomg",
  "blg": "d041_blg"
 },
 "4__chariot__Chariot de pionniers": {
  "fam": 1,
  "jit": 1.06,
  "nom": "d042_nom",
  "nomg": "d042_nomg",
  "blg": "d042_blg"
 },
 "4__rocher_desert__Rocher mineur": {
  "fam": 1,
  "jit": 1.04,
  "nom": "d043_nom",
  "nomg": "d043_nomg",
  "blg": "d043_blg"
 },
 "4__botte__Botte du géant": {
  "fam": 0,
  "jit": 0.97,
  "nom": "d044_nom",
  "nomg": "d044_nomg",
  "blg": "d044_blg"
 },
 "4__espresso__Machine à expresso du Saloon": {
  "fam": 0,
  "jit": 0.95,
  "nom": "d045_nom",
  "nomg": "d045_nomg",
  "blg": "d045_blg"
 },
 "4__vautour__Vautour optimiste": {
  "fam": 1,
  "jit": 0.96,
  "nom": "d046_nom",
  "nomg": "d046_nomg",
  "blg": "d046_blg"
 },
 "4__buisson__Buisson en lévitation": {
  "fam": 0,
  "jit": 1.07,
  "nom": "d047_nom",
  "nomg": "d047_nomg",
  "blg": "d047_blg"
 },
 "4__coyote__Coyote hurleur": {
  "fam": 1,
  "jit": 1.02,
  "nom": "d048_nom",
  "nomg": "d048_nomg",
  "blg": "d048_blg"
 },
 "4__bandit__Bandit masqué": {
  "fam": 0,
  "jit": 1.07,
  "nom": "d049_nom",
  "nomg": "d049_nomg",
  "blg": "d049_blg"
 },
 "4__chouette__Grand-duc du désert": {
  "fam": 1,
  "jit": 1.06,
  "nom": "d050_nom",
  "nomg": "d050_nomg",
  "blg": "d050_blg"
 },
 "5__caisse__Caisse « FRAGILE »": {
  "fam": 0,
  "jit": 0.93,
  "nom": "d051_nom",
  "nomg": "d051_nomg",
  "blg": "d051_blg"
 },
 "5__barricade__Barricade de chantier": {
  "fam": 0,
  "jit": 1.0,
  "nom": "d052_nom",
  "nomg": "d052_nomg",
  "blg": "d052_blg"
 },
 "5__tuyau__Tuyau bouché": {
  "fam": 1,
  "jit": 0.98,
  "nom": "d053_nom",
  "nomg": "d053_nomg",
  "blg": "d053_blg"
 },
 "5__robot_moustache__Automaton-3000": {
  "fam": 1,
  "jit": 1.01,
  "nom": "d054_nom",
  "nomg": "d054_nomg",
  "blg": "d054_blg"
 },
 "5__telephone_vapeur__Téléphone à vapeur": {
  "fam": 0,
  "jit": 1.05,
  "nom": "d055_nom",
  "nomg": "d055_nomg",
  "blg": "d055_blg"
 },
 "5__engrenage__Engrenage évadé": {
  "fam": 1,
  "jit": 1.05,
  "nom": "d056_nom",
  "nomg": "d056_nomg",
  "blg": "d056_blg"
 },
 "5__colis__Colis catapulté": {
  "fam": 1,
  "jit": 1.0,
  "nom": "d057_nom",
  "nomg": "d057_nomg",
  "blg": "d057_blg"
 },
 "5__chat_nuit__Chat de gouttière syndiqué": {
  "fam": 0,
  "jit": 1.01,
  "nom": "d058_nom",
  "nomg": "d058_nomg",
  "blg": "d058_blg"
 },
 "5__fantome__Esprit de l'usine n°7": {
  "fam": 0,
  "jit": 1.03,
  "nom": "d059_nom",
  "nomg": "d059_nomg",
  "blg": "d059_blg"
 },
 "5__chauvesouris__Chauve-souris de la cheminée": {
  "fam": 0,
  "jit": 1.02,
  "nom": "d060_nom",
  "nomg": "d060_nomg",
  "blg": "d060_blg"
 },
 "6__borne_arcade__Borne d'arcade": {
  "fam": 0,
  "jit": 1.01,
  "nom": "d061_nom",
  "nomg": "d061_nomg",
  "blg": "d061_blg"
 },
 "6__cassette__Cassette mixte été 1987": {
  "fam": 1,
  "jit": 1.05,
  "nom": "d062_nom",
  "nomg": "d062_nomg",
  "blg": "d062_blg"
 },
 "6__synthe__Synthé magique": {
  "fam": 0,
  "jit": 1.02,
  "nom": "d063_nom",
  "nomg": "d063_nomg",
  "blg": "d063_blg"
 },
 "6__boombox__Boom-box du quartier": {
  "fam": 1,
  "jit": 0.96,
  "nom": "d064_nom",
  "nomg": "d064_nomg",
  "blg": "d064_blg"
 },
 "6__vr87__Casque VR 1987": {
  "fam": 1,
  "jit": 0.94,
  "nom": "d065_nom",
  "nomg": "d065_nomg",
  "blg": "d065_blg"
 },
 "6__drone_radio__Drone DJ nocturne": {
  "fam": 0,
  "jit": 0.94,
  "nom": "d066_nom",
  "nomg": "d066_nomg",
  "blg": "d066_blg"
 },
 "6__frisbee__Frisbee néon": {
  "fam": 0,
  "jit": 0.96,
  "nom": "d067_nom",
  "nomg": "d067_nomg",
  "blg": "d067_blg"
 },
 "6__lampe_lava__Lampe à lava nocturne": {
  "fam": 0,
  "jit": 0.94,
  "nom": "d068_nom",
  "nomg": "d068_nomg",
  "blg": "d068_blg"
 },
 "6__fantome__Spectre synthé": {
  "fam": 1,
  "jit": 1.0,
  "nom": "d069_nom",
  "nomg": "d069_nomg",
  "blg": "d069_blg"
 },
 "6__chauvesouris__Chauve-souris gothique": {
  "fam": 1,
  "jit": 1.05,
  "nom": "d070_nom",
  "nomg": "d070_nomg",
  "blg": "d070_blg"
 },
 "7__voiture__Voiture mal garée": {
  "fam": 1,
  "jit": 1.02,
  "nom": "d071_nom",
  "nomg": "d071_nomg",
  "blg": "d071_blg"
 },
 "7__lampadaire__Lampadaire bavard": {
  "fam": 1,
  "jit": 1.06,
  "nom": "d072_nom",
  "nomg": "d072_nomg",
  "blg": "d072_blg"
 },
 "7__food_truck__Food truck « Wraps du Futur »": {
  "fam": 1,
  "jit": 1.05,
  "nom": "d073_nom",
  "nomg": "d073_nomg",
  "blg": "d073_blg"
 },
 "7__poubelle__Poubelle tri-sélective": {
  "fam": 0,
  "jit": 1.06,
  "nom": "d074_nom",
  "nomg": "d074_nomg",
  "blg": "d074_blg"
 },
 "7__station_velo__Station de vélos": {
  "fam": 0,
  "jit": 1.07,
  "nom": "d075_nom",
  "nomg": "d075_nomg",
  "blg": "d075_blg"
 },
 "7__pigeon__Pigeon en costume": {
  "fam": 0,
  "jit": 0.95,
  "nom": "d076_nom",
  "nomg": "d076_nomg",
  "blg": "d076_blg"
 },
 "7__drone_colis__Drone livreur": {
  "fam": 1,
  "jit": 1.0,
  "nom": "d077_nom",
  "nomg": "d077_nomg",
  "blg": "d077_blg"
 },
 "7__rat_nuit__Rat urbain branché": {
  "fam": 1,
  "jit": 0.98,
  "nom": "d078_nom",
  "nomg": "d078_nomg",
  "blg": "d078_blg"
 },
 "7__chat_nuit__Chat de gouttière Wi-Fi": {
  "fam": 1,
  "jit": 1.05,
  "nom": "d079_nom",
  "nomg": "d079_nomg",
  "blg": "d079_blg"
 },
 "7__chauvesouris__Chauve-souris urbaine": {
  "fam": 1,
  "jit": 0.98,
  "nom": "d080_nom",
  "nomg": "d080_nomg",
  "blg": "d080_blg"
 },
 "8__robot_patrouille__Robot de patrouille": {
  "fam": 0,
  "jit": 1.01,
  "nom": "d081_nom",
  "nomg": "d081_nomg",
  "blg": "d081_blg"
 },
 "8__barriere_holo__Barrière holographique": {
  "fam": 1,
  "jit": 1.04,
  "nom": "d082_nom",
  "nomg": "d082_nomg",
  "blg": "d082_blg"
 },
 "8__capsule__Capsule de transport": {
  "fam": 0,
  "jit": 0.96,
  "nom": "d083_nom",
  "nomg": "d083_nomg",
  "blg": "d083_blg"
 },
 "8__distributeur2061__Distributeur de sodas": {
  "fam": 0,
  "jit": 0.93,
  "nom": "d084_nom",
  "nomg": "d084_nomg",
  "blg": "d084_blg"
 },
 "8__caesar_holo__Pub holographique du Colisée": {
  "fam": 1,
  "jit": 1.0,
  "nom": "d085_nom",
  "nomg": "d085_nomg",
  "blg": "d085_blg"
 },
 "8__drone_surveillance__Drone de surveillance": {
  "fam": 0,
  "jit": 1.04,
  "nom": "d086_nom",
  "nomg": "d086_nomg",
  "blg": "d086_blg"
 },
 "8__voiture_volante__Décapotable volante": {
  "fam": 0,
  "jit": 1.07,
  "nom": "d087_nom",
  "nomg": "d087_nomg",
  "blg": "d087_blg"
 },
 "8__hologramme_nuit__Panneau holographique nuit": {
  "fam": 0,
  "jit": 0.95,
  "nom": "d088_nom",
  "nomg": "d088_nomg",
  "blg": "d088_blg"
 },
 "8__fantome__Bug logiciel matérialisé": {
  "fam": 1,
  "jit": 1.0,
  "nom": "d089_nom",
  "nomg": "d089_nomg",
  "blg": "d089_blg"
 },
 "8__drone_nuit__Drone KP-9 de nuit": {
  "fam": 1,
  "jit": 1.06,
  "nom": "d090_nom",
  "nomg": "d090_nomg",
  "blg": "d090_blg"
 },
 "9__champignon__Champignon géant": {
  "fam": 0,
  "jit": 1.07,
  "nom": "d091_nom",
  "nomg": "d091_nomg",
  "blg": "d091_blg"
 },
 "9__berlingot__Berlingot géant": {
  "fam": 1,
  "jit": 1.03,
  "nom": "d092_nom",
  "nomg": "d092_nomg",
  "blg": "d092_blg"
 },
 "9__gateau__Gâteau à 12 étages": {
  "fam": 0,
  "jit": 0.99,
  "nom": "d093_nom",
  "nomg": "d093_nomg",
  "blg": "d093_blg"
 },
 "9__nuage_mouton__Nuage-mouton": {
  "fam": 0,
  "jit": 1.04,
  "nom": "d094_nom",
  "nomg": "d094_nomg",
  "blg": "d094_blg"
 },
 "9__peage__Péage de l'arc-en-ciel": {
  "fam": 0,
  "jit": 1.02,
  "nom": "d095_nom",
  "nomg": "d095_nomg",
  "blg": "d095_blg"
 },
 "9__licorne_concurrente__Licorne concurrente": {
  "fam": 1,
  "jit": 1.04,
  "nom": "d096_nom",
  "nomg": "d096_nomg",
  "blg": "d096_blg"
 },
 "9__papillon__Papillon géant": {
  "fam": 0,
  "jit": 0.93,
  "nom": "d097_nom",
  "nomg": "d097_nomg",
  "blg": "d097_blg"
 },
 "9__champi_lum__Champignon à pois luisants": {
  "fam": 1,
  "jit": 0.99,
  "nom": "d098_nom",
  "nomg": "d098_nomg",
  "blg": "d098_blg"
 },
 "9__esprit_lum__Esprit farceur lumineux": {
  "fam": 0,
  "jit": 0.96,
  "nom": "d099_nom",
  "nomg": "d099_nomg",
  "blg": "d099_blg"
 },
 "9__chauvesouris__Chauve-souris enchanteuse": {
  "fam": 0,
  "jit": 1.01,
  "nom": "d100_nom",
  "nomg": "d100_nomg",
  "blg": "d100_blg"
 },
 "10__cactus1__Petit cactus": {
  "fam": 1,
  "jit": 1.03,
  "nom": "d101_nom",
  "nomg": "d101_nomg",
  "blg": "d101_blg"
 },
 "10__cactus1__Cactus": {
  "fam": 0,
  "jit": 1.02,
  "nom": "d102_nom",
  "nomg": "d102_nomg",
  "blg": "d102_blg"
 },
 "10__cactus2__Grand cactus": {
  "fam": 1,
  "jit": 0.94,
  "nom": "d103_nom",
  "nomg": "d103_nomg",
  "blg": "d103_blg"
 },
 "10__rocher__Rocher": {
  "fam": 1,
  "jit": 0.98,
  "nom": "d104_nom",
  "nomg": "d104_nomg",
  "blg": "d104_blg"
 },
 "10__ptero__Ptérodactyle": {
  "fam": 1,
  "jit": 1.02,
  "nom": "d106_nom",
  "nomg": "d106_nomg",
  "blg": "d106_blg"
 }
};
