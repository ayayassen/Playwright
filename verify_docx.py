import zipfile
with zipfile.ZipFile("TestCaseSheet_updated.docx", "r") as z:
    doc = z.read("word/document.xml").decode("utf-8")
    for c in ["TC-DR-001", "TC-DR-013", "TC-DR-046", "TC-DR-050", "TC-014", "TC-015", "TC-016",
              "Will Automate", "Will NOT Automate", "Dynamic Results"]:
        print(c + ": " + ("FOUND" if c in doc else "NOT FOUND"))
    # Count TC-DR occurrences
    import re
    ids = re.findall(r'TC-DR-\d+', doc)
    unique = sorted(set(ids))
    print(f"\nUnique TC-DR IDs found: {len(unique)}")
    print(", ".join(unique))
