const pptxgen = require("pptxgenjs");
const path = require("path");
const { applyTheme } = require(process.env.PPTX_SKILL + "/scripts/apply_theme.js");

const ROOT = "D:/Projects/Weather analysed object detection";
const FIG = ROOT + "/results/core/figures";
const OUT = ROOT + "/docs/Weather_Adaptive_Hazard_Detection.pptx";

const THEME = {
  name: "Fog and Amber",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: { dk1: "0F1B2D", lt1: "FFFFFF", dk2: "1F3A5F", lt2: "E9EEF4", accent1: "F2A541", accent2: "2F6FB3", accent3: "C7702A",
            accent4: "6C8EAD", accent5: "3E7C59", accent6: "D64545", hlink: "2F6FB3", folHlink: "6C8EAD" },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625 in
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.author = "Akshat";
pres.title = "Confidence-Aware Weather-Adaptive Hazard Detection";
const C = pres.SchemeColor;

// ------------------------------------------------------------------ layouts
pres.defineSlideMaster({
  title: "DARK_TITLE", background: { color: THEME.colors.dk1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.5, w: 8.8, h: 1.6, fontSize: 38, bold: true, color: C.background1, valign: "bottom", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 3.25, w: 8.8, h: 1.6, fontSize: 18, color: C.accent5, margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "SECTION", background: { color: THEME.colors.dk2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 2.0, w: 8.8, h: 1.2, fontSize: 36, bold: true, color: C.background1, margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 3.25, w: 8.8, h: 1.0, fontSize: 16, color: C.background2, margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT", background: { color: THEME.colors.lt1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.35, w: 9.0, h: 0.75, fontSize: 28, bold: true, color: C.text1, valign: "middle", margin: 0 }, text: "" } },
    { text: { text: "Weather-Adaptive Hazard Detection", options: { x: 0.5, y: 5.2, w: 5, h: 0.3, fontSize: 9, color: C.accent4, margin: 0 } } },
  ],
  slideNumber: { x: 9.1, y: 5.2, w: 0.5, h: 0.3, fontSize: 9, color: C.accent4 },
});

const chartFrame = {
  catAxisLabelColor: THEME.colors.dk2, valAxisLabelColor: THEME.colors.dk2, catAxisLabelFontSize: 10, valAxisLabelFontSize: 10,
  catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt", dataLabelFontSize: 9, dataLabelColor: THEME.colors.dk1,
  valGridLine: { color: THEME.colors.lt2, size: 0.75 }, catGridLine: { style: "none" }, showValue: true, dataLabelPosition: "outEnd",
};

const sec = (t) => pres.addSection({ title: t });
const content = (title, section) => { const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section }); s.addText(title, { placeholder: "title" }); return s; };
const bullets = (s, items, o) => s.addText(items.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < items.length - 1, paraSpaceAfter: 6 } })),
  Object.assign({ fontSize: 14, color: C.text1, valign: "top", isTextBox: true, margin: 0 }, o));
const stat = (s, x, y, w, big, label, color) => {
  s.addText(big, { x, y, w, h: 0.9, fontSize: 40, bold: true, color, align: "center", isTextBox: true, margin: 0, objectName: "stat " + label });
  s.addText(label, { x, y: y + 0.9, w, h: 0.7, fontSize: 12, color: C.text2, align: "center", valign: "top", isTextBox: true, margin: 0 });
};
const card = (s, x, y, w, h, head, body, fill) => {
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h, fill: { color: fill || THEME.colors.lt2 }, line: { color: fill || THEME.colors.lt2 }, rectRadius: 0.08, objectName: "card " + head });
  s.addText(head, { x: x + 0.15, y: y + 0.08, w: w - 0.3, h: 0.4, fontSize: 14, bold: true, color: C.text2, isTextBox: true, margin: 0 });
  s.addText(body, { x: x + 0.15, y: y + 0.5, w: w - 0.3, h: h - 0.6, fontSize: 11.5, color: C.text1, valign: "top", isTextBox: true, margin: 0 });
};

