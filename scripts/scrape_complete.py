import requests
import os
from bs4 import BeautifulSoup
import json
import re
import time
from datetime import datetime
from typing import Dict, List, Optional
from urllib.parse import urlparse

class ProviderScraper:
    def __init__(self):
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
        self.results = []

    def detect_site_type(self, url: str) -> str:
        domain = urlparse(url).netloc
        if 'fore-front.co.jp' in domain:
            return 'forefront'
        elif '5tayon.com' in domain:
            return '5tayon'
        else:
            return 'unknown'

    def scrape_forefront_detail(self, url: str) -> Optional[Dict]:
        try:
            print(f"スクレイピング中: {url}")
            response = requests.get(url, headers=self.headers, timeout=10)
            response.raise_for_status()
            soup = BeautifulSoup(response.content, 'html.parser')

            data = {
                'source': 'fore-front.co.jp',
                'sourceUrl': url,
                'category': 'credit_card',
            }

            # 業者名
            title_elem = soup.select_one('.wrapTitleCard .titleCardLeft')
            if title_elem:
                data['name'] = title_elem.get_text(strip=True)

            # スラッグ生成（URLから）
            path = urlparse(url).path.rstrip('/')
            slug = path.split('/')[-1]
            if slug and slug != 'store':
                data['slug'] = slug
            elif data.get('name'):
                slug = re.sub(r'[^\w\s-]', '', data['name'])
                slug = re.sub(r'[-\s]+', '-', slug)
                data['slug'] = slug.lower()

            # 基本情報テーブル
            store_table = soup.select_one('.storeTable table')
            if store_table:
                table_data = {}
                rows = store_table.select('tr')
                if len(rows) >= 2:
                    headers = [th.get_text(strip=True) for th in rows[0].select('th')]
                    values = [td.get_text(strip=True) for td in rows[1].select('td')]
                    for header, value in zip(headers, values):
                        table_data[header] = value
                        if '買取率' in header or '換金率' in header:
                            rates = re.findall(r'(\d+)', value)
                            if len(rates) >= 2:
                                data['minExchangeRate'] = float(rates[0])
                                data['maxExchangeRate'] = float(rates[1])
                            elif len(rates) == 1:
                                data['maxExchangeRate'] = float(rates[0])
                        elif '営業時間' in header:
                            data['businessHours'] = value
                        elif '入金' in header or 'スピード' in header:
                            data['transferSpeed'] = value
                data['tableData'] = json.dumps(table_data, ensure_ascii=False)

            # アイコンマッピング
            ICON_MAP = {
                'Visa_Brandmark_Blue_RGB_2021.png': 'visa',
                'mc_symbol_opt_63_3x.png': 'mastercard',
                'pic_jcbcard_01.jpeg': 'jcb',
                'AXP_BlueBoxLogo_EXTRALARGEscale_RGB_DIGITAL_1600x1600.jpg': 'amex',
                'SodaPDF-converted-diners_logo_white.png': 'diners',
                'merpay_service_logo_vertical_rgb.png': 'merpay',
                '5c98aa55efdea43d8dd3bd6c0ad7c97d.png': 'paidy',
                'img_logo_2.jpeg': 'paypay',
                'vandle_logo_v_normal.png': 'vandle',
                'Kyash_logo_typeB_blue.png': 'kyash',
                '78268709635999e34e84a572e10ad327.png': 'bankit',
                'lULTRA_logotate_color.png': 'ultra',
                'logo-3-2.png': 'b43',
                '697cf5045c371e91e82866d8a83b9e97.png': 'atone',
                '3cd333e98fd20c1ace9b96eb5e87ee75.png': 'wide',
                'header_au_logo.png': 'au',
                'icon0159.png': 'docomo',
                'icon-softbank-worldmenu-2x.png': 'softbank',
            }

            detected_icons = []
            for img in soup.select('img'):
                src = img.get('src', '')
                filename = src.split('/')[-1]
                if filename in ICON_MAP:
                    detected_icons.append(ICON_MAP[filename])
            if detected_icons:
                data['supportedApps'] = json.dumps(list(set(detected_icons)), ensure_ascii=False)

            # 運営会社情報
            info_table = soup.select('.areaInfo .listInfo li')
            if info_table:
                company_info = {}
                for item in info_table:
                    price = item.select_one('.price')
                    describe = item.select_one('.describe')
                    if price and describe:
                        key = price.get_text(strip=True)
                        value = describe.get_text(strip=True)
                        company_info[key] = value
                        if '住所' in key or '所在地' in key:
                            data['address'] = value
                        elif 'TEL' in key or '電話' in key:
                            data['tel'] = value
                        elif 'URL' in key or 'サイト' in key:
                            links = describe.select('a')
                            if links:
                                data['officialUrl'] = links[0].get('href', '')
                data['companyInfo'] = json.dumps(company_info, ensure_ascii=False)

            # 口コミ
            comments = []
            review_items = soup.select('.postReview')
            for item in review_items:
                comment_data = {}
                title = item.select_one('.reviewTitle')
                if title:
                    comment_data['title'] = title.get_text(strip=True)
                date = item.select_one('.date')
                if date:
                    comment_data['postDate'] = date.get_text(strip=True)
                money_items = item.select('.money')
                if len(money_items) >= 2:
                    comment_data['amount'] = money_items[0].get_text(strip=True)
                    comment_data['rate'] = money_items[1].get_text(strip=True)
                content = item.select_one('.reviewTxt')
                if content:
                    comment_data['content'] = content.get_text(strip=True)
                rating_elem = item.select_one('.listRating')
                if rating_elem:
                    rating_match = re.search(r'(\d+)', rating_elem.get_text())
                    if rating_match:
                        comment_data['rating'] = int(rating_match.group(1))
                if comment_data.get('content'):
                    comments.append(comment_data)
            data['comments_5ch'] = comments

            # FAQ
            faq_items = soup.select('.faqList li')
            faqs = []
            for item in faq_items:
                question = item.select_one('.question h3')
                answer = item.select_one('.answerContent')
                if question and answer:
                    faqs.append({
                        'Q': question.get_text(strip=True),
                        'A': answer.get_text(strip=True)
                    })
            if faqs:
                data['faq'] = json.dumps(faqs, ensure_ascii=False)

            # アイキャッチ画像
            for img in soup.select('img.attachment-store-thumbnail'):
                src = img.get('src', '')
                if src and not src.startswith('data:'):
                    data['eyeCatchImage'] = src
                    break

            print(f"✓ 取得成功: {data.get('name', 'Unknown')}")
            return data

        except Exception as e:
            print(f"✗ エラー ({url}): {str(e)}")
            return None

    def scrape_5tayon_detail(self, url: str) -> Optional[Dict]:
        try:
            print(f"スクレイピング中: {url}")
            response = requests.get(url, headers=self.headers, timeout=10)
            response.raise_for_status()
            soup = BeautifulSoup(response.content, 'html.parser')

            data = {
                'source': '5tayon.com',
                'sourceUrl': url,
                'category': 'sakibarai',
            }

            # スラッグ生成（nameに関わらずURLから生成）
            path = urlparse(url).path.rstrip('/')
            slug = path.split('/')[-1]
            if slug:
                data['slug'] = slug

