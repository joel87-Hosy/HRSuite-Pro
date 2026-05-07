path = r'C:\Users\ITC-PROBOOK_2\Desktop\HRSuite_Project\frontend\src\App.js'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()
start = content.find('role === "admin" && !isRhWorkspace')
print(repr(content[start:start+600]))
