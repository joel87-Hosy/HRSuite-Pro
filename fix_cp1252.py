# -*- coding: utf-8 -*-
# Fix CP1252-corrupted UTF-8 in App.js
# The corruption happened when UTF-8 bytes were read as CP1252 and re-encoded as UTF-8

path = r'C:\Users\ITC-PROBOOK_2\Desktop\HRSuite_Project\frontend\src\App.js'

# Build CP1252 byte -> UTF-8 bytes mapping for the 0x80-0xFF range
# (bytes 0x00-0x7F are ASCII and unchanged)
cp1252_high_to_utf8 = {}
for b in range(0x80, 0x100):
    try:
        char = bytes([b]).decode('cp1252')
        utf8_bytes = char.encode('utf-8')
        cp1252_high_to_utf8[bytes(utf8_bytes)] = bytes([b])
    except Exception:
        pass

# Sort by length descending (replace longer patterns first to avoid partial matches)
sorted_patterns = sorted(cp1252_high_to_utf8.items(), key=lambda x: len(x[0]), reverse=True)

print(f"Built {len(sorted_patterns)} CP1252->original byte mappings")

with open(path, 'rb') as f:
    data = f.read()

original_size = len(data)

def find_and_replace_cp1252_corrupted_utf8(data):
    """
    Scan through bytes and try to un-corrupt CP1252-corrupted UTF-8 sequences.
    When we find a sequence of bytes that represents CP1252-corrupted UTF-8,
    and the resulting decoded bytes form a valid UTF-8 sequence for a non-ASCII char,
    replace it with the correct UTF-8 bytes.
    """
    data = bytearray(data)
    i = 0
    fixes = 0
    
    while i < len(data):
        # Check if current position starts a CP1252-corrupted sequence
        # CP1252-corrupted non-ASCII byte always starts with C2, C3, C5, C6, CB, E2, or similar
        # We try to find the longest matching CP1252-encoded-byte pattern starting here
        
        best_match_len = 0
        best_original_byte = None
        
        for utf8_pattern, original_byte in sorted_patterns:
            plen = len(utf8_pattern)
            if data[i:i+plen] == utf8_pattern:
                if plen > best_match_len:
                    best_match_len = plen
                    best_original_byte = original_byte
                break  # sorted by length desc, so first match is longest
        
        if best_original_byte is not None and best_original_byte[0] >= 0x80:
            # This looks like a CP1252-corrupted byte
            # But we only want to fix it if it's part of a VALID UTF-8 sequence
            # that was corrupted. So we need to look ahead and collect more bytes.
            
            # Collect the original byte and try to extend
            collected_original = bytearray([best_original_byte[0]])
            j = i + best_match_len
            
            # Try to collect more bytes (up to 3 more for a 4-byte emoji)
            while len(collected_original) < 4 and j < len(data):
                # Check if next position also has a CP1252-corrupted byte
                found = False
                for utf8_pattern2, original_byte2 in sorted_patterns:
                    plen2 = len(utf8_pattern2)
                    if data[j:j+plen2] == utf8_pattern2:
                        collected_original.append(original_byte2[0])
                        j += plen2
                        found = True
                        break
                if not found:
                    break
                
                # Check if we have a valid UTF-8 sequence so far
                try:
                    decoded = bytes(collected_original).decode('utf-8')
                    # Valid! Check if it's a reasonable character (non-ASCII)
                    if all(ord(c) > 0x7F for c in decoded):
                        # Replace the corrupted sequence with correct UTF-8
                        correct_utf8 = decoded.encode('utf-8')
                        replaced_len = j - i
                        data[i:j] = correct_utf8
                        fixes += 1
                        # Adjust i (data length may have changed)
                        i += len(correct_utf8)
                        break
                except UnicodeDecodeError:
                    # Not valid UTF-8 yet, keep collecting
                    pass
            else:
                # Didn't find a valid sequence, move on
                i += 1
        else:
            i += 1
    
    return bytes(data), fixes

fixed_data, fixes = find_and_replace_cp1252_corrupted_utf8(data)
print(f"Fixed {fixes} CP1252-corrupted sequences")
print(f"Original size: {original_size} bytes, New size: {len(fixed_data)} bytes")

with open(path, 'wb') as f:
    f.write(fixed_data)

print("Written!")

# Verify
with open(path, 'rb') as f:
    verify = f.read()
pattern = bytes([0xC3, 0xB0, 0xC5, 0xB8])  # corrupted F0 9F
remaining = verify.count(pattern)
print(f"Remaining CP1252-corrupted emoji prefixes: {remaining}")

# Also re-run the double-encoded-é check
pattern2 = bytes([0xC3, 0x83, 0xC2, 0xA9])  # double-encoded é
remaining2 = verify.count(pattern2)
print(f"Remaining double-encoded é: {remaining2}")
