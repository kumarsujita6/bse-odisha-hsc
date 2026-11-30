# ପରୀକ୍ଷା ସାଥୀ

Study and practise for the BSE Odisha Annual HSC Examination 2027 in the language of each subject. Open the [student website](https://kumarsujita6.github.io/bse-odisha-hsc/) or see the [chapter counts and outstanding work](CONTINUATION.md).

Students can select a chapter, attempt a complete question, reveal its model answer, bookmark it and track progress on their own device. The previous-year, repetition and 2027 priority views use the same question cards. The archive gives access to the evidence behind the cards. Its seven 2015 written booklets have a question-number index. Exercises from older, unlisted lessons have model answers inside that index. Printable selections include the entire filtered question set, answers and citations. No account or API key is required.

## Curriculum and evidence

* [Annual syllabus for Class X, 2026–27](https://bseodisha.nic.in/wp-content/uploads/2026/05/ANNUAL-Subject_wise_syllabus_class_X_26_27-2.pdf). The seven subject pages identify the texts, chapters and teaching units. First Language Odia writing units marked for practice and the English reading unit *A Great Son of India* have explicit scope labels.
* [Board continuity notice](https://bseodisha.nic.in/wp-content/uploads/2026/03/continuous-of-syllabus-26-27-1.pdf) and [official pattern and marks distribution](https://bseodisha.ac.in/images12/Pattern%20of%20syllabus_2026.pdf). Regular students have an 80% year-end assessment weight. Each of the seven timed practice papers carries 100 raw marks, with 50 objective and 50 written marks. Mathematics provides 165 minutes, and the other subjects provide 150 minutes. The seven blueprints use their respective writing, literature, translation, mathematics or science section quotas. The browser grades objective answers and the student compares written responses with model solutions.
* [School and Mass Education textbook catalogue](https://sme.odisha.gov.in/or/text-books-for-class-x), [OSEPA English](https://osepa.odisha.gov.in/upload/ebooks/CLASS-X/10th-02A-English_Text_Class_X.pdf), [Odia](https://osepa.odisha.gov.in/upload/ebooks/CLASS-X/10th-01A-MIL_Odia_Class_X.pdf), [Hindi](https://osepa.odisha.gov.in/upload/ebooks/CLASS-X/97%20-%20OD_HINDI_HINDI_CLASS10_TERM1.pdf), and [Sanskrit](https://osepa.odisha.gov.in/upload/ebooks/CLASS-X/95%20-%20OD_SANSKRIT_SANSKRITLANGUAGE_CLASS10_TERM1.pdf). Earlier editions assist with retained lessons. The annual subject schedule controls inclusion.
* [Historical acquisition and missing papers](COVERAGE.md). Annual sittings and identified year-end SA-II papers enter the historical index. Sets, duplicated booklets and alternative languages can supply several citations in a single year. Each year contributes once within a group. Model papers, SA-I and unauthenticated excerpts do not contribute.
* [Additional 2019 Odia catalogue entry](https://www.examsiri.com/board/odisha/class10/odia/2019/odisha-class10-odia-2019). The linked viewer’s owner disabled downloads. The archive identifies the lead and its limits.

Student questions and model answers are independently worded. Historical citations identify the paper, set when established, part, printed item number, PDF page and original marks. An equivalent may use different values, examples, distractors or wording. A recurring concept is broader than an exact or similar question. The repetition view distinguishes these relationships and shows the dates, source pages and number of reviewed years for the subject. Practice marks represent the expected depth for that exercise. No prediction percentages are assigned.

## Files and checks

The student edition is edited in the seven JSON files in `data/bank/`. Each question has a stable ID, chapter, prompt, model answer, type, suggested marks and priority. MCQs also store four options and a zero-based answer index. The optional evidence array contains IDs from `data/questions.json`, the historical location register. The original practice register in `data/practice.json` is retained for provenance. The application counts only questions in the student edition.

`data/chapters.json` specifies the scope of each unit. `data/keywords.json` adds search terms in Odia or English. `data/mock.json` lists the timed papers and section quotas that the bank currently supports. The study-bank validator checks references, chapter membership, required answer fields, normalised duplicate prompts, neutral chemical equation balance, selected independently recalculated mathematics and science solutions, option integrity, restricted units, source years and mock capacity. The continuation register is generated from the same data.

```sh
python3 tools/validate.py
python3 tools/study_bank.py
node --check app.js
python3 -m http.server 8000
```

After editing the bank run `python3 tools/study_bank.py --write-register`. Run the interaction tests with Python Playwright and Chromium.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tools/test_site.py
```

A local existing Chromium can be selected with `CHROMIUM_PATH`. Set `HSC_TEST_URL` to check the deployed site with the same tests. The website uses relative paths and runs at the GitHub Pages repository subpath. The workflow validates pushes to main and builds a static Pages artifact. The configured main-branch Pages publication also serves the root files.

## Acquiring and reviewing source material

Downloaded papers and raw OCR are private research material. Their hashes, sources, page counts and extraction methods are public. Use PyMuPDF and Tesseract with the Odia, English, Hindi and Sanskrit models recorded in [the OCR manifest](data/ocr.json).

```sh
python3 tools/download.py private/pdfs --all-acquired
python3 tools/extract.py private/pdfs private/drafts --tessdata private/tessdata
python3 tools/review.py private/drafts private/review.csv
python3 tools/candidates.py private/drafts private/candidates
```

A candidate requires examination-header, page, question, marks, symbols, options, curriculum and answer review against the original. Some scans carry handwritten marks that disagree with the textbook. Keep unresolved readings in the research register. Do not distribute publisher scans or complete paper transcriptions without republication rights.