// ================================================================== 1 title
sec("Opening");
let s = pres.addSlide({ masterName: "DARK_TITLE", sectionTitle: "Opening" });
s.addText("Confidence-Aware Weather-Adaptive Hazard Detection for Monocular Driving Video", { placeholder: "title" });
s.addText([{ text: "Separating perceptual trust from scene danger under adverse weather", options: { breakLine: true } },
           { text: "Final-year B.Tech project, Robotic Perception and Computer Vision. Akshat, October 2026.", options: { fontSize: 13, color: C.accent4 } }], { placeholder: "body" });
s.addNotes("One idea: a perception system must know when not to believe itself. Two scores per frame: trust and danger.");

// ================================================================== 2 problem
s = content("Detectors are confidently wrong exactly where driving is most dangerous", "Opening");
stat(s, 0.5, 1.4, 2.9, "45.7 to 38.7", "mAP50 of a frozen YOLO on the same 800 scenes, clear to dense fog", C.accent6);
stat(s, 3.55, 1.4, 2.9, "46%", "of ACDC night frames where danger is underestimated by more than 0.1", C.accent6);
stat(s, 6.6, 1.4, 2.9, "0.54", "AUROC of detection confidence alone as a failure predictor at night: near chance", C.accent6);
bullets(s, ["A downstream planner cannot tell a reliable frame from an unreliable one from confidence alone",
            "Modern detectors are miscalibrated, and more so under distribution shift such as weather",
            "An apparently empty road in dense fog looks safe precisely because perception may be failing"], { x: 0.5, y: 3.3, w: 9.0, h: 1.7 });
s.addNotes("All three numbers are measured on this project's own strata; they motivate the two-score design.");

// ================================================================== 3 two scores
s = content("Two separate scores, because their worst combination is invisible to one", "Opening");
const qx = 0.7, qy = 1.35, qw = 2.1, qh = 1.65;
const quad = [["high trust, high danger", "act carefully: perception is reliable and the scene is hazardous", THEME.colors.lt2, 1, 0],
              ["high trust, low apparent danger", "the normal case", THEME.colors.lt2, 0, 0],
              ["low trust, high danger", "slow down and verify", THEME.colors.lt2, 1, 1],
              ["low trust, low apparent danger", "the hidden case: the scene looks safe because the detector cannot see", THEME.colors.accent1, 0, 1]];
quad.forEach(([h, b, f, col, row]) => card(s, qx + col * (qw + 0.1), qy + row * (qh + 0.1), qw, qh, h, b, f));
s.addText("danger from detections", { x: qx, y: qy + 2 * qh + 0.25, w: 2 * qw + 0.1, h: 0.3, fontSize: 10, color: C.text2, align: "center", isTextBox: true, margin: 0 });
s.addText("trust", { x: qx - 0.55, y: qy, w: 0.45, h: 2 * qh + 0.1, fontSize: 10, color: C.text2, align: "center", valign: "middle", isTextBox: true, margin: 0 });
bullets(s, ["Trust: can the detector's output be believed on this frame? Predicted at runtime from the perception process itself, without ground truth",
            "Danger: given what was detected, how hazardous is the scene? Vulnerable road users weigh most",
            "Trust is validated as a failure predictor; danger is validated by computing the same formula on detections and on annotations",
            "The two branches are parallel, never serial: danger does not consume trust"], { x: 5.3, y: 1.35, w: 4.2, h: 3.6 });

// ================================================================== 4 scope
s = content("Research question and what was deliberately left out", "Opening");
card(s, 0.5, 1.3, 4.4, 3.7, "Research question",
  "Can a lightweight introspection layer, trained only on clear-weather data, predict per-frame detector failure across unseen adverse weather? " +
  "And does the perception system systematically underestimate scene danger in adverse weather, measured by the gap between danger computed on detector outputs and on ground-truth annotations?");
card(s, 5.1, 1.3, 4.4, 3.7, "Excluded, with the reason",
  "Near-miss prediction: no dataset used has such labels. Time-to-collision: needs metric depth, which one camera cannot give. Depth as a pipeline module: its only consumer was TTC. " +
  "Risk fusion and decision rules: nothing to validate them against. Training the detector: the study is about perception reliability. A sandstorm class: one small web dataset is its only source and would teach the dataset, not the weather.");

// ================================================================== 5 pipeline
sec("Method");
s = pres.addSlide({ masterName: "SECTION", sectionTitle: "Method" });
s.addText("Method", { placeholder: "title" });
s.addText("Frozen models everywhere except a weather classifier and a small gradient-boosted trust model", { placeholder: "body" });

