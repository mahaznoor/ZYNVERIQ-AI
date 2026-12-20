# ZYNVERIQ AI · Evidence-based fraud triage
Muhammad Mahaz Noor

A suspicious job offer may arrive as a message, screenshot or letter. The same request to pay an advance fee should be visible across formats. ZYNVERIQ extracts text locally, records the matching phrase and recommends a verification step. It cannot establish identity or certify an offer.

![Synthetic investigation](report.png)

## Engineering decisions
The browser keeps the latest five reports in page memory. It can save a PDF through print, download JSON or export CSV findings. Server rules handle all modes. A separately trained SMS classifier contributes only to text mode. Classification uses local numeric JSON weights. Optional domain checks require opt-in. A small sparse-vector index retrieves original summaries of [FTC phishing guidance](https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams), [job scams](https://consumer.ftc.gov/articles/job-scams) and [recovery steps](https://consumer.ftc.gov/articles/what-do-if-you-were-scammed). Optional Groq ranking selects a trusted topic ID. The answer text and citations are local.

## Evaluation
Training used 4,127 SMS records and evaluation used 1,032. Normalized duplicate records were collapsed before the seed 42 split. The experiment fit the vectorizer on training messages. Five-fold sigmoid calibration refit the entire pipeline in each training fold.

| Classifier | Precision | Recall | F1 | FP | FN | Calibrated Brier |
|---|---:|---:|---:|---:|---:|---:|
| Balanced logistic | .8815 | .9297 | .9049 | 16 | 9 | .01626 |
| Multinomial NB | 1.0000 | .6016 | .7512 | 0 | 51 | — |
| Linear SVM | .9750 | .9141 | .9435 | 3 | 11 | .01087 |

I selected the linear SVM for the local SMS signal because it avoided 13 false alarms at the cost of two additional misses relative to logistic regression. The calibrated SVM also had lower mean squared probability error. Runtime uses the uncalibrated decision boundary. The combined score is a weighted indicator count capped at 100. The evaluation set influenced selection. Similar templates can cross splits. External validation is needed. These results do not measure general fraud detection.

## Measured locally
An earlier backend run passed 22 tests in 23.47 seconds. Six Edge tests passed in 42.1 seconds on the optimized build. Tests used synthetic EML, PNG and scanned PDF files and an isolated API. The browser checks included 390 px overflow, Urdu direction, assistant citations, clear data, export and CSP. Four paired rule checks used one request and one control each in English, Hindi, Arabic and Urdu. They establish only fixture behavior.

One Windows run measured 0.0122 ms mean classifier latency over 1,000 short inputs. Four threads completed 100 local analysis calls in 18.37 ms. The median internal processing time was 0.066 ms. These exclude HTTP. PNG extraction took 6.60 seconds and scanned PDF extraction 7.38 seconds. Sampled worker-tree peaks were 410 and 424 MiB, excluding the API and browser. The 2 GiB Compose limit is a starting point. Test larger inputs and two concurrent workers before sizing production.

![Mobile scanner](mobile.png)

## Operational finding
A model change at the provider can leave the assistant answering locally even when the API key works. A synthetic question spanning three categories exposed this behavior. The replacement model returned a permitted topic, and the application supplied the citation locally. Default browser tests disable external services. An opt-in browser test verifies live Groq selection, citations and the three hostname providers. The synthetic host returned zero VirusTotal malicious votes and six URLhaus records. The report keeps each observation separate because provider scope and timing differ.

The older server OCR matched only English on four synthetic phrases. The hosted browser workers matched all four in one Edge run using the corresponding language packs. Text entry remains the preferred path for the other scripts. See [current evidence](PROJECT_STATUS.md).

## Outstanding work
Conduct manual accessibility testing and assess long-term usage under free quotas. Translate the remaining page copy and obtain independent native-language evaluations. Run a realistic HTTP load test before setting a service-level target.
