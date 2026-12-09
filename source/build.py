#!/usr/bin/env python3
"""Gen Z Studio build (v6.x): src/ -> dist/Gen Z Studio.html (single offline file) + dist/pwa/ (installable app)."""
import os, re, json, glob, hashlib, shutil, base64, io
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')
DIST = os.path.join(ROOT, 'dist')
rd = lambda p: open(os.path.join(SRC, p), encoding='utf-8').read()

logos_js = rd('assets/logos.js')
LOGOS = dict(re.findall(r"(\w+):'(data:image/[^']+)'", logos_js))

def build_html():
    head = rd('head.html')
    css = rd('style.css') + '\n' + rd('ui6.css') + '\n' + rd('mobile7.css')
    head = head.replace('{{ICON}}', LOGOS['gzt']).replace('{{FONTS}}', rd('assets/fonts.css')).replace('{{CSS}}', css)
    body = rd('body.html')
    body = re.sub(r'\{\{LOGO:(\w+)\}\}', lambda m: LOGOS[m.group(1)], body)
    js = []
    for f in sorted(glob.glob(os.path.join(SRC, 'js', '*.js'))):
        js.append('/* ---- %s ---- */\n' % os.path.basename(f) + open(f, encoding='utf-8').read())
    script = '<script>\n' + logos_js + '\n</script>\n<script>\n' + '\n'.join(js) + '\n</script>\n</body>\n</html>\n'
    return head + body + script

def icons(out):
    from PIL import Image, ImageDraw, ImageFilter
    logo = Image.open(io.BytesIO(base64.b64decode(LOGOS['gzt'].split(',', 1)[1]))).convert('RGBA')
    made = {}
    for size, pad, name, maskable in [(192, .14, 'icon-192.png', False), (512, .14, 'icon-512.png', False), (512, .24, 'icon-maskable-512.png', True), (180, .14, 'apple-touch-icon.png', False)]:
        im = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        bgc = (11, 16, 32, 255)
        if maskable:
            d.rectangle([0, 0, size, size], fill=bgc)
        else:
            d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * .22), fill=bgc)
        # soft lime/blue glow
        glow = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        gd = ImageDraw.Draw(glow)
        gd.ellipse([size * .1, size * .55, size * .9, size * 1.2], fill=(163, 230, 53, 70))
        gd.ellipse([size * .2, -size * .3, size * 1.1, size * .5], fill=(83, 189, 235, 60))
        glow = glow.filter(ImageFilter.GaussianBlur(size * .12))
        im = Image.alpha_composite(im, glow) if maskable else Image.composite(Image.alpha_composite(im, glow), im, im)
        box = int(size * (1 - 2 * pad))
        lg = logo.copy(); lg.thumbnail((box, box), Image.LANCZOS)
        im.alpha_composite(lg, ((size - lg.width) // 2, (size - lg.height) // 2))
        im.save(os.path.join(out, name))
        made[name] = size
    return made

MANIFEST = {
    "name": "Gen Z Studio", "short_name": "Gen Z Studio",
    "description": "ভয়েস, ক্যাপশন, টেমপ্লেট আর ভিডিও এডিটিং — এক জায়গায়। Gen Z Theology-র নিজের স্টুডিও।",
    "id": "./", "start_url": "./?source=pwa", "scope": "./", "display": "standalone",     "orientation": "any", "background_color": "#06080E", "theme_color": "#0D1220", "lang": "bn", "dir": "ltr",
    "categories": ["productivity", "photo", "education"],
    "icons": [
        {"src": "icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
        {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
        {"src": "icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}],
    "shortcuts": [
        {"name": "নতুন টেমপ্লেট", "url": "./?do=tpl", "icons": [{"src": "icon-192.png", "sizes": "192x192"}]},
        {"name": "ভয়েস রেকর্ড", "url": "./?do=rec", "icons": [{"src": "icon-192.png", "sizes": "192x192"}]}],
    "file_handlers": [{"action": "./?do=open", "accept": {"application/x-gzstudio": [".gzstudio"], "application/json": [".gztiming"]}}],
    "share_target": {"action": "./?do=share", "method": "POST", "enctype": "multipart/form-data",
                     "params": {"title": "title", "text": "text", "files": [{"name": "media", "accept": ["audio/*", "video/*", "image/*"]}]}},
    "launch_handler": {"client_mode": "focus-existing"}
}

def main():
    os.makedirs(DIST, exist_ok=True)
    html = build_html()
    single = os.path.join(DIST, 'Gen Z Studio.html')
    open(single, 'w', encoding='utf-8').write(html)
    pwa = os.path.join(DIST, 'pwa')
    if os.path.isdir(pwa): shutil.rmtree(pwa)
    os.makedirs(pwa)
    open(os.path.join(pwa, 'index.html'), 'w', encoding='utf-8').write(html)
    try:
        icons(pwa)
    except ImportError:
        # Pillow নেই: আইকন আগের মতোই থাকবে (রিপোর মূল ফোল্ডারের png-গুলোই আসল)
        print('ℹ Pillow নেই — আইকন বানানো বাদ (রিপোর আইকনই থাকবে)')
    json.dump(MANIFEST, open(os.path.join(pwa, 'manifest.webmanifest'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    ver = hashlib.sha1(html.encode('utf-8')).hexdigest()[:10]
    sw = rd('sw.js').replace('{{VER}}', ver)
    open(os.path.join(pwa, 'sw.js'), 'w', encoding='utf-8').write(sw)
    open(os.path.join(pwa, '.nojekyll'), 'w').write('')
    shutil.copy(os.path.join(SRC, 'pwa-README.md'), os.path.join(pwa, 'README.md'))
    print('built', len(html) // 1024, 'KB  ver', ver)

if __name__ == '__main__':
    main()