s = content("The pipeline: one frame in, weather, detections, trust, danger and a quadrant out", "Method");
const steps = [["Weather + fog level", "v4 ensemble: DINOv2 + ConvNeXt"], ["Adaptive enhancement", "luminance-only recipes, ON or OFF"], ["Frozen detector", "YOLO26m, chosen by test"],
               ["Flip-consistency", "stability under mirroring"], ["Trust", "XGBoost, 5 feature families"], ["Danger", "weighted hazard formula"]];
steps.forEach(([h, b], i) => {
  const x = 0.5 + i * 1.52;
  s.addShape(pres.ShapeType.roundRect, { x, y: 1.6, w: 1.4, h: 1.5, fill: { color: i === 4 || i === 5 ? THEME.colors.dk2 : THEME.colors.lt2 }, line: { color: THEME.colors.lt2 }, rectRadius: 0.08, objectName: "step " + h });
  s.addText(h, { x: x + 0.08, y: 1.65, w: 1.24, h: 0.6, fontSize: 11.5, bold: true, color: i >= 4 ? C.background1 : C.text2, isTextBox: true, margin: 0 });
  s.addText(b, { x: x + 0.08, y: 2.25, w: 1.24, h: 0.8, fontSize: 9.5, color: i >= 4 ? C.background2 : C.text1, valign: "top", isTextBox: true, margin: 0 });
  if (i < steps.length - 1) s.addShape(pres.ShapeType.rightArrow, { x: x + 1.4, y: 2.2, w: 0.12, h: 0.25, fill: { color: THEME.colors.accent4 }, line: { color: THEME.colors.accent4 }, objectName: "arrow " + i });
});
s.addShape(pres.ShapeType.line, { x: 0.5, y: 3.35, w: 7.5, h: 0, line: { color: THEME.colors.accent1, width: 1.5, dashType: "dash" }, objectName: "raw frame bypass" });
s.addText("raw-frame bypass: image-quality features for trust are computed before enhancement, because enhancement inflates contrast and sharpness",
  { x: 0.5, y: 3.42, w: 9.0, h: 0.4, fontSize: 10.5, color: C.accent3, isTextBox: true, margin: 0 });
bullets(s, ["Every result table is stratified by the datasets' own weather labels, never by the classifier's output",
            "Every experiment runs with enhancement ON and OFF: restoration tuned for the eye often fails to help a detector",
            "Tracking is replaced by flip-consistency because the data are single frames"], { x: 0.5, y: 3.95, w: 9.0, h: 1.2, fontSize: 12.5 });

// ================================================================== 6 data
s = content("Data: four cameras, five conditions, 12,024 evaluation frames with boxes", "Method");
s.addTable([
  [{ text: "Stratum", options: { bold: true, color: THEME.colors.lt1, fill: { color: THEME.colors.dk2 } } }, { text: "Frames", options: { bold: true, color: THEME.colors.lt1, fill: { color: THEME.colors.dk2 } } }, { text: "Camera vs trust training", options: { bold: true, color: THEME.colors.lt1, fill: { color: THEME.colors.dk2 } } }, { text: "Purpose", options: { bold: true, color: THEME.colors.lt1, fill: { color: THEME.colors.dk2 } } }],
  ["BDD100K clear day (train)", "3,000", "same", "trust-model training set, kNN reference"],
  ["BDD100K clear, night, rain, snow (val)", "1,500 / 1,500 / 396 / 422", "same", "held-out same-camera weather shift"],
  ["ACDC fog, night, rain, snow", "500 each", "different (GoPro)", "real adverse weather"],
  ["Cityscapes clear + 3 fog levels", "800 scenes x 4", "different", "identical scenes: camera baseline plus the pure weather effect"],
  ["Synthetic fog, frost, motion blur x 3", "200 each", "same", "controlled severity sweep"],
], { x: 0.5, y: 1.3, w: 9.0, colW: [2.9, 1.9, 1.6, 2.6], fontSize: 10.5, color: THEME.colors.dk1, border: { type: "solid", color: THEME.colors.lt2, pt: 0.75 }, fill: { color: THEME.colors.lt1 }, rowH: 0.42 });
bullets(s, ["Weather classifier trained on ACDC, the full BDD100K (54,822 images), Cityscapes clean, Foggy Cityscapes and RainCityscapes, plus fog and rain rendered onto clear frames of every camera; DAWN as an external test",
            "Failure label per frame: F1 below 0.5 or any missed pedestrian. Boxes under 12 px ignored. Operating confidence 0.25"], { x: 0.5, y: 4.0, w: 9.0, h: 1.1, fontSize: 12 });

