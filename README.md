# Confidence-Aware Weather-Adaptive Hazard Detection for Monocular Driving Video

A perception pipeline for dashcam / webcam video that answers two questions **separately** for every frame:

* **Trust**: how far can the detector's output be believed right now? (predicted at runtime, without ground truth)
* **Danger**: how hazardous is the scene, given what was detected?

The two are kept apart because their most dangerous combination is invisible to a single fused score: an
apparently empty road in dense fog is *low apparent danger with low trust*. The pipeline also recognises the
weather (clear, fog, night, rain, snow) and the fog density, adapts image enhancement to it, and is evaluated
across weather conditions with the datasets' own ground-truth weather labels.

Robotic Perception / Computer Vision project, single member. Runs on one laptop
(GPU recommended for performance). All heavy models are frozen; the only trained parts are the weather classifier and a small
gradient-boosted trust model.

## What is in the repository

| Folder | Content |
|---|---|
| `src_core/` | **the pipeline and the application** (video and webcam modes), experiment drivers, tests' subject |
| `src_v4/` | the final weather classifier v4 (training, evaluation, CLIP comparison) |
| `src_v3/`, `src_cityscapes/`, `src/` | earlier weather-model versions, kept frozen as documented fallbacks |
| `tests/` | pytest suite (41 tests) |
| `FINAL_PROJECT_LOG.md` | every issue, mitigation, statistic, training set and test result in one place |
| `docs/` | the presentation (`Weather_Adaptive_Hazard_Detection.pptx`, 21 slides) and the project report (`Weather_Adaptive_Hazard_Detection_Report.docx` and `.pdf`) |
| `final_release/`, `make_release.py` | the clean copy of the project for GitHub and the script that assembles it (`python make_release.py`) |
| `results/` | all results, metrics, figures, checkpoints (large files are git-ignored) |
| `weights/` | YOLO weights (downloaded on first use) |
| `PROJECT_GUIDE.md` | the design, every decision and why, remaining work, viva answers |
| `PROJECT_LOG_REPORT.md` | history, issues and how they were solved |
| `MODEL_DETAILS_v3_v4.txt` | full technical record of the weather models |
| `src_core/README.md` | the core package in detail |

## Pipeline

```
frame
  -> weather + fog level        v4 ensemble (DINOv2 + ConvNeXt), 99.7% on ACDC, ~94% on a camera never seen
  -> adaptive enhancement       luminance-only recipes per weather, switchable ON/OFF (a tested hypothesis)
  -> object detection           frozen YOLO (v8m / 11m / 26m as a flag; the choice is made by measurement)
  -> flip-consistency           detector stability under mirroring (replaces tracking on single frames)
  -> trust                      XGBoost over 5 feature families, trained on clear-day frames ONLY
  -> danger                     weighted hazard formula on the detections; R_true from annotations in experiments
  -> quadrant                   trust x danger readout; warning in the low-trust / low-apparent-danger corner
```

Image-quality features for trust are always computed on the **raw** frame, before enhancement.

## Prerequisites

* Windows 11 (tested), NVIDIA GPU with CUDA 12.8-capable driver (recommended for performance, not necessary). No GPU: the
  app also runs on the CPU at 3 to 13 fps, see *Running without a GPU*.
* Anaconda or Miniconda. Python 3.12.
* About 15 GB of free disk without the datasets; the datasets (see below) take about 60 GB.

## Installation

```powershell
conda create -y -n weather -c conda-forge --override-channels python=3.12
conda activate weather
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu128
pip install -r requirements.txt
python -c "import torch; x=torch.randn(2000,2000,device='cuda'); print(torch.cuda.get_device_name(0), (x@x).sum().item())"
```

The last line must print the GPU name and a number. `requirements.txt` pins the exact versions this project was
built and tested with (PyTorch 2.11.0 + CUDA 12.8, Ultralytics 8.4.155, XGBoost 3.4.1, OpenCV 5.0).

Environment notes that matter on this laptop: never spawn worker processes from a script that imports PyTorch
(Windows commit memory, about 21 GB, runs out); all scripts use threads or cap loader processes from free memory.
Set `HF_HUB_DISABLE_XET=1` if a Hugging Face download stalls (the scripts set it themselves).

