const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, ShadingType,
        ImageRun, PageBreak, TableOfContents, LevelFormat, BorderStyle, Footer, PageNumber, TabStopType } = require("docx");

const ROOT = "D:/Projects/Weather analysed object detection";
const FIG = ROOT + "/results/core/figures";
const OUT = ROOT + "/docs/Weather_Adaptive_Hazard_Detection_Report.docx";
const NAVY = "1F3A5F", AMBER = "C7702A", GREY = "555555";
const BODY = 22; // half-points = 11 pt

const p = (text, opts = {}) => new Paragraph({ spacing: { after: 120, line: 300 }, alignment: AlignmentType.JUSTIFIED, ...opts.para,
  children: [new TextRun({ text, size: BODY, font: "Calibri", ...opts.run })] });
const runs = (parts, opts = {}) => new Paragraph({ spacing: { after: 120, line: 300 }, alignment: AlignmentType.JUSTIFIED, ...opts,
  children: parts.map(x => typeof x === "string" ? new TextRun({ text: x, size: BODY, font: "Calibri" }) : new TextRun({ size: BODY, font: "Calibri", ...x })) });
const h1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, spacing: { before: 0, after: 200 }, children: [new TextRun({ text: t })] });
const h2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 }, children: [new TextRun({ text: t })] });
const h3 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_3, spacing: { before: 160, after: 80 }, children: [new TextRun({ text: t })] });
const bullet = (t) => new Paragraph({ numbering: { reference: "bullets", level: 0 }, spacing: { after: 60, line: 280 }, children: [new TextRun({ text: t, size: BODY, font: "Calibri" })] });
const caption = (t) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 240 }, keepNext: false, children: [new TextRun({ text: t, size: 19, italics: true, font: "Calibri", color: GREY })] });
const figure = (file, w, h, cap) => [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 0 }, keepNext: true,
  children: [new ImageRun({ type: file.endsWith(".jpg") ? "jpg" : "png", data: fs.readFileSync(file), transformation: { width: w, height: h } })] }), caption(cap)];
const cell = (t, o = {}) => new TableCell({ width: { size: o.w, type: WidthType.DXA }, shading: o.head ? { type: ShadingType.CLEAR, fill: NAVY, color: NAVY } : (o.shade ? { type: ShadingType.CLEAR, fill: "EEF2F7", color: "EEF2F7" } : undefined),
  margins: { top: 60, bottom: 60, left: 90, right: 90 },
  children: [new Paragraph({ spacing: { after: 0 }, alignment: o.center ? AlignmentType.CENTER : AlignmentType.LEFT,
    children: [new TextRun({ text: String(t), size: 18, font: "Calibri", bold: !!o.head || !!o.bold, color: o.head ? "FFFFFF" : "000000" })] })] });
const table = (header, rows, widths, cap) => {
  const total = widths.reduce((a, b) => a + b, 0);
  const t = new Table({ width: { size: total, type: WidthType.DXA }, columnWidths: widths, alignment: AlignmentType.CENTER,
    rows: [new TableRow({ tableHeader: true, children: header.map((x, i) => cell(x, { w: widths[i], head: true })) }),
           ...rows.map((r, ri) => new TableRow({ children: r.map((x, i) => cell(x, { w: widths[i], center: i > 0, shade: ri % 2 === 1 })) }))] });
  return [caption(cap), t, new Paragraph({ spacing: { after: 200 }, children: [] })];
};

const FIGS = [
  ["Figure 1", "Pipeline of the proposed system (Methodology)"],
  ["Figure 2", "Confusion matrix of the v4 weather model on all 16,085 real test images"],
  ["Figure 3", "Fog-level confusion matrix on real Foggy Cityscapes frames of unseen cities"],
  ["Figure 4", "AUROC of failure prediction per stratum: trust model against the confidence-only baseline"],
  ["Figure 5", "Risk-coverage curves per stratum"],
  ["Figure 6", "Mean danger gap R_true minus R_est per stratum"],
  ["Figure 7", "Trust against danger per ground-truth condition (quadrant plot)"],
  ["Figure 8", "Detector failure rate and trust AUROC against severity"],
  ["Figure 9", "Pedestrian recall with enhancement ON against OFF per stratum"],
  ["Figure 10", "An annotated frame from the running application"],
];
const TABLES = [
  ["Table 1", "Datasets and their roles"], ["Table 2", "Evaluation strata of the core experiments"], ["Table 3", "Weather-model versions on identical real test images"],
  ["Table 4", "Three detector generations on identical frames"], ["Table 5", "Detection per stratum, YOLO26m, enhancement off"],
  ["Table 6", "Trust model: AUROC and risk-coverage per stratum"], ["Table 7", "Danger gap per stratum"], ["Table 8", "Enhancement ON minus OFF"],
  ["Table 9", "Runtime performance"], ["Table 10", "Automated tests"],
];