// ================================================================== 7 weather model story
sec("Weather recognition");
s = content("Weather model: four versions, one shortcut found and removed on the way", "Weather recognition");
s.addTable([
  [{ text: "Version", options: { bold: true, color: THEME.colors.lt1, fill: { color: THEME.colors.dk2 } } }, { text: "ACDC test", options: { bold: true, color: THEME.colors.lt1, fill: { color: THEME.colors.dk2 } } }, { text: "Clear Cityscapes called clear", options: { bold: true, color: THEME.colors.lt1, fill: { color: THEME.colors.dk2 } } }, { text: "Dense fog called fog", options: { bold: true, color: THEME.colors.lt1, fill: { color: THEME.colors.dk2 } } }, { text: "What changed", options: { bold: true, color: THEME.colors.lt1, fill: { color: THEME.colors.dk2 } } }],
  ["v1 MobileNetV3", "98.75%", "99.4%", "21%", "ACDC + BDD100K subset: fails on an unseen camera"],
  ["v2 without clean frames", "98.65%", "3.4%", "100%", "learned the Cityscapes camera, not the fog"],
  ["v2 with clean frames", "98.95%", "99.8%", "100%", "shortcut removed by the clear twins of every scene"],
  ["v3 three heads", "99.48%", "99.6%", "100%", "fog and rain levels, weather rendered on all cameras"],
  [{ text: "v4 ensemble (final)", options: { bold: true } }, { text: "99.72%", options: { bold: true } }, { text: "99.6%", options: { bold: true } }, { text: "100%", options: { bold: true } }, "full BDD100K, DINOv2 + ConvNeXt, mirrored averaging"],
  ["CLIP zero-shot", "96.6%", "96.2%", "94%", "no training; wins only on web images (DAWN 82.7% vs 74.3%)"],
], { x: 0.5, y: 1.3, w: 9.0, colW: [1.9, 1.1, 1.9, 1.5, 2.6], fontSize: 10.5, color: THEME.colors.dk1, border: { type: "solid", color: THEME.colors.lt2, pt: 0.75 }, rowH: 0.4 });
s.addText("The 100% row was the warning: confidence was flat across fog levels and higher than on real fog. Sixty clear frames of that camera proved it: 59 were called fog.",
  { x: 0.5, y: 4.3, w: 9.0, h: 0.7, fontSize: 12.5, italic: true, color: C.accent3, isTextBox: true, margin: 0 });

// ================================================================== 8 weather results
s = content("v4 generalises: 99.7% in-domain, about 94% on a camera it never saw", "Weather recognition");
s.addImage({ path: ROOT + "/results/weather_v4/confusion_condition_all_real.png", x: 0.5, y: 1.25, w: 4.45, h: 3.8, objectName: "confusion matrix of v4 on all real test images" });
stat(s, 5.3, 1.3, 2.0, "96.4%", "BDD100K held-out, 7,875 images", C.accent2);
stat(s, 7.4, 1.3, 2.0, "93.9%", "leave-one-camera-out mean", C.accent2);
bullets(s, ["Trained on two cameras, tested on the third, for every camera: the honest generalisation number",
            "11 errors in 4,000 ACDC frames; the remaining confusion is rain against snow",
            "Weather probabilities never stratify results: they only drive enhancement and the demo"], { x: 5.3, y: 3.05, w: 4.2, h: 2.0, fontSize: 12 });

// ================================================================== 9 fog level
s = content("Fog density from the frame itself, validated on identical scenes at three known levels", "Weather recognition");
s.addImage({ path: ROOT + "/results/weather_v4/confusion_fog_level_cityscapes_test.png", x: 0.5, y: 1.25, w: 4.3, h: 3.55, objectName: "fog level confusion matrix" });
stat(s, 5.2, 1.3, 2.1, "97.85%", "exact fog level on unseen cities", C.accent2);
stat(s, 7.4, 1.3, 2.1, "99.9%", "within one level", C.accent2);
bullets(s, ["Light, medium, dense follow Foggy Cityscapes beta 0.005, 0.01, 0.02: visibility about 600, 300 and 150 m",
            "Severity labels existed for one camera, so fog was rendered onto clear frames of every camera with the scattering model and a depth network, calibrated against real fog of the same scene: pixel error 10 against 37 for doing nothing",
            "Rain severity does not transfer to real rain and is reported as unrated, never invented"], { x: 5.2, y: 3.05, w: 4.3, h: 2.0, fontSize: 11.5 });

