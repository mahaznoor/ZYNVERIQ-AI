# SMS training data

Almeida, T. & Hidalgo, J. (2011). *SMS Spam Collection* [Dataset]. UCI Machine Learning Repository. [DOI 10.24432/C5CC84](https://doi.org/10.24432/C5CC84).

The [UCI dataset record](https://archive.ics.uci.edu/dataset/228/sms+spam+collection) identifies the license as [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). This attribution covers the dataset. The authors do not endorse ZYNVERIQ AI.

The training script lowercases messages, normalizes whitespace, merges duplicates and removes conflicting labels. It uses a stratified split with seed 42, fits TF-IDF on the training partition and exports a linear SVM intercept and vocabulary with IDF and coefficient values. The vocabulary can include terms derived from messages. Keep model files out of public downloads. No raw SMS archive is distributed with the repository or release runtime image.

The archive SHA-256 is 1587ea43e58e82b14ff1f5425c88e17f8496bfcdb67a583dbff9eefaf9963ce3. Investigate any mismatch before updating the pin. Recheck attribution if replacing the source.
