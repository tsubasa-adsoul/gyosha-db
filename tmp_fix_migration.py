import sqlite3
conn = sqlite3.connect('local.db')
cursor = conn.cursor()
cursor.execute("INSERT INTO __drizzle_migrations VALUES (NULL, '0001_curvy_captain_britain', strftime('%s000', 'now'))")
print('追加しました')
conn.commit()
conn.close()