// ================================================================== 10 detector choice
sec("Detection under weather");
s = content("Three detector generations on identical frames: YOLO26m chosen by adverse-weather recall", "Detection under weather");
s.addChart(pres.ChartType.bar, [
  { name: "adverse pedestrian recall", labels: ["YOLOv8m", "YOLO11m", "YOLO26m"], values: [0.413, 0.409, 0.443] },
  { name: "adverse precision", labels: ["YOLOv8m", "YOLO11m", "YOLO26m"], values: [0.681, 0.714, 0.688] },
  { name: "adverse mAP50", labels: ["YOLOv8m", "YOLO11m", "YOLO26m"], values: [0.379, 0.385, 0.409] },
], Object.assign({ x: 0.5, y: 1.25, w: 5.4, h: 3.8, barDir: "col", barGrouping: "clustered", chartColors: [THEME.colors.accent1, THEME.colors.accent4, THEME.colors.accent2],
  showLegend: true, legendPos: "b", legendFontSize: 10, legendFontFace: "+mn-lt", legendColor: THEME.colors.dk2, valAxisMinVal: 0, valAxisMaxVal: 0.8, dataLabelFormatCode: "0.00",
  showTitle: true, title: "Mean over night, rain, snow and fog strata of every camera", titleFontSize: 11, titleColor: THEME.colors.dk2, titleFontFace: "+mn-lt" }, chartFrame));
bullets(s, ["Rule fixed before the run: best adverse pedestrian recall among models within five precision points of the best",
            "YOLO26m also drops least from clear to adverse weather: 3.4 points against 3.7 and 4.6",
            "Its NMS-free head leaves one threshold to tune",
            "COCO rank order said little: the choice had to be measured under weather"], { x: 6.1, y: 1.3, w: 3.4, h: 3.8, fontSize: 12 });

// ================================================================== 11 detection vs fog / severity
s = content("Same scenes, more fog: detection falls steadily, and danger is underestimated more", "Detection under weather");
s.addChart(pres.ChartType.line, [
  { name: "mAP50", labels: ["clear", "light fog", "medium fog", "dense fog"], values: [0.457, 0.440, 0.425, 0.387] },
  { name: "pedestrian recall", labels: ["clear", "light fog", "medium fog", "dense fog"], values: [0.461, 0.450, 0.433, 0.398] },
], Object.assign({}, chartFrame, { x: 0.5, y: 1.25, w: 4.5, h: 3.3, chartColors: [THEME.colors.accent2, THEME.colors.accent6], lineSize: 2.5, lineDataSymbolSize: 7,
  showLegend: true, legendPos: "b", legendFontSize: 10, legendFontFace: "+mn-lt", legendColor: THEME.colors.dk2, valAxisMinVal: 0.3, valAxisMaxVal: 0.5, showValue: false,
  showTitle: true, title: "Cityscapes, 800 identical scenes: mAP50 0.457 to 0.387, pedestrian recall 0.461 to 0.398", titleFontSize: 10, titleColor: THEME.colors.dk2, titleFontFace: "+mn-lt" }));
s.addChart(pres.ChartType.line, [
  { name: "fog", labels: ["clear", "sev 1", "sev 3", "sev 5"], values: [0.475, 0.477, 0.453, 0.447] },
  { name: "frost", labels: ["clear", "sev 1", "sev 3", "sev 5"], values: [0.475, 0.447, 0.294, 0.275] },
  { name: "motion blur", labels: ["clear", "sev 1", "sev 3", "sev 5"], values: [0.475, 0.448, 0.264, 0.144] },
], Object.assign({}, chartFrame, { x: 5.1, y: 1.25, w: 4.4, h: 3.3, chartColors: [THEME.colors.accent4, THEME.colors.accent2, THEME.colors.accent6], lineSize: 2.5, lineDataSymbolSize: 7,
  showLegend: true, legendPos: "b", legendFontSize: 10, legendFontFace: "+mn-lt", legendColor: THEME.colors.dk2, valAxisMinVal: 0.1, valAxisMaxVal: 0.5, showValue: false,
  showTitle: true, title: "Synthetic corruptions on BDD100K clear frames: mAP50 0.475 clear, 0.447 fog, 0.275 frost, 0.144 blur at severity 5", titleFontSize: 10, titleColor: THEME.colors.dk2, titleFontFace: "+mn-lt" }));
