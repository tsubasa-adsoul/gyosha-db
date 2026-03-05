import json
import re

with open("scripts/providers_complete.json", encoding="utf-8") as f:
    data = json.load(f)

fixes = {
    "service-123": "チケリア",
    "service-010": "バイチケ",
    "service-141": "タートルチケット",
}

for p in data:
    if p.get("slug") in fixes:
        p["name"] = fixes[p["slug"]]
        print(f"修正: {p['slug']} -> {p['name']}")

with open("scripts/providers_complete.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
print("完了")
