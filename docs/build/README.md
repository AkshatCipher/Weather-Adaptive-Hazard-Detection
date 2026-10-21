# Rebuilding the deck and the report

Both documents are generated from the measured results in `results/` by two Node scripts (no manual editing):

| script | output | library |
|---|---|---|
| `build_deck.js` | `docs/Weather_Adaptive_Hazard_Detection.pptx` (21 slides) | `pptxgenjs` |
| `build_report.js` | `docs/Weather_Adaptive_Hazard_Detection_Report.docx` | `docx` |

```powershell
npm install pptxgenjs docx            # once, in this folder
node build_deck.js                    # needs PPTX_SKILL pointing at a folder with apply_theme.js (theme colours); optional
node build_report.js
```

The report's table of contents is a Word field: open the `.docx` in Word, press F9 (or accept the "update fields"
prompt), then export to PDF. Figures are read from `results/core/figures/`, `results/core/trust/` and
`results/weather_v4/`, so re-running the experiments and then these scripts refreshes every number.
