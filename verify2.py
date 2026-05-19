import zipfile, re
with zipfile.ZipFile("TestCaseSheet_updated.docx", "r") as z:
    doc = z.read("word/document.xml").decode("utf-8")

# Find all occurrences of TC-014 with context
for m in re.finditer(r'TC-014', doc):
    start = max(0, m.start() - 80)
    end = min(len(doc), m.end() + 80)
    print(f"Position {m.start()}: ...{doc[start:end]}...")
    print("---")
