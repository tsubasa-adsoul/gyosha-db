import sqlite3
conn = sqlite3.connect('local.db')
cursor = conn.cursor()
cursor.execute("UPDATE providers SET officialUrl = NULL WHERE officialUrl LIKE '%fore-front.co.jp%'")
print(f'officialUrl削除: {cursor.rowcount}件')
cursor.execute("UPDATE providers SET officialUrl = NULL WHERE officialUrl LIKE '%5tayon.com%'")
print(f'5tayon officialUrl削除: {cursor.rowcount}件')
conn.commit()
conn.close()
