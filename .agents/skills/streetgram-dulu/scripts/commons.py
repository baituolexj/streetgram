"""Inspect a Wikimedia Commons photo record and optionally save a verified original."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
from urllib.parse import urlencode, urlsplit


def fetch(url):
    return subprocess.check_output([
        'curl', '--fail', '--silent', '--show-error', '--max-time', '90',
        '--user-agent', 'StreetgramPhotoResearch/1.0 (https://streetgram.liongkj.com)',
        '--max-filesize', str(100 * 1024 * 1024), url,
    ])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('page_id', type=int, help='Numeric Commons file page ID')
    parser.add_argument('--save', type=Path, help='Directory outside the checkout for the original and JSON')
    args = parser.parse_args()
    query = urlencode(dict(action='query', format='json', pageids=args.page_id, prop='imageinfo',
                           iiprop='url|size|mime|sha1|extmetadata', iiextmetadatalanguage='en'))
    response = json.loads(fetch('https://commons.wikimedia.org/w/api.php?' + query))
    page = response.get('query', {}).get('pages', {}).get(str(args.page_id), {})
    if page.get('ns') != 6 or not page.get('imageinfo'):
        raise SystemExit('No Commons file record found. Check the page ID or API availability.')
    info = page['imageinfo'][0]
    record = dict(page_id=args.page_id, title=page['title'], source=info['descriptionurl'],
                  original=info['url'], sha1=info['sha1'], bytes=info['size'])
    for key in ['Artist', 'Attribution', 'Credit', 'DateTimeOriginal', 'ImageDescription',
                'LicenseShortName', 'LicenseUrl', 'UsageTerms', 'Restrictions']:
        record[key] = info['extmetadata'].get(key, {}).get('value')
    if args.save:
        url = urlsplit(info['url'])
        ext = {'image/jpeg': '.jpg', 'image/png': '.png', 'image/tiff': '.tif',
               'image/webp': '.webp'}.get(info['mime'])
        if not ext or url.scheme != 'https' or url.netloc != 'upload.wikimedia.org':
            raise SystemExit('Expected a Wikimedia-hosted raster image.')
        target = args.save / (str(args.page_id) + ext)
        metadata = target.with_suffix('.json')
        if target.exists() or metadata.exists():
            raise SystemExit('Existing download or record. Use a fresh directory.')
        data = fetch(info['url'])
        if len(data) != info['size'] or hashlib.sha1(data).hexdigest() != info['sha1']:
            raise SystemExit('File changed or incomplete. Recheck the source before use.')
        record['sha256'] = hashlib.sha256(data).hexdigest()
        args.save.mkdir(parents=True, exist_ok=True)
        with target.open('xb') as f:
            f.write(data)
        with metadata.open('x', encoding='utf8') as f:
            json.dump(record, f, indent=2, ensure_ascii=False)
    print(json.dumps(record, indent=2, ensure_ascii=False))


if __name__ == '__main__':
    main()