# 業者名（記事タイトルから抽出）
            title_elem = soup.select_one('.entry-title')
            if title_elem:
                title = title_elem.get_text(strip=True)
                name = title

                # 「【先払い買取 XXX】」パターンを最初に処理
                match = re.search(r'【先払い買取\s+(.+?)】', title)
                if match:
                    name = match.group(1).strip()
                else:
                    # 「先払い買取 XXX」prefixを除去
                    name = re.sub(r'^先払い買取\s+', '', name).strip()
                    # 各パターンで末尾を切り取る
                    for pattern in [
                        r'\s*とは[?？].*$',
                        r'\s*は安全[?？].*$',
                        r'\s*の口コミ.*$',
                        r'\s*即日現金化.*$',
                        r'\s*の業者情報.*$',
                        r'\s*・5ちゃんねる.*$',
                        r'\s*先払い買取.*$',
                    ]:
                        name = re.sub(pattern, '', name).strip()

                # 括弧除去
                name = re.sub(r'^【', '', name).strip()
                name = re.sub(r'】.*$', '', name).strip()

                data['name'] = name

            # アイキャッチ画像（記事のメイン画像のみ）
            eye_catch = soup.select_one('img.wp-post-image[fetchpriority="high"], img.eye-catch-image[fetchpriority="high"]')
            if not eye_catch:
                eye_catch = soup.select_one('.entry-header img.wp-post-image')
            if eye_catch:
                src = eye_catch.get('src', '')
                if src and not src.startswith('data:'):
                    data['eyeCatchImage'] = src

            # 基本情報テーブル
            tables = soup.select('.wp-block-table table')
            if tables:
                table_data = {}
                first_table = tables[0]
                rows = first_table.select('tbody tr')
                for row in rows:
                    cells = row.select('td')
                    if len(cells) >= 2:
                        key = cells[0].get_text(strip=True)
                        value = cells[1].get_text(strip=True)
                        table_data[key] = value
                        if '買取率' in key or '換金率' in key:
                            rates = re.findall(r'(\d+)', value)
                            if len(rates) >= 2:
                                data['minExchangeRate'] = float(rates[0])
                                data['maxExchangeRate'] = float(rates[1])
                            elif len(rates) == 1:
                                data['maxExchangeRate'] = float(rates[0])
                        elif '営業時間' in key or '受付時間' in key:
                            data['businessHours'] = value
                        elif '入金' in key or 'スピード' in key:
                            data['transferSpeed'] = value
                        elif '系列' in key:
                            link = cells[1].select_one('a')
                            affiliation = link.get_text(strip=True) if link else value
                            if '御三家' in affiliation:
                                data['affiliationTag'] = '御三家系列'
                            elif 'スマート' in affiliation:
                                data['affiliationTag'] = 'スマート系列'
                            elif 'アトペイ' in affiliation or 'atopay' in affiliation.lower():
                                data['affiliationTag'] = 'アトペイ系列'
                            elif 'ツール' in affiliation:
                                data['affiliationTag'] = 'ツール系列'
                            elif '独立' in affiliation:
                                data['affiliationTag'] = '独立系'
                            else:
                                data['affiliationTag'] = affiliation
                data['tableData'] = json.dumps(table_data, ensure_ascii=False)

            # 運営会社情報（2番目以降のテーブル）
            if len(tables) >= 2:
                company_info = {}
                company_table = tables[1]
                rows = company_table.select('tbody tr')
                for row in rows:
                    cells = row.select('td')
                    if len(cells) >= 2:
                        key = cells[0].get_text(strip=True)
                        value = cells[1].get_text(strip=True)
                        company_info[key] = value
                        if '所在地' in key or '住所' in key:
                            data['address'] = value
                        elif 'TEL' in key or '電話' in key:
                            data['tel'] = value
                        elif 'メール' in key:
                            data['email'] = value
                data['companyInfo'] = json.dumps(company_info, ensure_ascii=False)

            # 5ch口コミ
            comments = []
            speech_balloons = soup.select('.speech-balloon')
            for balloon in speech_balloons:
                comment_data = {}
                paragraphs = balloon.select('p')
                if paragraphs:
                    if len(paragraphs) >= 1:
                        first_p = paragraphs[0].get_text(strip=True)
                        date_match = re.search(r'(\d{4}/\d{1,2}/\d{1,2})', first_p)
                        if date_match:
                            comment_data['postDate'] = date_match.group(1)
                        comment_data['posterName'] = first_p.split()[0] if first_p else ''
                    content_parts = []
                    for p in paragraphs[1:-1]:
                        text = p.get_text(strip=True)
                        if text and '引用元' not in text:
                            content_parts.append(text)
                    if content_parts:
                        comment_data['content'] = '\n'.join(content_parts)
                    source_link = balloon.select_one('a')
                    if source_link:
                        comment_data['threadUrl'] = source_link.get('href', url)
                if comment_data.get('content'):
                    comments.append(comment_data)
            data['comments_5ch'] = comments

            print(f"✓ 取得成功: {data.get('name', 'Unknown')}")
            return data

        except Exception as e:
            print(f"✗ エラー ({url}): {str(e)}")
            return None

    def scrape_url(self, url: str) -> Optional[Dict]:
        site_type = self.detect_site_type(url)
        if site_type == 'forefront':
            data = self.scrape_forefront_detail(url)
        elif site_type == '5tayon':
            data = self.scrape_5tayon_detail(url)
        else:
            print(f"✗ 未対応のサイト: {url}")
            return None

        # 画像ダウンロード
        if data and data.get('eyeCatchImage') and data.get('slug'):
            data['eyeCatchImage'] = self.download_image(data['eyeCatchImage'], data['slug'])
        return data

    def download_image(self, url: str, provider_slug: str) -> Optional[str]:
        if not url:
            return None
        try:
            ext = url.split('.')[-1].split('?')[0]
            filename = f"{provider_slug}.{ext}"
            save_dir = 'public/provider-images'
            os.makedirs(save_dir, exist_ok=True)
            save_path = f"{save_dir}/{filename}"
            response = requests.get(url, headers=self.headers, timeout=10)
            response.raise_for_status()
            with open(save_path, 'wb') as f:
                f.write(response.content)
            return f"/provider-images/{filename}"
        except Exception as e:
            print(f"画像ダウンロード失敗: {e}")
            return url

    def save_to_json(self, filename: str = 'providers_complete.json'):
        output_path = f'scripts/{filename}'
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(self.results, f, ensure_ascii=False, indent=2)
        print(f"\n保存完了: {output_path}")
        print(f"取得件数: {len(self.results)}件")