## Running the application

**Desktop interface (recommended)**

```powershell
python src_core\gui.py
```

A window with three sections: source (webcam or video file), pipeline options (detector, enhancement, DINOv2 feature,
confidence, how often the weather model and the mirror pass run, input size, device, fast and accurate presets) and
outputs (annotated mp4, per-frame CSV, JSONL). It shows the exact command it will run, streams the log, and stops a run
cleanly so the output video is finalised.

**Command line**

Two modes. Both need the weather checkpoints in `results/weather_v4/` and download the YOLO weights (about 50 MB)
on first use. The trust model (`results/core/trust/trust_model.json`) is produced by the experiments; without it
the app runs and shows trust as n/a.

**1. A video file on your PC**

```powershell
python src_core\app.py video --input "C:\path\to\drive.mp4" --output results\core\drive_out.mp4 --csv results\core\drive.csv --show
```

**2. The laptop webcam / a USB camera, in real time**

```powershell
python src_core\app.py camera --output results\core\cam.mp4 --csv results\core\cam.csv
```

Press `q` or `Esc` in the window to stop. `--device-index 1` selects another camera. Speed flags:
`--weather-every 5 --flip-every 2 --no-dino` (defaults chosen for about 10 fps at 720p on the RTX 5060);
`--no-enhance` turns enhancement off; `--detector yolo11m` swaps the detector.

Outputs: an annotated mp4, a per-frame CSV (weather, fog level, probabilities, detections count, trust, danger,
quadrant, per-stage milliseconds) and optionally a JSONL with every detection (`--jsonl`).

## Running without a GPU (CPU-only laptop)

Nothing in the code needs to change. When PyTorch finds no NVIDIA GPU, the detector, the weather model and the DINOv2
feature all run on the CPU automatically. Only the experiments and the training need a GPU in practice, and their
results are already in `results/`.

**1. Install the CPU build of PyTorch.** Follow *Installation*, but use these two lines in place of the `cu128`
line and the final GPU check:

```powershell
pip install torch==2.11.0 torchvision==0.26.0 --index-url https://download.pytorch.org/whl/cpu
python -c "import torch; print(torch.__version__, '| GPU available:', torch.cuda.is_available())"
```

The second line should end with `GPU available: False`. The first run of the app downloads the YOLO weights (about
50 MB) and, if the DINOv2 feature is on, its backbone weights (about 90 MB), so it needs internet once.

**2. Run it.** The desktop interface and both command-line modes work exactly as described above. In the interface
set **Device** to `cpu`; on the command line add `--device cpu`. Leaving it on `cuda` also works, because the app
falls back to the CPU when no GPU is found. Always start from an Anaconda Prompt with `conda activate weather`.

```powershell
python src_core\gui.py
```

```powershell
python src_core\app.py video --input "C:\path\to\drive.mp4" --output results\core\drive_out.mp4 --csv results\core\drive.csv --device cpu
```

```powershell
python src_core\app.py camera --device cpu --width 640 --height 480 --no-dino --imgsz 480 --weather-every 15 --flip-every 5
```

**3. Pick settings for the speed you need.**

| Use | Flags to add to `--device cpu` | Speed on CPU | Scores |
|---|---|---|---|
| Recorded video, scores as in the experiments | none | 3 to 4 fps | unchanged |
| Live webcam, or a quicker pass | `--no-dino --imgsz 480 --weather-every 15 --flip-every 5` | 7 to 9 fps | trust reads higher, fewer small objects found |
| Slow laptop | `--no-dino --no-enhance --imgsz 416 --weather-every 30 --flip-every 10`, plus `--stride 2` for video files | 10 to 13 fps | as above, and no night or fog enhancement |

In the interface the same options are the **DINOv2 distance feature** box, **Detector input size** (480 is the
smallest choice there), **Weather model every N frames**, **Mirror (flip) pass every N frames**, the
**Weather-adaptive enhancement** box and **Process every Nth frame (stride)**.

