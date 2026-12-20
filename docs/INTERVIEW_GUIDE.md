# Interview guide
## Walkthrough
1. Run the API and frontend from README.md. Submit the synthetic phrase “Share your password”. Explain the matching evidence and heuristic score.
2. Generate fixtures with backend/fixtures_browser.py. Upload the scanned PDF. Show OCR confidence and the extracted phrase. Explain why document authenticity remains unknown.
3. Ask how to verify a recruiter. Open the FTC citation. Describe how the optional model receives topic IDs and cannot replace the evidence.
4. Export the report, then clear data. Explain the difference between page memory and user downloads.

## Questions to expect
**Why use SVM?** The held-out SMS comparison reduced false alarms from 16 to 3 while missing two more spam messages. Discuss how different error costs could change the choice.

**Why avoid opening submitted URLs?** Structural analysis requires no outbound navigation. Provider calls use a fixed origin and a validated hostname with consent.

**What fails gracefully?** No SMS artifact disables that signal. Missing provider credentials leave local analysis available. Invalid Groq output falls back to local retrieval. Worker saturation returns an explicit error.

**What would you change at scale?** Isolate extraction in a resource-limited worker pool, use gateway quotas across replicas and measure queue latency, memory peaks and timeouts without storing submissions.

**What has actually shipped?** The [public demo](https://zynveriq-ai.vercel.app) runs on Vercel and Railway. All six modes and the live integrations passed browser checks. Linux CI checked both container profiles.

**How did you detect a silent fallback?** A valid HTTP response from the assistant can come entirely from local retrieval. A synthetic multi-topic question initially led to a provider 404. Checking the model list, selecting a supported model and asserting the returned engine and citation distinguished live ranking from local fallback.

**How would you demonstrate limitations?** Run the multilingual OCR diagnostic, compare the transcription with the source, then paste the text directly. Explain why reliable page layout and translated controls do not establish recognition accuracy.
