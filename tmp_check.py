import sqlite3, json
conn = sqlite3.connect('local.db')
cursor = conn.cursor()
cursor.execute("SELECT tableData, companyInfo FROM providers WHERE category='sakibarai' AND tableData IS NOT NULL LIMIT 3")
for r in cursor.fetchall():
    if r[0]:
        print("tableData:", json.dumps(json.loads(r[0]), ensure_ascii=False, indent=2))
    print("---")
conn.close()