s.addText("The clear Cityscapes row is the camera-only baseline; everything above it is the weather effect alone, with identical ground truth on all four rows.",
  { x: 0.5, y: 4.65, w: 9.0, h: 0.5, fontSize: 11.5, italic: true, color: C.accent3, isTextBox: true, margin: 0 });

// ================================================================== 12 trust
sec("Trust");
s = content("Trust, trained on clear day only, beats confidence in all 21 unseen strata", "Trust");
s.addImage({ path: ROOT + "/results/core/trust/trust_auroc.png", x: 0.5, y: 1.25, w: 6.0, h: 2.63, objectName: "trust AUROC per stratum" });
bullets(s, ["XGBoost on 30 features in five families: confidence statistics, flip-consistency, DINOv2 distance to clear-day frames, raw-frame quality, weather probabilities",
            "AUROC 0.73 to 0.76 on the same camera in unseen weather; 0.64 to 0.66 on the ACDC camera; 0.73 to 0.74 on Cityscapes fog",
            "Ablation: dropping the confidence family costs most (0.739 to 0.690); the weather probabilities add nothing"], { x: 6.7, y: 1.3, w: 2.8, h: 3.8, fontSize: 11 });
s.addText("Top features: number of detected persons, person flip-consistency, class entropy, overall flip-consistency, maximum confidence",
  { x: 0.5, y: 4.05, w: 6.0, h: 0.9, fontSize: 11.5, color: C.text2, isTextBox: true, margin: 0 });

// ================================================================== 13 risk coverage
s = content("What trust buys a planner: act on the trusted frames and the failure rate falls", "Trust");
s.addImage({ path: ROOT + "/results/core/trust/risk_coverage.png", x: 0.5, y: 1.25, w: 5.5, h: 3.5, objectName: "risk coverage curves" });
s.addText("36.8% to 19.7%", { x: 6.3, y: 1.3, w: 3.2, h: 0.7, fontSize: 28, bold: true, color: C.accent2, align: "center", isTextBox: true, margin: 0, objectName: "stat clear" });
s.addText("clear-day failure rate: all frames, then only the trusted half", { x: 6.3, y: 2.0, w: 3.2, h: 0.6, fontSize: 12, color: C.text2, align: "center", valign: "top", isTextBox: true, margin: 0 });
s.addText("57.1% to 40.9%", { x: 6.3, y: 3.0, w: 3.2, h: 0.7, fontSize: 28, bold: true, color: C.accent2, align: "center", isTextBox: true, margin: 0, objectName: "stat night" });
s.addText("the same at night on BDD100K", { x: 6.3, y: 3.7, w: 3.2, h: 0.6, fontSize: 12, color: C.text2, align: "center", valign: "top", isTextBox: true, margin: 0 });
s.addNotes("Risk-coverage is the operational metric: the x axis is how many frames the robot acts on, the y axis the residual failure rate.");

// ================================================================== 14 danger gap
sec("Danger");
s = content("Perception underestimates danger everywhere, most at night, more as fog thickens", "Danger");
s.addChart(pres.ChartType.bar, [
  { name: "mean gap R_true - R_est", labels: ["BDD clear", "BDD night", "BDD rain", "BDD snow", "ACDC fog", "ACDC night", "ACDC rain", "ACDC snow", "CS clear", "CS light fog", "CS medium fog", "CS dense fog"],
    values: [0.021, 0.091, 0.031, 0.022, 0.014, 0.104, 0.030, 0.025, 0.019, 0.024, 0.029, 0.042] },
], Object.assign({ x: 0.5, y: 1.25, w: 6.2, h: 3.7, barDir: "col", chartColors: [THEME.colors.accent1], showLegend: false, valAxisMinVal: 0, valAxisMaxVal: 0.12, dataLabelFormatCode: "0.000",
  showTitle: true, title: "Same formula on detections and on annotations; positive = danger underestimated", titleFontSize: 11, titleColor: THEME.colors.dk2, titleFontFace: "+mn-lt",
  catAxisLabelFontSize: 8 }, chartFrame));
