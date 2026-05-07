import sys

file_path = r"C:\Users\ITC-PROBOOK_2\Desktop\HRSuite_Project\frontend\src\App.js"

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

print(f"Before: {len(content)} chars")

# Fix mojibake: text was encoded as UTF-8 but decoded as Latin-1 then re-encoded as UTF-8
# Approach: encode to latin-1 bytes, then decode as utf-8 to recover original
def fix_mojibake(text):
    try:
        return text.encode('latin-1').decode('utf-8')
    except (UnicodeDecodeError, UnicodeEncodeError):
        return text

# Fix line by line to avoid issues with mixed content
lines = content.split('\n')
fixed_lines = []
for line in lines:
    try:
        fixed_line = line.encode('latin-1').decode('utf-8')
        fixed_lines.append(fixed_line)
    except (UnicodeDecodeError, UnicodeEncodeError):
        fixed_lines.append(line)

fixed = '\n'.join(fixed_lines)
print(f"After:  {len(fixed)} chars")

with open(file_path, 'w', encoding='utf-8', newline='') as f:
    f.write(fixed)

print("Done.")