How the speeds were measured (22 December 2026): the 120-frame sample clip at 1280 x 720 with YOLO26m, on an Intel
i7-14650HX with the GPU hidden from PyTorch. The higher figure uses all 16 PyTorch threads; the lower one limits
PyTorch to 4 threads to approximate a thinner laptop. Both include decoding and writing the annotated mp4, and
run-to-run variation was about 20%. Peak RAM on CPU was 1.4 GB. The timings were taken in video-file mode; the webcam mode runs the same pipeline and was not timed
separately on CPU. A fresh CPU-only installation was not performed; the CPU path was exercised by hiding the GPU.

**CPU-only against GPU.** Same laptop, same day (22 December 2026), same frames and settings; only the device
differs. The GPU is the RTX 5060 Laptop GPU. The CPU is the i7-14650HX with the GPU hidden from PyTorch.

Pipeline only (`src_core\bench.py`, 300 frames at 1280 x 720; the time is the median per frame):

| Settings | GPU | CPU, all threads | CPU, 4 threads | GPU advantage |
|---|---|---|---|---|
| Default | 19.1 fps, 53 ms | 4.5 fps, 239 ms | 4.1 fps, 264 ms | 4.2x |
| Fast (`--no-dino --flip-every 5`) | 30.9 fps, 23 ms | 6.8 fps, 113 ms | 5.8 fps, 135 ms | 4.5x |

Whole application on the sample clip (decoding, overlay and writing the mp4 included):

| Settings | GPU | CPU, all threads | CPU, 4 threads | GPU advantage |
|---|---|---|---|---|
| Default | 11.4 fps | 4.1 fps | 3.1 fps | 2.8x |
| "Live webcam" row above | 15.8 fps | 8.7 fps | 6.9 fps | 1.8x |
| "Slow laptop" row above | 19.5 fps | 12.7 fps | 10.3 fps | 1.5x |

Where the time goes at the default settings (mean milliseconds per frame, pipeline benchmark):

| Stage | GPU | CPU |
|---|---|---|
| Detector, including the mirror pass | 23 | 156 |
| Trust features (DINOv2 distance) and danger | 22 | 49 |
| Weather model | 4 | 16 |
| Enhancement (runs on the CPU in both cases) | 4 | 4 |

Memory in that benchmark: 439 MB of video memory and 2.7 GB of RAM on the GPU, 1.5 GB of RAM on the CPU.

The detector is what the GPU buys: it is about seven times slower on the CPU and takes two thirds of the CPU frame
time. The GPU's lead shrinks in the full application and with the lighter settings, because video decoding, the
overlay, mp4 writing and enhancement run on the CPU either way.

The scores do not depend on the device. At the default settings, on the 120 sample frames, the weather label and
fog level were identical on every frame, the detection count and the quadrant on 119 of 120, danger differed by
0.0001 on average and trust by 0.007 (0.08 at most). Choosing the CPU costs speed only; the score changes described
next come from the lighter settings, not from the CPU.

The CPU benchmark files are `results/core/benchmark_cpu.json` and `benchmark_cpu_fast.json`. The GPU figures were
re-measured on the same day for a fair comparison; the 13 October benchmark (`benchmark.json`,
`benchmark_fast.json`) recorded 20.6 and 34.8 fps.

**What the lighter settings cost.** Measured on the sample clip against the default settings, both on CPU:

| Change | Time saved | Effect |
|---|---|---|
| `--weather-every 15 --flip-every 5` | part of the mirror pass | almost none: same quadrant on 93% of frames |
| `--no-dino` | about 50 ms per frame | trust reads about 0.13 higher on average; frame ranking mostly kept (correlation 0.92) |
| `--imgsz 480` | roughly a third of detection time | fewer small or distant objects: 0.68 people per frame against 0.80 |
| the whole "live webcam" row together | more than half the time per frame | trust averages 0.58 against 0.42; same quadrant on 67% of frames |
| `--no-enhance` | about 20 ms per frame | gives up the pedestrian-recall gain at night and in dense fog |

The trust model was fitted at the default settings. With the lighter settings, read trust as a relative signal
within one run, not as the number the experiments report. When the trust value itself matters, process a recorded
video at the default settings and accept 3 to 4 fps: a one-minute clip at 30 fps takes about 8 minutes, and
`--stride 3` cuts that to a third.