bullets(s, ["Night: 36% of BDD100K frames and 46% of ACDC frames underestimated by more than 0.1, because missed pedestrians remove the highest-weight terms",
            "The gap grows monotonically with fog density on identical scenes and with synthetic severity",
            "Weights are hand-set and declared: perturbing each by 50% keeps the scene ranking at Spearman 0.954 or better"], { x: 6.9, y: 1.3, w: 2.6, h: 3.8, fontSize: 11 });

// ================================================================== 15 quadrant
s = content("The quadrant makes the hidden corner visible", "Danger");
s.addImage({ path: FIG + "/quadrant.png", x: 0.5, y: 1.25, w: 9.0, h: 1.91, objectName: "trust against danger per condition" });
s.addTable([
  [{ text: "ground-truth weather", options: { bold: true, color: THEME.colors.lt1, fill: { color: THEME.colors.dk2 } } }, { text: "frames", options: { bold: true, color: THEME.colors.lt1, fill: { color: THEME.colors.dk2 } } }, { text: "low trust, low apparent danger", options: { bold: true, color: THEME.colors.lt1, fill: { color: THEME.colors.dk2 } } }, { text: "share", options: { bold: true, color: THEME.colors.lt1, fill: { color: THEME.colors.dk2 } } }],
  ["clear", "4,100", "235", "5.7%"], ["night", "2,006", "363", "18.1%"], ["fog", "2,900", "98", "3.4%"], ["rain", "896", "106", "11.8%"], ["snow", "922", "37", "4.0%"],
], { x: 0.5, y: 3.35, w: 5.4, colW: [1.7, 1.0, 1.9, 0.8], fontSize: 10.5, color: THEME.colors.dk1, border: { type: "solid", color: THEME.colors.lt2, pt: 0.75 }, rowH: 0.27 });
bullets(s, ["Orange points are frames where the detector actually failed; they concentrate in the low-trust half",
            "At night nearly one frame in five sits in the corner a fused score cannot see"], { x: 6.1, y: 3.4, w: 3.4, h: 1.6, fontSize: 11.5 });

// ================================================================== 16 enhancement
sec("Enhancement");
s = content("Enhancement is a tested hypothesis: it helps at night and in dense fog, nowhere else", "Enhancement");
s.addChart(pres.ChartType.bar, [
  { name: "change in pedestrian recall, ON minus OFF", labels: ["BDD night", "ACDC night", "BDD rain", "ACDC rain", "BDD snow", "ACDC snow", "ACDC fog", "CS light fog", "CS medium fog", "CS dense fog"],
    values: [0.065, 0.054, 0.007, 0.030, 0.000, 0.009, 0.015, 0.001, 0.020, 0.042] },
], Object.assign({ x: 0.5, y: 1.25, w: 6.2, h: 3.7, barDir: "col", chartColors: [THEME.colors.accent5], showLegend: false, valAxisMinVal: 0, valAxisMaxVal: 0.08, dataLabelFormatCode: "+0.000",
  showTitle: true, title: "Luminance-only recipes keyed on the weather model's output; clear frames untouched", titleFontSize: 11, titleColor: THEME.colors.dk2, titleFontFace: "+mn-lt",
  catAxisLabelFontSize: 8 }, chartFrame));
bullets(s, ["Night: adaptive gamma, CLAHE, bilateral. Fog: dark-channel dehazing scaled by the fog level",
            "No confidence inflation: true-positive confidence moves by at most 0.012, so the trust layer is not fooled",
            "Rain and snow stay within noise, as predicted: real rain is wet road and spray, not streaks",
            "A frozen detector limits what preprocessing can recover"], { x: 6.9, y: 1.3, w: 2.6, h: 3.8, fontSize: 11 });

