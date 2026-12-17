"""Bounded metadata-only discovery for public DAWN production assets."""
import hashlib, json, re, time, urllib.request, urllib.error
from urllib.parse import urljoin, urlsplit, urlunsplit
from html.parser import HTMLParser
from pathlib import Path
ORIGIN="https://dawn.xyz"
LIMIT=80
MAX_BYTES=12*1024*1024
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs): return None
opener=urllib.request.build_opener(NoRedirect())
def safe(base,ref):
    try:
        u=urlsplit(urljoin(base,ref.strip()))
        if u.scheme!="https" or u.netloc!="dawn.xyz" or u.query: return None
        return urlunsplit((u.scheme,u.netloc,u.path,"",""))
    except ValueError: return None
class Tags(HTMLParser):
    def __init__(self): super().__init__(); self.refs=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="script" and a.get("src"): self.refs.append(a["src"])
        if tag=="link" and a.get("href") and set(a.get("rel","").split()) & {"modulepreload","preload","stylesheet","manifest"}: self.refs.append(a["href"])
        if tag=="a" and a.get("href"): self.refs.append(a["href"])
queue=[ORIGIN+x for x in ("/","/download","/privacy","/robots.txt","/sitemap.xml","/.vite/manifest.json","/manifest.json","/assets/phone/iphone-16-pro-natural-titanium.webp")]
seen=set(); records=[]; edges=[]; stopped=False
def add(base,ref,kind):
    u=safe(base,ref)
    if not u:return
    edges.append({"from":base,"to":u,"kind":kind})
    if u not in seen and u not in queue and len(queue)<LIMIT:queue.append(u)
while queue and len(seen)<LIMIT:
    url=queue.pop(0)
    if url in seen:continue
    seen.add(url); row={"url":url}; records.append(row)
    try:
        req=urllib.request.Request(url,headers={"User-Agent":"DAWN-Recovery-Metadata/1.0","Accept":"*/*"})
        with opener.open(req,timeout=12) as res:
            row["status"]=res.status; row["type"]=res.headers.get("Content-Type","")
            data=res.read(MAX_BYTES+1); header=res.headers.get("SourceMap") or res.headers.get("X-SourceMap")
        if len(data)>MAX_BYTES:row["result"]="size_limit";continue
        row.update(bytes=len(data),sha256=hashlib.sha256(data).hexdigest())
        typ=row["type"].lower(); path=urlsplit(url).path
        if "text/html" in typ:
            if path.endswith((".map",".js",".css",".json")):row["result"]="html_fallback";continue
            p=Tags();p.feed(data.decode("utf-8","replace"))
            for ref in p.refs:
                u=safe(url,ref)
                if u and (urlsplit(u).path.endswith((".js",".mjs",".css",".json")) or urlsplit(u).path in ("/","/download","/privacy")):add(url,ref,"html")
        elif path.endswith(".map"):
            try:
                m=json.loads(data); valid=m.get("version")==3 and (isinstance(m.get("sources"),list) or isinstance(m.get("sections"),list))
                row.update(valid_map=valid,source_count=len(m.get("sources",[])),embedded_source_count=sum(isinstance(x,str) for x in (m.get("sourcesContent") or [])))
            except (ValueError,AttributeError,TypeError):row["valid_map"]=False
        elif path.endswith((".js",".mjs",".css")) or "javascript" in typ or "text/css" in typ:
            source=data.decode("utf-8","replace")
            if header:add(url,header,"map_header")
            for ref in re.findall(r"sourceMappingURL\s*=\s*([^\s*]+)",source):
                if ref.startswith("data:"):row["inline_map_marker"]=True
                else:add(url,ref,"map_comment")
            add(url,url+".map","adjacent_map_candidate")
            for ref in re.findall(r"""["']((?:\.{1,2}/|/assets/)[^"' \n]+\.(?:m?js|css))["']""",source):
                add(url,ref,"heuristic_chunk_reference")
            row["dynamic_import_markers"]=len(re.findall(r"\bimport\s*\(",source))
            row["vite_markers"]=len(re.findall(r"__vitePreload|__vite__mapDeps",source))
        elif path.endswith("manifest.json"):
            try:
                manifest=json.loads(data)
                if isinstance(manifest,dict):
                    for v in manifest.values():
                        if isinstance(v,dict) and isinstance(v.get("file"),str):add(ORIGIN+"/",v["file"],"manifest_file")
            except ValueError:row["result"]="invalid_json"
    except urllib.error.HTTPError as e:
        row["status"]=e.code
        if e.code in (403,429):stopped=True;break
        if e.code in (301,302,303,307,308) and e.headers.get("Location"):add(url,e.headers["Location"],"redirect")
    except (OSError,ValueError) as e:row["error"]=type(e).__name__
    finally:time.sleep(.25)
out={"origin":ORIGIN,"records":records,"edges":edges,"stopped_on_restriction":stopped,"pending":len(queue),"limit":LIMIT}
p=Path("evidence/local/discovery.json");p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(out,indent=2))
print(json.dumps(out,indent=2))