def collect_5tayon_urls() -> List[str]:
    scraper = ProviderScraper()
    urls = []
    print("5tayon URLリスト収集中...")
    for page in range(1, 39):
        if page == 1:
            url = "https://5tayon.com/category/sakibarai-kaitori/"
        else:
            url = f"https://5tayon.com/category/sakibarai-kaitori/page/{page}/"
        try:
            response = requests.get(url, headers=scraper.headers, timeout=10)
            soup = BeautifulSoup(response.content, 'html.parser')
            links = soup.select('a[href*="/sakibarai-kaitori/service-"]')
            for link in links:
                href = link.get('href', '')
                if href and href not in urls:
                    urls.append(href)
            print(f"  ページ {page}: {len(links)}件取得 (累計: {len(urls)}件)")
            time.sleep(1)
        except Exception as e:
            print(f"  ページ {page} エラー: {e}")
    return urls


def collect_forefront_urls() -> List[str]:
    from selenium import webdriver
    from selenium.webdriver.common.by import By
    from selenium.webdriver.chrome.options import Options
    import time as time_module

    options = Options()
    options.add_argument('--headless')
    options.add_argument('--no-sandbox')
    options.add_argument('--disable-dev-shm-usage')
    options.add_argument('--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36')

    driver = webdriver.Chrome(options=options)
    urls = []

    try:
        driver.get("https://fore-front.co.jp/media/store/")
        time_module.sleep(3)

        for page in range(1, 8):
            print(f"  ページ {page} 取得中...")
            if page > 1:
                btn = driver.find_element(By.CSS_SELECTOR, f'a[data-paged="{page}"]')
                driver.execute_script("arguments[0].click();", btn)
                time_module.sleep(3)

            links = driver.find_elements(By.CSS_SELECTOR, 'a[href*="/media/store/"]')
            page_urls = []
            for link in links:
                href = link.get_attribute('href')
                if (href and
                    '/media/store/' in href and
                    href.rstrip('/') != 'https://fore-front.co.jp/media/store' and
                    href not in urls):
                    page_urls.append(href)

            unique_page = list(dict.fromkeys(page_urls))
            urls.extend(unique_page)
            print(f"  ページ {page}: {len(unique_page)}件 (累計: {len(urls)}件)")

    finally:
        driver.quit()

    return list(dict.fromkeys(urls))


