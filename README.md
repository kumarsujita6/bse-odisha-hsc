# ପରୀକ୍ଷା ସାଥୀ | Odisha Annual HSC 2027

An independent Odia medium revision site for Class 10. Choose a subject to browse scan-checked past questions, practise with model answers, take an MCQ test or print a filtered bank. English, Hindi and Sanskrit practice uses the corresponding language. Mathematics, General Science, Social Science and First Language Odia practice uses Odia.

## What is available

The [coverage register](COVERAGE.md) documents each subject and year from 2015 through 2026. It lists located scans, incomplete booklets, inaccessible sources, exclusions and reviewed question counts. All seven subjects have reviewed entries and original 2027 practice. This release is a partial historical question index.

* The archive records the publisher URL, PDF URL when available, file hash, page count and extraction method.
* A history entry points to a PDF page, set, part and printed question number. Expand a source to see the original options, equations and diagrams at the publisher. Worked answers are editorial.
* Practice questions have original wording, model answers, suggested marks and topic evidence. The evidence-year filter selects practice items whose underlying topic was seen in that year.
* Revision priorities show exact matches, specific semantic matches and topic frequencies separately. Each subject and year contributes once per group, including when alternative sets or translations exist. The denominator is the number of distinct years containing reviewed items for that subject. A single observed occurrence is thin evidence for a forecast.
* Use Print bank for the full filtered selection, including answers and source references. Mobile and desktop layouts share the same data.

## Historical scope

The scheduled regular 2021 HSC examination was cancelled. The optional offline sitting is recorded separately in the sources and is outside these annual frequency counts. The 2022 and 2023 year-end SA-II papers are identifiable in every source citation. SA-I, half-yearly tests, model questions, unauthenticated excerpts and other language courses are excluded. Publisher marks and handwritten ticks are not answer keys.

The [official 2026–27 subject schedule](https://bseodisha.nic.in/wp-content/uploads/2026/05/ANNUAL-Subject_wise_syllabus_class_X_26_27-2.pdf) is the curriculum reference. Each mapped topic points to its subject and chapter. The site links that subject's syllabus page on each question. Older questions with unclear mappings stay out of the reviewed bank. Topic labels describe the indexed concepts and do not imply complete coverage of that chapter.

## Run and test

From the repository root:

```sh
python3 tools/validate.py
node --check app.js
python3 -m http.server 8000
```

Open http://localhost:8000 in a browser. The site uses static files and relative URLs, including on the GitHub Pages repository path. The browser smoke test runs all views, combined filters, the quiz, printing and the mobile layout:

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tools/test_site.py
```

To publish, choose **Settings > Pages > Build and deployment > Source > GitHub Actions**, then run **Validate and prepare Pages** on main from Actions. Pushes validate and build the site. The manual workflow also deploys it. Alternatively the static site works with Pages set to the root of the main branch.

## Reproduce the acquisition and review

Use Python 3.11 or newer, PyMuPDF and Tesseract. Keep working PDFs, images and OCR inside the ignored private directory. The source manifest stores the exact downloaded PDF hashes. A source can subsequently change, remove a file or require sign-in.

```sh
python3 -m pip install PyMuPDF==1.26.6
python3 tools/download.py private/pdfs --all-acquired
mkdir -p private/tessdata
for lang in ori eng hin san; do
  curl -fL "https://raw.githubusercontent.com/tesseract-ocr/tessdata_fast/main/${lang}.traineddata" -o "private/tessdata/${lang}.traineddata"
done
python3 tools/extract.py private/pdfs private/drafts --tessdata private/tessdata
python3 tools/review.py private/drafts private/review.csv
python3 tools/candidates.py private/drafts private/candidates
```

The [OCR environment](data/ocr.json) records model hashes and software versions. The extractor prefers plausible embedded text and OCRs the remaining pages using the subject's scripts. A normalized page-text hash for each file can be compared against the manifest. The private review CSV links every qualifying page and its OCR to the scan, including pages with no indexed questions. The candidate splitter saves unverified question blocks and a shortlist of cross-year matching OCR strings with four ordered option markers. Neither file contributes to public frequencies. Page drafts retain text that could not be segmented. Text from columns, diagrams, Devanagari, Odia conjuncts, equations and answer choices always needs a visual check.

When adding a historical entry, verify the source and question number on the original scan, read the marks and options, map it to the current syllabus, then write a brief independent description. Record the actual PDF page. Use an exact group only after comparing wording, values and ordered choices on both scans. Set a similar group for a shared specific question and a topic for broader concept frequency. Update the source's reviewed count and run the validator.

The repository publishes original practice and explanations, short editorial descriptions, source links and factual metadata. The public repository does not distribute the downloaded papers, facsimiles or raw OCR. No blanket republication permission was established for these scans.