## Datasets (for the experiments only; the app needs none of them)

All extracted directly under the project root. See `PROJECT_GUIDE.md` section 5 for layout, quirks and roles.
BDD100K (images + the two label JSONs), ACDC (images + detection package), Cityscapes (clean images, Foggy
Cityscapes-DBF, gtFine), DAWN. RainCityscapes is on disk but used only by the weather classifier.

## Running the experiments

```powershell
python src_core\run_experiments.py            # strata -> 3 detector sweeps -> choice -> synthetic + enhancement -> trust -> analysis
```

About 1 to 2 hours on the RTX 5060. Every step is resumable and documented in `src_core/README.md`. Results and
figures land in `results/core/`. The weather-model experiments are in `src_v4/README.md`.

## Measured results (13 October 2026, full tables in `results/core/RESULTS.md`)

* Detector chosen by adverse-weather pedestrian recall on identical frames: YOLO26m (0.443) over YOLOv8m (0.413) and YOLO11m (0.409).
* Trust model, trained on clear day only, beats the confidence-only baseline in all 21 held-out strata: AUROC 0.73-0.76 on the
  same camera in unseen weather, 0.64-0.66 on the ACDC camera, 0.73-0.74 on Cityscapes fog. Acting on the trusted half of
  clear-day frames cuts the failure rate from 36.8% to 19.7%.
* Danger gap is positive in every stratum and largest at night (BDD100K 0.09, ACDC 0.10; 36-46% of night frames underestimated
  by more than 0.1); it grows monotonically with fog density on identical Cityscapes scenes. Weight sensitivity: Spearman >= 0.954.
* Enhancement: +5 to +7 points of pedestrian recall at night, +4 in dense fog, neutral in rain and snow, no confidence inflation.
* Runtime at 720p: 20.6 fps with everything on (p95 71 ms), 34.8 fps in fast mode; GPU peak 439 MB; no memory growth.

## Tests

```powershell
python -m pytest tests -q                 # 39 fast tests (matching, failure labels, enhancement, features, danger, trust, loaders, app modes with a fake pipeline, GUI commands)
python -m pytest tests -q --run-slow      # + real-model integration test
python src_core\bench.py --frames 300     # latency / throughput / memory on this machine -> results/core/benchmark.json
```

## Health checks and troubleshooting

| Symptom | Cause and fix |
|---|---|
| `CUDA is not available` at start | Wrong torch build. Reinstall from the cu128 index (see Installation). |
| `WinError 1455` / `OpenBLAS ... memory allocation failed` | Windows commit memory exhausted. Close other programs; pass `--workers 0` to the training scripts. |
| `cannot open camera 0` | Another app holds the webcam, or Windows camera privacy settings block desktop apps. Try `--device-index 1`. |
| Webcam shows `fog` indoors | The model was trained on driving footage only; indoor scenes are out of its domain. Expected. |
| Downloads stall | Hugging Face Xet backend; `set HF_HUB_DISABLE_XET=1`. GitHub (YOLO weights) is simply slow on this link. |
| `trust: n/a` | No trust model yet. Run the experiments (or `src_core\trust.py train`). |
| Video writer error | Output folder not writable or codec missing; the app uses `mp4v`. |

## Security and privacy

The application is a local, offline program: it reads a video file or the local camera and writes files you name.
There is no network service, no account, no database and no stored credentials. The only network use is the
one-time download of public model weights. Camera frames are never written unless you pass `--output`/`--jsonl`.
Dataset images under the project root are never modified.

## Known limitations

* Rain severity is not available on real rain (reported as `unrated`); fog level is.
* The weather model is strong on driving footage (99.7% ACDC, 96.4% BDD100K) and weaker on arbitrary web images
  (74% on DAWN).
* The detector is frozen; preprocessing can only recover part of the weather-induced loss.
* Experiments mix camera shift and weather shift in the ACDC columns; the Cityscapes clear-vs-fog strata isolate
  the weather effect.
* Single images only: no temporal evidence beyond the per-frame flip-consistency.

See `PROJECT_GUIDE.md` sections 8 and 13 for the methods and the full list.