// ================================================================== 17 app
sec("Application");
s = content("The application: a video file or the webcam, in real time, with a desktop interface", "Application");
s.addImage({ path: FIG + "/demo_frame.jpg", x: 0.5, y: 1.25, w: 5.6, h: 3.15, objectName: "annotated frame from the running application" });
stat(s, 6.4, 1.25, 1.5, "20.6", "fps at 720p, everything on", C.accent2);
stat(s, 8.0, 1.25, 1.5, "34.8", "fps, fast preset", C.accent2);
bullets(s, ["Overlay: weather and fog level, enhancement state, detections, trust and danger bars, quadrant, and a red warning in the hidden corner",
            "Tkinter interface: choose camera or file, detector, enhancement, feature families, strides, outputs",
            "Per-frame CSV and JSONL; graceful stop so the output video is finalised"], { x: 6.4, y: 2.95, w: 3.1, h: 2.2, fontSize: 10.5 });
s.addText("41 automated tests; p95 latency 71 ms; GPU peak 439 MB; no memory growth over 300 frames", { x: 0.5, y: 4.5, w: 5.6, h: 0.5, fontSize: 11, color: C.text2, isTextBox: true, margin: 0 });

// ================================================================== 18 limits
sec("Closing");
s = content("Limits stated plainly", "Closing");
const lim = [["Camera and weather shift are mixed in the ACDC columns", "the Cityscapes clear-against-fog design separates them"],
             ["Rain severity is unavailable on real rain", "no dataset labels it; the output says unrated"],
             ["Real fog severity cannot be scored", "validated on synthetic fog over real scenes and on rendered fog"],
             ["BDD100K weather tags are noisy", "a ceiling below 100% for any model"],
             ["Single images, single seeds", "no temporal evidence; differences under 0.01 are noise"],
             ["Trust transfers less to a new camera", "AUROC 0.64 to 0.66 on ACDC against 0.73 to 0.76 on the training camera"]];
lim.forEach(([h, b], i) => card(s, 0.5 + (i % 3) * 3.05, 1.3 + Math.floor(i / 3) * 1.85, 2.9, 1.7, h, b));

// ================================================================== 19 conclusion
s = content("Conclusion", "Closing");
bullets(s, ["A detector's own confidence is a weak failure predictor under weather; a small introspection layer trained on clear weather alone predicts failure better in every unseen condition",
            "Perception underestimates scene danger exactly where driving is hardest, and the two-score readout exposes the frames a fused score would call safe",
            "Enhancement is worth it only where measured: night and dense fog",
            "The weather model reached 99.7% in-domain and about 94% on unseen cameras once a camera shortcut was found and removed",
            "Everything runs on one laptop in real time, with a reproducible, tested pipeline"], { x: 0.5, y: 1.3, w: 5.7, h: 3.8, fontSize: 13 });
card(s, 6.5, 1.3, 3.0, 3.8, "Future work",
  "Multi-seed repetition and confidence intervals. Temporal trust over video. Per-condition detector thresholds. Real rain-severity labels. A detector fine-tuned on degraded images as an upper bound. Field test on the webcam mounted in a car.");

// ================================================================== 20 references
s = content("References", "Closing");
bullets(s, ["Daftry, Zeng, Bagnell, Hebert. Introspective perception: learning to predict failures in vision systems. IROS 2016",
            "Rabiee, Biswas. IVOA: introspective vision for obstacle avoidance. IROS 2019",
            "Guo, Pleiss, Sun, Weinberger. On calibration of modern neural networks. ICML 2017",
            "Pei, Huang, Zou, Lu, Wang. Does haze removal help CNN-based image classification? ECCV 2018",
            "Hendrycks, Dietterich. Benchmarking neural network robustness to common corruptions. ICLR 2019",
            "Sakaridis, Dai, Van Gool. Semantic foggy scene understanding with synthetic data. IJCV 2018; ACDC, ICCV 2021",
            "Yu et al. BDD100K. CVPR 2020. Cordts et al. Cityscapes. CVPR 2016. Kenk, Hassaballah. DAWN. 2020",
            "Oquab et al. DINOv2. TMLR 2024. Liu et al. ConvNeXt. CVPR 2022. Yang et al. Depth Anything V2. NeurIPS 2024",
            "Radford et al. CLIP. ICML 2021. He, Sun, Tang. Dark channel prior. CVPR 2009. Ultralytics YOLO (v8, 11, 26)"], { x: 0.5, y: 1.3, w: 9.0, h: 3.8, fontSize: 11.5 });

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("written", OUT);
})();
