"""Збирає гру в одну сторінку: python3 build.py тека (типово ../lumi). Поряд кладе sw.js: гра завжди свіжа й відкривається без інтернету."""
import re,sys,pathlib
D=pathlib.Path(__file__).parent;O=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else D.parent/"lumi";O.mkdir(exist_ok=True)
h=(D/"index.html").read_text()
h=h.replace('<link rel="stylesheet" href="game.css">','<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Лумі"><meta name="theme-color" content="#04202e">\n<style>\n'+(D/"game.css").read_text()+"</style>")
h=re.sub(r'<script src="([\w.]+)"></script>',lambda m:"<script>\n"+(D/m[1]).read_text().replace("</script","<\\/script")+"\n</script>\n",h)
h=h.replace("</body>","<script>if(location.protocol==='https:'&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{})</script></body>")
assert 'src="' not in re.sub(r"<script>.*?</script>","",h,flags=re.S) and "sw.js" in h
(O/"index.html").write_text(h)
(O/"sw.js").write_text("""// спершу свіжа гра з мережі, без інтернету остання збережена
const C='lumi';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request,{cache:e.request.mode==='navigate'?'no-cache':'default'}).then(r=>{const c=r.clone();caches.open(C).then(k=>k.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});
""")
print(len(h)//1024,"КБ")
