path = r'C:\Users\ITC-PROBOOK_2\Desktop\HRSuite_Project\frontend\src\App.js'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()
start = content.find('role === "admin" && !isRhWorkspace')
# Show key parts
print("=== Card title section ===")
ti = content.find('card-title', start)
print(repr(content[ti:ti+120]))
print("\n=== Leave dates section ===")
li = content.find('leave-item-dates', start)
print(repr(content[li:li+120]))
print("\n=== Status approved section ===")
si = content.find('status === "approved"', start)
print(repr(content[si:si+80]))
