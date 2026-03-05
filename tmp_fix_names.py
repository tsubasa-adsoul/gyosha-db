import re
import json
import requests
from bs4 import BeautifulSoup
import time

def extract_name(title):
    name = title
    name = re.sub(r"^先払い買取\s+", "", name).strip()
    for pattern in [
        r"\s*とは[?？].*$",
        r"\s*は安全[?？].*$",
        r"\s*の口コミ.*$",
        r"\s*即日現金化.*$",
        r"\s*の業者情報.*$",
        r"\s*・5ちゃんねる.*$",
        r"\s*先払い買取.*$",
    ]:
        name = re.sub(pattern, "", name).strip()
    name = re.sub(r"^【", "", name).strip()
    name = re.sub(r"】.*$", "", name).strip()
    return name

with open("scripts/providers_complete.json", encoding="utf-8") as f:
    data = json.load(f)

fixed = 0
for p in data:
    if not p.get("name") and p.get("sourceUrl") and "5tayon" in p.get("sourceUrl", ""):
        try:
            r = requests.get(p["sourceUrl"], headers={"User-Agent": "Mozilla/5.0"}, timeout=10)
            soup = BeautifulSoup(r.content, "html.parser")
            title_elem = soup.select_one(".entry-title")
            if title_elem:
                p["name"] = extract_name(title_elem.get_text(strip=True))
                print(f"修正: {p['slug']} -> {p['name']}")
                fixed += 1
            time.sleep(0.5)
        except Exception as e:
            print(f"エラー: {p['slug']} {e}")

print(f"\n修正完了: {fixed}件")
with open("scripts/providers_complete.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
print("JSON保存完了")
