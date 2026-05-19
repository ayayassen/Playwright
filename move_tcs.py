"""
Move TC-LG-018 through TC-LG-023 rows from lines 329-1780
to after TC-LG-017 (which ends at line 5938).
"""

with open("unpacked_check/word/document.xml", "r", encoding="utf-8") as f:
    lines = f.readlines()

# Lines are 1-indexed in editors; list is 0-indexed
# Rows to move: lines 329-1780 (1-indexed) = indices 328-1779 (0-indexed)
move_start = 328   # 0-indexed, inclusive
move_end   = 1780  # 0-indexed, exclusive (line 1780 is the last </w:tr>)

moved_rows = lines[move_start:move_end]
remaining  = lines[:move_start] + lines[move_end:]

# After removing those 1452 lines, TC-LG-017 </w:tr> was at line 5938 (1-indexed)
# That becomes line 5938 - 1452 = 4486 (1-indexed) = index 4485 (0-indexed)
insert_after = 5938 - (move_end - move_start)  # 1-indexed line number
insert_idx   = insert_after  # convert to 0-indexed for insertion after that line

result = remaining[:insert_idx] + moved_rows + remaining[insert_idx:]

with open("unpacked_check/word/document.xml", "w", encoding="utf-8") as f:
    f.writelines(result)

print(f"Moved {move_end - move_start} lines ({len(moved_rows)} lines for 6 TC rows)")
print(f"Inserted after line {insert_after} of the trimmed document")
