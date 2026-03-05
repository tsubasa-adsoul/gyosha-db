import sqlite3
conn = sqlite3.connect('local.db')
cursor = conn.cursor()
cursor.execute("DELETE FROM click_logs")
print(f'削除件数: {cursor.rowcount}件')
conn.commit()
conn.close()
