import sqlite3
conn = sqlite3.connect('local.db')
cursor = conn.cursor()
cursor.execute("UPDATE providers SET showOfficialButton = 0 WHERE officialUrl IS NULL OR officialUrl = ''")
print(f'更新件数: {cursor.rowcount}件')
conn.commit()
conn.close()
