path = r'C:\Users\ITC-PROBOOK_2\Desktop\HRSuite_Project\frontend\src\App.js'
with open(path, 'rb') as f:
    data = f.read()

# Find CP1252-corrupted emoji (start bytes: C3 B0 C5 B8 = corrupted F0 9F)
pattern = bytes([0xC3, 0xB0, 0xC5, 0xB8])
pos = 0
found = []
while True:
    idx = data.find(pattern, pos)
    if idx == -1:
        break
    found.append(idx)
    ctx_bytes = data[idx:idx+8]
    ctx_str = data[max(0,idx-15):idx+15].decode('utf-8', errors='replace')
    print(f'pos {idx}: {ctx_bytes.hex()} | ctx: {repr(ctx_str)}')
    pos = idx + 1
print(f'Total CP1252 emoji corruptions: {len(found)}')