def main():
    scraper = ProviderScraper()

    print("=" * 50)
    print("全業者スクレイピング開始")
    print("=" * 50)

    with open('scripts/urls_5tayon.json', encoding='utf-8') as f:
        urls_5tayon = json.load(f)
    with open('scripts/urls_forefront.json', encoding='utf-8') as f:
        urls_forefront = json.load(f)

    print(f"5tayon: {len(urls_5tayon)}件")
    print(f"fore-front: {len(urls_forefront)}件")
    print(f"合計: {len(urls_5tayon) + len(urls_forefront)}件\n")

    print("--- fore-front ---")
    for i, url in enumerate(urls_forefront, 1):
        print(f"[{i}/{len(urls_forefront)}]", end=" ")
        data = scraper.scrape_url(url)
        if data:
            scraper.results.append(data)
        time.sleep(1)

    print("\n--- 5tayon ---")
    for i, url in enumerate(urls_5tayon, 1):
        print(f"[{i}/{len(urls_5tayon)}]", end=" ")
        data = scraper.scrape_url(url)
        if data:
            scraper.results.append(data)
        time.sleep(1)

    scraper.save_to_json('providers_complete.json')
    print("\n" + "=" * 50)
    print("スクレイピング完了")
    print("=" * 50)


if __name__ == "__main__":
    main()