const children = [];
// ---------------------------------------------------------------- title page
children.push(
  new Paragraph({ spacing: { before: 2400, after: 200 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Confidence-Aware Weather-Adaptive Hazard Detection for Autonomous Driving Using Monocular Video", bold: true, size: 40, font: "Cambria", color: NAVY })] }),
  new Paragraph({ spacing: { after: 800 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Separating Perceptual Trust from Scene Danger Under Adverse Weather", size: 28, italics: true, font: "Cambria", color: AMBER })] }),
  ...["Project Report", "Robotic Perception, with the computer-vision component serving the Computer Vision course", "B.Tech Computer Science and Engineering, specialisation AI and Robotics", "Single-member project: Akshat", "Chennai, October 2026"].map(t =>
    new Paragraph({ spacing: { after: 160 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: t, size: 24, font: "Calibri" })] })),
);
// ---------------------------------------------------------------- abstract
children.push(h1("Abstract"),
  p("Object detectors used in driving perception report high confidence even when they fail, and they fail most often in rain, fog and at night. A planner that cannot tell a reliable frame from an unreliable one cannot act safely regardless of benchmark accuracy. This project builds and evaluates a monocular driving-video perception pipeline that answers two questions separately for every frame: how far the detector's output can be trusted (Trust), and how hazardous the detected scene is (Danger). Trust is predicted at runtime, without ground truth, by a gradient-boosted model over meta-features of the perception process: detection-confidence statistics, stability under image mirroring, distance in a self-supervised feature space to clear-weather data, no-reference image quality computed on the raw frame, and the output of a weather classifier. Danger is a normalised weighted hazard formula; it is validated by computing the same formula on detector outputs and on ground-truth annotations and measuring the gap."),
  p("All heavy models are frozen. The only trained components are the weather classifier, which recognises clear, fog, night, rain and snow and estimates fog density, and the trust model, which is trained on clear-day frames only so that transfer to unseen weather is the experiment. Evaluation uses 12,024 labelled frames from BDD100K, ACDC and Cityscapes, stratified by the datasets' own weather labels, plus 1,800 synthetic corruptions. Three detector generations were compared under weather on identical frames and YOLO26m was selected by adverse-weather pedestrian recall. The weather classifier reaches 99.7% on ACDC and about 94% on a camera it never saw, after a camera shortcut was detected and removed. The trust model beats the confidence-only baseline in every one of 21 held-out strata (AUROC 0.73 to 0.76 on the training camera under unseen weather) and halves the failure rate when the system acts on the trusted half of frames. The danger gap is positive in every stratum, largest at night, and grows monotonically with fog density on identical scenes. Weather-adaptive enhancement raises pedestrian recall by 5 to 7 points at night and 4 points in dense fog without inflating confidence, and is neutral in rain and snow. The complete system runs at 20.6 frames per second at 720p on a laptop GPU and ships as a desktop application with a video-file mode and a live webcam mode."),
);
// ---------------------------------------------------------------- TOC, lists
children.push(h1("Table of Contents"), new TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-3" }),
  h1("List of Figures and Tables"), h2("Figures"),
  ...FIGS.map(([a, b]) => new Paragraph({ spacing: { after: 60 }, tabStops: [{ type: TabStopType.LEFT, position: 1400 }], children: [new TextRun({ text: a + "\t" + b, size: BODY, font: "Calibri" })] })),
  h2("Tables"),
  ...TABLES.map(([a, b]) => new Paragraph({ spacing: { after: 60 }, tabStops: [{ type: TabStopType.LEFT, position: 1400 }], children: [new TextRun({ text: a + "\t" + b, size: BODY, font: "Calibri" })] })));

// ---------------------------------------------------------------- 1 introduction
children.push(h1("1. Introduction"), h2("1.1 Motivation"),
  p("Modern convolutional and transformer detectors have made object detection in clear daylight almost routine, yet the conditions under which driving is most dangerous, rain, fog, snow and night, are exactly the conditions in which these detectors degrade. Worse, they degrade silently: the softmax confidence a detector attaches to its output is a poor estimate of its probability of being correct, and the miscalibration grows under distribution shift (Guo et al., 2017). A downstream planner receives detections it cannot audit."),
  p("Robotic perception has long recognised that a robot must assess the reliability of its own sensing at runtime, an idea known as introspective perception (Daftry et al., 2016; Rabiee and Biswas, 2019). A robot that knows when not to believe its perception can slow down, request help or hand control to a human; a robot that does not know this is unsafe regardless of its benchmark score. This project applies that idea to weather-degraded driving perception and adds a second, separate question about the scene itself."),
  h2("1.2 Problem statement"),
  p("A single fused risk number conflates two different things: how hazardous the scene is and how reliable the perception that observed it is. Their most dangerous combination is invisible to a fused score. An apparently empty road in dense fog is low apparent danger with low trust: the scene looks safe precisely because the detector may not be seeing the pedestrian in it. The system therefore outputs two scores per frame."),
  bullet("Trust: given the current frame, how much should the detector's output be believed? Estimated at runtime, without ground truth, from meta-features of the perception process."),
  bullet("Danger: given what is detected, how hazardous is the scene? A normalised weighted combination of hazard types present, their image positions and sizes, and the weather severity."),
  h2("1.3 Research question"),
  p("Can a lightweight introspection layer, trained only on clear-weather data, predict per-frame detector failure at runtime across unseen adverse weather conditions; and does the perception system systematically underestimate scene danger in adverse weather, as measured by the gap between danger computed on detector outputs and danger computed on ground-truth annotations?"),
  h2("1.4 Scope and contributions"),
  p("Everything in the pipeline is frozen except two small components, the weather classifier and the trust model. Near-miss prediction, time-to-collision, depth estimation as a pipeline module, risk fusion and decision rules, and any training of the detector are excluded by design: the first two need labels or metric depth that a single camera cannot provide, the others cannot be validated against anything. The contributions are:"),
  bullet("A two-axis perception readout, trust against danger, with both axes validated against ground truth: trust as a failure predictor, danger by the dual computation R_est against R_true."),
  bullet("A weather classifier that recognises five conditions and estimates fog density, trained so that it does not learn the camera, with the generalisation measured by leave-one-camera-out evaluation."),
  bullet("A controlled comparison of three detector generations under weather on identical frames, and a tested, not assumed, weather-adaptive enhancement stage."),
  bullet("A complete, tested, real-time application with a video-file mode and a live webcam mode and a desktop interface."),
  h2("1.5 Organisation of the report"),
  p("Section 2 surveys the literature the design rests on. Section 3 describes the data, the pipeline, each component and the evaluation protocol. Section 4 reports and discusses the results. Section 5 concludes and lists the limits and future work."),
);
// ---------------------------------------------------------------- 2 literature
children.push(h1("2. Literature Survey"), h2("2.1 Introspective perception and failure prediction"),
  p("Daftry et al. (2016) introduced introspective perception: a learned model that predicts, from features of the perception process itself, whether the perception output will be wrong, and showed it on a micro aerial vehicle. Rabiee and Biswas (2019) applied the idea to obstacle avoidance (IVOA), predicting the failure of a stereo obstacle detector from image patches and using the prediction to decide when to trust it. Both works are robotics-first: the output is a signal a planner consumes. This project adopts the same framing with a frozen detector and a gradient-boosted introspector over hand-designed meta-features, trained on one condition and tested on others."),
  h2("2.2 Calibration of modern networks"),
  p("Guo et al. (2017) showed that modern deep networks are systematically over-confident and that the miscalibration worsens under distribution shift; temperature scaling repairs it only in-domain. This is the reason raw detection confidence cannot serve as the trust signal, and the reason the confidence-only baseline is reported next to every trust result."),
  h2("2.3 Robustness benchmarks and synthetic corruptions"),
  p("Hendrycks and Dietterich (2019) proposed benchmarking classifier robustness with common corruptions, including fog, frost and motion blur at five severities. The imagecorruptions implementation of that protocol provides the controlled severity sweep used here, applied to clear-day driving frames so that the only variable is the corruption."),
  h2("2.4 Adverse-weather driving datasets"),
  p("BDD100K (Yu et al., 2020) ships 100,000 dashcam images with per-image weather and time-of-day tags and 2D boxes, which supplies both the clear-day training set and same-camera night, rain and snow strata. ACDC (Sakaridis et al., 2021) provides real fog, night, rain and snow frames with a clear reference frame of every scene and, in its detection package, boxes for the adverse frames. Cityscapes (Cordts et al., 2016) with Foggy Cityscapes-DBF (Sakaridis et al., 2018) gives the same 3,475 scenes clear and at three physically defined fog densities, with instance masks from which boxes are derived; this paired design is the only one in which the weather effect on detection can be separated from the camera. DAWN (Kenk and Hassaballah, 2020) contributes real fog, rain and snow web images from unknown cameras as an external test."),
  h2("2.5 Fog modelling and density estimation"),
  p("Fog follows Koschmieder's atmospheric scattering model, in which the observed intensity is a blend of the scene radiance and the atmospheric light with a transmission that decays exponentially with distance. He et al. (2009) exploit this in the dark-channel prior for dehazing, which is also used here for the atmospheric-light estimate and the fog enhancement recipe. Sakaridis et al. (2018) rendered fog onto Cityscapes with this model and trained a fog-density estimator on the clear frames plus three beta levels, applying it to real fog. The same idea is used in this project to obtain fog-severity labels on every camera: fog is rendered onto clear frames using depth from Depth Anything V2 (Yang et al., 2024), and the renderer is calibrated against the real foggy frame of the same scene."),
  h2("2.6 Does enhancement help detection?"),
  p("Pei et al. (2018) asked whether haze removal helps CNN-based classification and found that restoration tuned for human viewing often does not help, and can hurt, a downstream recognition network. A more recent training-recipe study of adverse-weather segmentation reaches the same conclusion for restoration preprocessing. Enhancement is therefore treated in this project as a hypothesis to test, with every experiment run with enhancement on and off, and the confidence of true and false detections tracked to catch enhancement that inflates confidence without improving correctness."),
  h2("2.7 Backbones and detectors"),
  p("DINOv2 (Oquab et al., 2024) provides self-supervised visual features that transfer across domains; its class token and mean patch token form the weather classifier's backbone and the feature-space distance used by the trust model. ConvNeXt (Liu et al., 2022) is the second ensemble member. CLIP (Radford et al., 2021) is the zero-shot baseline. The Ultralytics YOLO family (v8, 11 and 26) supplies the frozen detectors; YOLO26 removes non-maximum suppression and the distribution-focal-loss head and adds a small-object-aware training assignment, which made it a candidate worth testing under fog."),
);
// ---------------------------------------------------------------- 3 methodology
children.push(h1("3. Methodology"), h2("3.1 System overview"),
  p("Figure 1 shows the pipeline. A frame enters the weather classifier, which outputs the condition and, for fog, the density level. The frame is enhanced by a recipe keyed on that output, or passed through unchanged when enhancement is off or the weather is clear. A frozen YOLO detector produces boxes. A second detector pass on the mirrored frame measures stability. The trust branch computes its features, with image-quality features taken from the raw frame before enhancement, and a gradient-boosted model turns them into a trust score. The danger branch computes the hazard formula on the detections. Trust and danger are parallel branches combined only at the readout, where the quadrant is formed."),
  ...figure(FIG + "/pipeline.png", 600, 300, "Figure 1. Pipeline of the proposed system. The dashed path is the raw-frame bypass."),
  h2("3.2 Data"),
  p("Table 1 lists the datasets. All are public; BDD100K, ACDC and Cityscapes are used with their official annotations. Weather conditions are always taken from the datasets' own tags, never from the classifier, so that classifier errors cannot contaminate an experimental stratum."),
  ...table(["Dataset", "Images used", "Boxes", "Role"], [
    ["BDD100K (full)", "70,000 train + 10,000 val", "2D boxes, weather and time tags", "Clear-day training set for trust; same-camera night, rain, snow test strata; weather-model training"],
    ["ACDC", "4,006 adverse + 4,006 clear references", "COCO boxes for adverse train and val", "Real fog, night, rain, snow; 500 labelled frames per condition"],
    ["Cityscapes clean + Foggy-DBF", "3,475 scenes x 4", "gtFine instance masks to boxes", "Identical scenes clear and at three fog levels"],
    ["RainCityscapes", "10,620", "none used", "Rain-intensity labels for the weather model only"],
    ["DAWN", "704 + 323 sandstorm", "vehicle boxes, unused", "External weather test from unknown cameras"],
  ], [1700, 2300, 2300, 3060], "Table 1. Datasets and their roles."),
  p("Table 2 lists the evaluation strata of the core experiments: 12,024 real frames with boxes, drawn with a fixed seed, plus 1,800 synthetic corruptions. The 800 Cityscapes scenes appear four times with identical ground truth, so the clear row is a camera-only baseline and the rise from it is the weather effect alone. Detection labels in COCO classes are mapped to a seven-class vocabulary: person (including riders), car, truck, bus, bike, motor and traffic light."),
  ...table(["Stratum", "Frames", "Camera relative to trust training", "Purpose"], [
    ["bdd_train_clear", "3,000", "same", "trust training; kNN reference"], ["bdd_val_clear / night", "1,500 / 1,500", "same", "held-out clear and night"],
    ["bdd_val_rain / snow", "396 / 422", "same", "held-out rain and snow"], ["acdc_fog / night / rain / snow", "500 each", "different", "real adverse weather"],
    ["cs_clear, cs_fog light / medium / dense", "800 x 4", "different", "paired fog severity"], ["syn fog / frost / motion blur x {1, 3, 5}", "200 each", "same", "controlled severity"],
  ], [2900, 1500, 2300, 2660], "Table 2. Evaluation strata of the core experiments."),
  h2("3.3 Weather classifier"),
  p("The classifier has one backbone and three heads: condition (clear, fog, night, rain, snow), fog level (none, light, medium, dense, tied to Foggy Cityscapes beta 0.005, 0.01, 0.02, or visibility of about 600, 300 and 150 m) and rain level. It went through four versions. Version 1, a MobileNetV3 on ACDC and the labelled BDD100K subset, scored 98.75% on ACDC but recognised dense Foggy Cityscapes fog in only 21% of frames. Version 2 added Foggy and Rain Cityscapes and, trained without clean Cityscapes frames, scored 100% on every Cityscapes row with confidence flat across fog levels; this was diagnosed as a camera shortcut and proven by showing the model 60 clear frames of that camera, of which it called 59 fog. Adding the clean frames removed it. Version 3 added the severity heads and rendered fog and rain onto clear frames of all cameras, with a leave-one-camera-out benchmark of four recipes. Version 4, the final model, used the full BDD100K (54,822 training images), an ensemble of a DINOv2 ViT-S/14 with its last two blocks tuned and a fully tuned ConvNeXt-Tiny, mirrored-image averaging, and a fog renderer calibrated on all three betas with a bias penalty."),
  p("Splits follow the datasets: ACDC's official splits, Cityscapes split by city with one city list shared by the clean, foggy and rainy variants so that every rendering of a scene stays in one split, BDD100K's validation labels held out as the test set with 5% of training videos as validation, and DAWN never trained on. Training samples per scene rather than per image, because RainCityscapes has 202 training scenes rendered 36 ways. Augmentation is geometric and camera-agnostic only: random resized crops, flips, colour-cast, resolution and JPEG jitter; brightness and contrast are never altered because they are the fog and night cues."),
  h2("3.4 Detector and detector choice"),
  p("The detector is frozen and COCO-pretrained. YOLOv8m, YOLO11m and YOLO26m were run over identical frames with one fixed confidence threshold each, detections stored down to confidence 0.05 so that thresholds can be re-applied, and compared by a rule fixed before the run: best pedestrian recall over the adverse strata among models whose precision is within five points of the best, with the smallest drop from clear to adverse as the tie-break. Everything downstream uses the chosen model only, because confidence behaves differently across detectors."),
  h2("3.5 Failure labels and trust features"),
  p("Per frame, detections at the operating threshold 0.25 are matched greedily and one-to-one to ground-truth boxes of the same class at IoU 0.5; boxes under 12 pixels high are ignored. A frame is a failure when its F1 is below 0.5 or any pedestrian is missed. The missed-pedestrian condition is the safety-relevant one and is reported separately as well."),
  p("Five feature families are computed per frame: (a) confidence statistics (count, mean, maximum, minimum, spread, fraction below 0.5 and above 0.8, mean box area, class entropy, number of small boxes, number of persons); (b) flip-consistency (Dice overlap between the detections on the frame and on its mirror image, confidence agreement of matched pairs, count difference, person-only Dice), which replaces temporal persistence because the data are single frames; (c) feature-space distance (cosine distance from the frame's DINOv2 embedding to its five nearest clear-day training frames, the minimum, and the distance to the mean); (d) raw-frame image quality (Laplacian variance, RMS contrast, mean brightness, dark-channel haze, saturation, edge density), computed before enhancement; (e) the weather classifier's probabilities and fog level."),
  h2("3.6 Trust model"),
  p("An XGBoost classifier (400 trees, depth 4, class-weighted) is trained to predict failure from the 30 features on the 3,000 clear-day BDD100K frames only. Trust is one minus the predicted failure probability. It is evaluated on every other stratum by the AUROC of failure prediction, with the mean detection confidence as the baseline, and by risk-coverage curves: the residual failure rate when the system acts only on the most-trusted fraction of frames. A leave-one-family-out ablation measures the contribution of each feature family."),
  h2("3.7 Danger score"),
  p("Each detected or annotated object contributes a class weight (person 1.0, bike and motor 0.9, truck and bus 0.6, car 0.5, traffic light 0.1) times a relevance term that grows with box size, lowness in the frame and centrality. The object term saturates as one minus exp(-3 x sum) and is combined 70:30 with a weather-severity term (clear 0, rain 0.4, night 0.5, snow 0.5, fog 0.5 to 0.9 by level). The same formula is computed on the detections (R_est) and on the annotations (R_true), with the same weather term on both sides so that the gap measures detection distortion only. Weight sensitivity is tested by perturbing each class weight by 50% and measuring the Spearman correlation and high, medium, low tercile agreement of the frame ranking."),
  h2("3.8 Enhancement"),
  p("Recipes work on luminance only and create no halos: nothing for clear; CLAHE for light fog; dark-channel dehazing with guided-filter refinement, a transmission floor and a sky guard for medium and dense fog, followed by CLAHE and, for dense fog, a bilateral denoise; adaptive gamma towards a mean of 0.45 with CLAHE and a bilateral filter for night; CLAHE for rain; gamma above one on over-bright frames with CLAHE for snow. Every experiment runs with enhancement off and on, and the mean confidence of true and false positives is tracked."),
  h2("3.9 Evaluation metrics"),
  p("Detection: VOC-style AP50 per class and mAP50, precision, recall and pedestrian recall at the operating threshold, per stratum. Trust: AUROC and risk-coverage. Danger: mean gap, median, 90th percentile and the fraction of frames underestimated by more than 0.1. Weather model: accuracy, macro-F1, confusion matrices, fog-level exact and within-one-level accuracy, leave-one-camera-out accuracy. Runtime: sustained frames per second, latency percentiles, GPU memory and process memory over a 300-frame run."),
  h2("3.10 Implementation"),
  p("Python 3.12, PyTorch 2.11 with CUDA 12.8, Ultralytics 8.4, XGBoost 3.4, OpenCV 5.0, timm and scikit-learn on an ASUS TUF F16 laptop with an RTX 5060 (8 GB). The core package holds 13 modules and 41 automated tests. The application runs on a video file or a webcam, draws the overlay, writes an annotated video, a per-frame CSV and optionally a JSONL with every detection, and is driven by a Tkinter desktop interface that exposes the detector, enhancement, feature families, strides and outputs."),
);
// ---------------------------------------------------------------- 4 results
children.push(h1("4. Results and Discussion"), h2("4.1 Weather recognition"),
  ...table(["Version", "ACDC test", "BDD100K test (7,875)", "DAWN", "Fog level (unseen cities)"], [
    ["v2 retrained", "98.95%", "94.5%", "69.2%", "n/a"], ["v3", "99.48%", "95.4%", "74.0%", "95.0%"],
    ["v4 (final)", "99.72%", "96.4%", "74.3%", "97.85%"], ["CLIP zero-shot", "96.6%", "89.0%", "82.7%", "n/a"],
  ], [1900, 1700, 2200, 1500, 2060], "Table 3. Weather-model versions on identical real test images."),
  p("Table 3 and Figure 2 summarise the final weather model. v4 makes 11 errors in 4,000 ACDC frames, and its remaining confusion is rain against snow. On BDD100K it is capped by noisy tags: wet roads are tagged rainy and snow on the ground under a clear sky is tagged snowy. CLIP, with no training, is the better model only on DAWN's web imagery, which resembles its own pre-training data; on driving footage v4 leads by 3 to 7 points and additionally provides the fog level. The leave-one-camera-out benchmark gives the honest generalisation figure: a model that never saw a camera scores about 94% on it, against 99.7% in-domain. Figure 3 shows the fog-level confusion on real Foggy Cityscapes frames of unseen cities: 97.85% exact, 99.9% within one level, with errors almost entirely between neighbouring levels. The rain-level head does not transfer to real rain, which shows wet roads and spray rather than streaks, and is reported as unrated rather than invented."),
  ...figure(ROOT + "/results/weather_v4/confusion_condition_all_real.png", 380, 324, "Figure 2. Confusion matrix of the v4 weather model on all 16,085 real test images."),
  ...figure(ROOT + "/results/weather_v4/confusion_fog_level_cityscapes_test.png", 380, 312, "Figure 3. Fog-level confusion matrix on real Foggy Cityscapes frames of unseen cities (n = 2,000)."),
  h2("4.2 Detector choice"),
  ...table(["Adverse strata", "YOLO26m", "YOLO11m", "YOLOv8m"], [
    ["Pedestrian recall", "0.443", "0.409", "0.413"], ["Precision", "0.688", "0.714", "0.681"], ["mAP50", "0.409", "0.385", "0.379"],
    ["Pedestrian recall, clear strata", "0.477", "0.446", "0.459"], ["Drop clear to adverse", "0.034", "0.037", "0.046"],
  ], [3300, 2000, 2000, 2060], "Table 4. Three detector generations on identical frames, enhancement off."),
  p("YOLO26m wins on the pre-registered rule and also degrades least under weather. The COCO ranking, which places the three models within three points of each other in clear everyday images, said little about their behaviour in fog and at night; the measured gap in adverse pedestrian recall is 3 to 3.4 points. The NMS-free head also leaves a single threshold to tune."),
  h2("4.3 Detection under weather"),
  ...table(["Stratum", "mAP50", "Pedestrian recall", "Precision", "Frames with a missed pedestrian"], [
    ["bdd_val_clear", "0.475", "0.493", "0.808", "0.286"], ["bdd_val_night", "0.335", "0.352", "0.707", "0.182"], ["bdd_val_rain", "0.493", "0.468", "0.803", "0.283"], ["bdd_val_snow", "0.441", "0.542", "0.800", "0.296"],
    ["acdc_fog", "0.545", "0.559", "0.613", "0.148"], ["acdc_night", "0.244", "0.322", "0.553", "0.547"], ["acdc_rain", "0.355", "0.349", "0.572", "0.278"], ["acdc_snow", "0.428", "0.553", "0.592", "0.418"],
    ["cs_clear", "0.457", "0.461", "0.741", "0.671"], ["cs_fog_light", "0.440", "0.450", "0.741", "0.676"], ["cs_fog_medium", "0.425", "0.433", "0.744", "0.682"], ["cs_fog_dense", "0.387", "0.398", "0.752", "0.705"],
  ], [2200, 1400, 2000, 1500, 2260], "Table 5. Detection per stratum, YOLO26m, enhancement off."),
  p("Night is the hardest real condition: ACDC night mAP50 is 0.244 and 55% of its frames miss a pedestrian. On the paired Cityscapes scenes, where the ground truth is identical in all four rows, mAP50 falls from 0.457 clear to 0.387 at dense fog and pedestrian recall from 0.461 to 0.398: a pure weather effect of seven points with no camera change. Cityscapes' high missed-pedestrian rates even in clear weather come from its dense annotation of small and occluded people; that row is the camera baseline. Under synthetic corruptions mAP50 falls from 0.475 to 0.447 (fog 5), 0.275 (frost 5) and 0.144 (motion blur 5), confirming that the frozen detector's degradation is graded by severity (Figure 8)."),
  h2("4.4 Trust"),
  ...table(["Stratum", "Failure rate", "AUROC trust", "AUROC conf. only", "fail@70", "fail@50"], [
    ["bdd_val_clear", "0.368", "0.761", "0.654", "0.245", "0.197"], ["bdd_val_night", "0.571", "0.730", "0.651", "0.470", "0.409"], ["bdd_val_rain", "0.359", "0.750", "0.592", "0.235", "0.207"], ["bdd_val_snow", "0.370", "0.729", "0.619", "0.264", "0.227"],
    ["acdc_fog", "0.316", "0.644", "0.603", "0.257", "0.228"], ["acdc_night", "0.721", "0.637", "0.544", "0.678", "0.652"], ["acdc_rain", "0.498", "0.663", "0.612", "0.431", "0.380"], ["acdc_snow", "0.564", "0.656", "0.605", "0.509", "0.444"],
    ["cs_clear", "0.700", "0.731", "0.648", "0.607", "0.545"], ["cs_fog_dense", "0.741", "0.744", "0.676", "0.664", "0.598"], ["syn_fog_5", "0.465", "0.761", "0.711", "0.314", "0.260"], ["syn_frost_5", "0.600", "0.732", "0.637", "0.486", "0.420"], ["syn_motion_blur_5", "0.815", "0.684", "0.569", "0.793", "0.730"],
  ], [2100, 1300, 1500, 1800, 1300, 1360], "Table 6. Trust model trained on clear day only: AUROC of failure prediction and residual failure rate at 70% and 50% coverage."),
  ...figure(ROOT + "/results/core/trust/trust_auroc.png", 560, 245, "Figure 4. AUROC of failure prediction per stratum: trust model against the confidence-only baseline."),
  p("The trust model beats the confidence-only baseline in every one of the 21 held-out strata (Figure 4). On the training camera under weather it never saw, AUROC is 0.73 to 0.76; on the ACDC camera 0.64 to 0.66; on Cityscapes fog 0.73 to 0.74 and rising slightly with density. The confidence baseline is near chance at night (0.54), which is the empirical form of the calibration argument in Section 2.2. The drop on ACDC shows that camera shift and weather shift combine; the Cityscapes rows, where the camera is also new but the fog is controlled, suggest the camera accounts for most of it. Figure 5 shows the operational value: acting on the trusted half of clear-day frames cuts the failure rate from 36.8% to 19.7%, and at night on BDD100K from 57.1% to 40.9%. The ablation gives pooled AUROC 0.739 for the full model, 0.690 without the confidence family, 0.727 without quality, 0.731 without flip-consistency, 0.729 without the DINOv2 distance, and 0.741 without the weather probabilities, which therefore add nothing. The most important single features are the number of detected persons, person flip-consistency, class entropy, overall flip-consistency and maximum confidence."),
  ...figure(ROOT + "/results/core/trust/risk_coverage.png", 480, 306, "Figure 5. Risk-coverage curves per stratum: residual failure rate against the fraction of frames acted on."),
  h2("4.5 Danger gap"),
  ...table(["Stratum", "R_true", "R_est", "Mean gap", "Underestimated by > 0.1"], [
    ["bdd_val_clear", "0.618", "0.597", "0.021", "9.1%"], ["bdd_val_night", "0.718", "0.627", "0.091", "35.7%"], ["bdd_val_rain", "0.741", "0.710", "0.031", "11.4%"], ["bdd_val_snow", "0.770", "0.748", "0.022", "9.2%"],
    ["acdc_fog", "0.668", "0.654", "0.014", "12.4%"], ["acdc_night", "0.614", "0.511", "0.104", "46.4%"], ["acdc_rain", "0.561", "0.531", "0.030", "18.4%"], ["acdc_snow", "0.686", "0.661", "0.025", "15.2%"],
    ["cs_clear", "0.641", "0.622", "0.019", "5.9%"], ["cs_fog_light", "0.791", "0.767", "0.024", "8.0%"], ["cs_fog_medium", "0.851", "0.822", "0.029", "9.8%"], ["cs_fog_dense", "0.911", "0.868", "0.042", "13.9%"],
    ["syn_frost_5", "0.614", "0.496", "0.117", "40.0%"], ["syn_motion_blur_5", "0.614", "0.520", "0.094", "39.0%"],
  ], [2300, 1500, 1500, 1700, 2360], "Table 7. Danger gap R_true minus R_est per stratum."),
  ...figure(FIG + "/danger_gap.png", 540, 237, "Figure 6. Mean danger gap per stratum; positive means perception underestimates danger."),
  p("The hypothesis holds. The gap is positive in every stratum, is largest at night, where missed pedestrians remove the highest-weight terms and 36 to 46% of frames are underestimated by more than 0.1, and grows monotonically with fog density on identical scenes and with synthetic severity. Perturbing each class weight by 50% leaves the ranking of 2,000 frames at a Spearman correlation of 0.954 or better and a tercile agreement of 0.875 or better, so the hand-set weights do not drive the conclusion. Figure 7 shows the quadrant plots: failed frames concentrate in the low-trust half, and at night 363 of 2,006 frames (18%) fall in the low-trust, low-apparent-danger corner that a fused score would call safe."),
  ...figure(FIG + "/quadrant.png", 620, 132, "Figure 7. Trust against danger per ground-truth condition; orange points are frames where the detector failed."),
  ...figure(FIG + "/severity_sweep.png", 540, 202, "Figure 8. Detector failure rate (left) and trust AUROC (right) against synthetic and real-scene fog severity."),
  h2("4.6 Enhancement"),
  ...table(["Stratum", "d mAP50", "d pedestrian recall", "d precision", "d confidence of true positives"], [
    ["bdd_val_night", "-0.007", "+0.065", "-0.034", "-0.002"], ["acdc_night", "+0.011", "+0.054", "+0.014", "+0.012"], ["bdd_val_rain", "-0.004", "+0.007", "0.000", "+0.002"], ["acdc_rain", "-0.010", "+0.030", "+0.013", "-0.001"],
    ["bdd_val_snow", "-0.001", "0.000", "+0.003", "+0.002"], ["acdc_snow", "0.000", "+0.009", "+0.002", "+0.004"], ["acdc_fog", "+0.007", "+0.015", "-0.008", "+0.002"],
    ["cs_fog_light", "+0.008", "+0.001", "-0.005", "+0.001"], ["cs_fog_medium", "+0.020", "+0.020", "-0.009", "+0.001"], ["cs_fog_dense", "+0.028", "+0.042", "-0.021", "+0.001"],
  ], [2200, 1500, 2200, 1500, 1960], "Table 8. Enhancement ON minus OFF on identical frames; clear frames are untouched by design."),
  ...figure(FIG + "/enhancement_on_vs_off.png", 540, 237, "Figure 9. Pedestrian recall with enhancement ON against OFF per stratum."),
  p("Enhancement helps where the physics says it should and nowhere else. At night it adds 5 to 7 points of pedestrian recall, at a precision cost of 3 points on BDD100K; in dense fog it adds 4 points of recall and 3 points of mAP50. Rain and snow stay within noise, as predicted from the appearance of real rain. The confidence of true positives changes by at most 0.012 in any stratum, so the enhancement does not fool the detector into unjustified confidence and does not undermine the trust layer. The gains are bounded by the frozen detector: preprocessing recovers part of the loss, not all of it."),
  h2("4.7 Runtime application"),
  ...table(["Configuration, 1280 x 720", "Sustained fps", "Latency p50 / p95 / p99", "GPU peak", "Memory growth, 300 frames"], [
    ["Default: weather every 5 frames, mirror pass every 2, DINOv2 on", "20.6", "47 / 71 / 81 ms", "439 MB", "+0.5 MB"],
    ["Fast: DINOv2 off, mirror pass every 5", "34.8", "19 / 54 / 76 ms", "355 MB", "-2.2 MB"],
    ["Video-file mode with decoding and mp4 encoding", "9.9", "n/a", "n/a", "n/a"], ["Webcam mode with live window", "8.0", "n/a", "n/a", "n/a"],
  ], [3600, 1300, 1900, 1200, 1360], "Table 9. Runtime performance on the RTX 5060 laptop GPU."),
  ...figure(FIG + "/demo_frame.jpg", 520, 293, "Figure 10. An annotated frame from the running application: weather and fog level, enhancement state, trust and danger bars, quadrant and detections."),
  p("Figure 10 shows the application's overlay. On the 120-frame sample clip built from ACDC night, fog, snow and rain frames, the weather of every frame was recognised correctly. On the webcam indoors the model reports fog and high danger, which is expected: a room is outside the driving domain and a person a metre from the camera is a large, central, highest-weight object."),
  ...table(["Suite", "Tests", "What is verified"], [
    ["test_common", "6", "IoU, one-to-one class-aware matching, failure labels, AP50, record round trip"],
    ["test_processing", "14", "enhancement recipes, quality, confidence, flip and weather features, kNN, danger bounds, zero gap, sensitivity"],
    ["test_trust_and_loaders", "6", "Cityscapes masks to boxes, BDD100K mapping, ACDC quirk, XGBoost learning and transfer, CLI outputs"],
    ["test_app", "6", "overlay, CSV, video and camera modes end to end, missing input, real-model pipeline"],
    ["test_gui", "4", "command building, graceful stop, window construction"],
  ], [2200, 900, 6260], "Table 10. Automated tests: 41 pass, including the real-model integration test."),
  h2("4.8 Discussion"),
  p("Three findings carry the project. First, a detector's own confidence is a weak failure predictor under weather, near chance at night, while a small introspection layer trained on clear weather alone predicts failure better in every unseen condition; its most useful signals are how many pedestrians were found, how stable the detections are under mirroring and how spread the confidences are, not the raw confidence level. Second, perception underestimates scene danger exactly where driving is hardest, and the two-score readout makes the frames a fused score would call safe visible. Third, enhancement is worth applying only where it is measured to help, and the measurement must include a confidence check. A methodological finding runs through the weather model: a perfect score was a warning sign, and a model that recognises a camera rather than a weather is only revealed by a counter-case from the same camera."),
  p("Two confounds are stated rather than hidden. Camera shift and weather shift are mixed in the ACDC columns, and the Cityscapes paired design is the one place they are separated. Cityscapes fog is synthetic fog on real scenes; ACDC fog is the real-fog check. Differences below about 0.01 between single-seed runs are noise."),
);
// ---------------------------------------------------------------- 5 conclusion
children.push(h1("5. Conclusion"),
  p("This project set out to give a driving perception system two separate answers per frame, how far its detector can be trusted and how dangerous the observed scene is, and to evaluate both across weather with ground truth. Both were achieved and measured. The trust model, trained on clear-day frames only, outperforms detection confidence as a failure predictor in all 21 held-out strata and halves the failure rate when the system acts only on the trusted half of frames. The danger gap between annotations and detections is positive everywhere, largest at night and monotone in fog density, which is the system underestimating danger exactly when it is most dangerous. The weather classifier reached 99.7% in-domain and about 94% on unseen cameras, with a fog level accurate to 97.85%, after a camera shortcut was found and removed. YOLO26m was chosen over two older generations by adverse-weather pedestrian recall on identical frames, and weather-adaptive enhancement was shown to help at night and in dense fog without inflating confidence. The whole system runs in real time on one laptop and ships as a tested desktop application with a video-file and a webcam mode."),
  h2("5.1 Limitations"),
  bullet("Camera shift and weather shift are mixed in the ACDC strata; only the Cityscapes paired design separates them."),
  bullet("Rain severity is not available on real rain; fog severity is validated on synthetic fog over real scenes and on rendered fog, because no dataset labels real fog density."),
  bullet("BDD100K weather tags are noisy, which caps any model's accuracy there; real fog is scarce (400 ACDC training images)."),
  bullet("Single frames and single seeds: no temporal evidence beyond flip-consistency, and differences under 0.01 are noise."),
  bullet("The detector is frozen, so preprocessing can only recover part of the weather-induced loss."),
  h2("5.2 Future work"),
  bullet("Multi-seed repetition with confidence intervals, and per-condition detector thresholds chosen for equal precision."),
  bullet("Temporal trust over video, using track persistence where video data exist."),
  bullet("A detector fine-tuned on degraded images as an upper bound for what enhancement can recover."),
  bullet("Real rain-severity labels, and a field test with the webcam mounted in a vehicle."),
);
// ---------------------------------------------------------------- references
children.push(h1("References"), ...[
  "Cordts, M., Omran, M., Ramos, S., Rehfeld, T., Enzweiler, M., Benenson, R., Franke, U., Roth, S. and Schiele, B. (2016). The Cityscapes dataset for semantic urban scene understanding. CVPR.",
  "Daftry, S., Zeng, S., Bagnell, J. A. and Hebert, M. (2016). Introspective perception: learning to predict failures in vision systems. IROS.",
  "Guo, C., Pleiss, G., Sun, Y. and Weinberger, K. Q. (2017). On calibration of modern neural networks. ICML.",
  "He, K., Sun, J. and Tang, X. (2009). Single image haze removal using dark channel prior. CVPR.",
  "Hendrycks, D. and Dietterich, T. (2019). Benchmarking neural network robustness to common corruptions and perturbations. ICLR.",
  "Kenk, M. A. and Hassaballah, M. (2020). DAWN: vehicle detection in adverse weather nature dataset. arXiv:2008.05402.",
  "Liu, Z., Mao, H., Wu, C.-Y., Feichtenhofer, C., Darrell, T. and Xie, S. (2022). A ConvNet for the 2020s. CVPR.",
  "Oquab, M. et al. (2024). DINOv2: learning robust visual features without supervision. Transactions on Machine Learning Research.",
  "Pei, Y., Huang, Y., Zou, Q., Lu, Y. and Wang, S. (2018). Does haze removal help CNN-based image classification? ECCV.",
  "Rabiee, S. and Biswas, J. (2019). IVOA: introspective vision for obstacle avoidance. IROS.",
  "Radford, A. et al. (2021). Learning transferable visual models from natural language supervision. ICML.",
  "Sakaridis, C., Dai, D. and Van Gool, L. (2018). Semantic foggy scene understanding with synthetic data. International Journal of Computer Vision.",
  "Sakaridis, C., Dai, D. and Van Gool, L. (2021). ACDC: the Adverse Conditions Dataset with Correspondences for semantic driving scene understanding. ICCV.",
  "Yang, L., Kang, B., Huang, Z., Zhao, Z., Xu, X., Feng, J. and Zhao, H. (2024). Depth Anything V2. NeurIPS.",
  "Yu, F., Chen, H., Wang, X., Xian, W., Chen, Y., Liu, F., Madhavan, V. and Darrell, T. (2020). BDD100K: a diverse driving dataset for heterogeneous multitask learning. CVPR.",
  "Ultralytics (2023-2026). YOLOv8, YOLO11 and YOLO26 documentation and models. https://docs.ultralytics.com",
].map((t, i) => new Paragraph({ spacing: { after: 100, line: 280 }, indent: { left: 500, hanging: 500 }, children: [new TextRun({ text: `[${i + 1}] ${t}`, size: BODY, font: "Calibri" })] })));

const doc = new Document({
  creator: "Akshat", title: "Confidence-Aware Weather-Adaptive Hazard Detection",
  styles: { default: { document: { run: { font: "Calibri", size: BODY } } },
    paragraphStyles: [
      { id: "TOC1", name: "toc 1", basedOn: "Normal", next: "Normal", run: { size: 21, font: "Calibri" }, paragraph: { spacing: { before: 0, after: 30, line: 250 } } },
      { id: "TOC2", name: "toc 2", basedOn: "Normal", next: "Normal", run: { size: 20, font: "Calibri" }, paragraph: { spacing: { before: 0, after: 20, line: 250 }, indent: { left: 300 } } },
      { id: "TOC3", name: "toc 3", basedOn: "Normal", next: "Normal", run: { size: 20, font: "Calibri" }, paragraph: { spacing: { before: 0, after: 20, line: 250 }, indent: { left: 600 } } },
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 32, bold: true, font: "Cambria", color: NAVY }, paragraph: { spacing: { before: 240, after: 200 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 26, bold: true, font: "Cambria", color: NAVY }, paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 23, bold: true, font: "Cambria", color: AMBER }, paragraph: { spacing: { before: 160, after: 80 }, outlineLevel: 2 } },
    ] },
  numbering: { config: [{ reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 300 } } } }] }] },
  features: { updateFields: true },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, font: "Calibri", color: GREY })] })] }) },
    children }],
});
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log("written", OUT); });
