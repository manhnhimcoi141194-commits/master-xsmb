"""Refresh finalized exact-date results; never replace a saved draw."""
import datetime as dt, html, json, pathlib, re, sys, urllib.request
from html.parser import HTMLParser
from concurrent.futures import ThreadPoolExecutor

ROOT=pathlib.Path(__file__).resolve().parent
FEED=ROOT/'stl-results.json'
VN=dt.timezone(dt.timedelta(hours=7))
STATIONS=['Đồng Tháp','Vũng Tàu','Sóc Trăng','Bình Thuận','Trà Vinh','Hậu Giang','Kiên Giang']
SLUGS=['dong-thap','vung-tau','soc-trang','binh-thuan','tra-vinh','hau-giang','kien-giang']
LABELS=['Giải ĐB','Giải nhất','Giải nhì','Giải ba','Giải tư','Giải năm','Giải sáu','Giải bảy','Giải 8']
COUNTS={'mb':[1,1,2,6,4,6,3,4],'mn':[1,1,1,2,7,1,3,1,1]}
WIDTHS={'mb':[5,5,5,5,4,4,3,2],'mn':[6,5,5,5,5,4,4,3,2]}
class VisibleText(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True);self.parts=[];self.skip=0
    def handle_starttag(self,tag,attrs):
        if tag in ('script','style','noscript'):self.skip+=1
    def handle_endtag(self,tag):
        if tag in ('script','style','noscript'):self.skip=max(0,self.skip-1)
    def handle_data(self,data):
        if not self.skip:self.parts.append(data)

def station(region, day):
    return ('Miền Bắc','mien-bac') if region=='mb' else (STATIONS[day.weekday()],SLUGS[day.weekday()])

def parse_page(page, region, day):
    p=VisibleText();p.feed(page);text=re.sub(r'\s+',' ', ' '.join(p.parts))
    name,slug=station(region,day);date=day.strftime('%d/%m/%Y')
    head=re.search(r'KẾT QUẢ XỔ SỐ\s+'+re.escape(name)+r'\s*[-–]\s*'+re.escape(date)+r'(?!\d)',text,re.I)
    if not head:raise ValueError('Không đúng đài/ngày')
    segment=re.split(r'KẾT QUẢ XỔ SỐ\s+',text[head.end():],maxsplit=1,flags=re.I)[0]
    # Match each named prize and require its exact number and width, including leading zero.
    out=[]
    for label,count,width in zip(LABELS,COUNTS[region],WIDTHS[region]):
        pattern=r'(?<!\w)'+re.escape(label)+r'\s*[:：]?\s*'
        hits=list(re.finditer(pattern,segment,re.I))
        if len(hits)!=1:raise ValueError('Thiếu/nhầm giải: '+label)
        tail=segment[hits[0].end():]
        nums=re.match(r'(?:[0-9]{'+str(width)+r'}(?![0-9])\s*){'+str(count)+r'}',tail)
        if not nums:raise ValueError('Giải chưa đủ: '+label)
        if re.match(r'[0-9]',tail[nums.end():]):raise ValueError('Thừa số: '+label)
        out.extend(re.findall(r'[0-9]+',nums.group()))
    return {'row':[day.isoformat(),*out],'station':slug,'source':'Minh Ngọc'}

def fetch_minhngoc(region,day):
    _,slug=station(region,day);path='mien-bac' if region=='mb' else 'mien-nam/'+slug
    url='https://www.minhngoc.net.vn/ket-qua-xo-so/'+path+'/'+day.strftime('%d-%m-%Y')+'.html'
    return parse_page(read_page(url),region,day)

def read_page(url):
    request=urllib.request.Request(url,headers={'User-Agent':'ROYAL-STL Result Sync/1.0','Accept':'text/html'})
    with urllib.request.urlopen(request,timeout=18) as f:
        if f.status!=200:raise ValueError(f'HTTP {f.status}')
        return f.read(3_000_000).decode(f.headers.get_content_charset() or 'utf-8','replace')

class KQNetParser(HTMLParser):
    """Read only the exact-date table, using prize-group and position metadata."""
    GROUPS=['db','g1','g2','g3','g4','g5','g6','g7']
    VOID={'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}
    def __init__(self,day):
        super().__init__(convert_charrefs=True)
        self.target='kq-xsmb-'+day.isoformat()
        self.stack=[];self.matches=0;self.heading=[];self.slots={};self.invalid=False
    def handle_starttag(self,tag,attrs):
        a=dict(attrs);parent=self.stack[-1] if self.stack else ('',False,False,False,None)
        active=parent[1] or a.get('id')==self.target
        if a.get('id')==self.target:self.matches+=1
        table=active and (parent[2] or (tag=='table' and 'table-result' in a.get('class','').split()))
        heading=active and (parent[3] or tag=='h2')
        slot=parent[4]
        if table and tag=='span' and 'lh-n' in a.get('class','').split():
            m=re.fullmatch(r'xsmb\|([a-z0-9]+)\|(\d+)',a.get('data-lh',''))
            if not m or m[1] not in self.GROUPS:self.invalid=True
            else:
                g=self.GROUPS.index(m[1]);j=int(m[2]);slot=(g,j)
                if j>=COUNTS['mb'][g] or slot in self.slots:self.invalid=True
                else:self.slots[slot]=[]
        if tag not in self.VOID:self.stack.append((tag,active,table,heading,slot))
    def handle_startendtag(self,tag,attrs):
        self.handle_starttag(tag,attrs)
        if tag not in self.VOID:self.handle_endtag(tag)
    def handle_endtag(self,tag):
        for i in range(len(self.stack)-1,-1,-1):
            if self.stack[i][0]==tag:
                del self.stack[i:];break
    def handle_data(self,data):
        if not self.stack:return
        _,active,table,heading,slot=self.stack[-1]
        if active and heading:self.heading.append(data)
        if table and slot in self.slots:self.slots[slot].append(data)

def parse_kqnet(page,day):
    p=KQNetParser(day);p.feed(page)
    heading=' '.join(p.heading)
    if p.matches!=1 or 'XSMB' not in heading or not re.search(r'(?<!\d)'+re.escape(day.strftime('%d/%m/%Y'))+r'(?!\d)',heading):
        raise ValueError('Ketquaxoso.net: sai ngày')
    if p.invalid or len(p.slots)!=27:raise ValueError('Ketquaxoso.net: thiếu/trùng vị trí giải')
    nums=[]
    for g,count in enumerate(COUNTS['mb']):
        for j in range(count):
            value=''.join(p.slots[(g,j)]).strip()
            if not re.fullmatch(r'[0-9]{'+str(WIDTHS['mb'][g])+r'}',value):raise ValueError('Ketquaxoso.net: giải chưa đủ')
            nums.append(value)
    return {'row':[day.isoformat(),*nums],'station':'mien-bac','source':'Ketquaxoso.net'}

def fetch_kqnet(day):
    return parse_kqnet(read_page('https://ketquaxoso.net/xsmb-'+day.strftime('%d-%m-%Y')),day)

def parse_xsviet(page,day):
    """Exact-date station table, rejects placeholder, wrong station, and partial results."""
    p=VisibleText();p.feed(page);text=re.sub(r'\s+', ' ', ' '.join(p.parts))
    name,slug=station('mn',day);date=day.strftime('%d/%m/%Y')
    head=re.search(r'Kết quả xổ số\s+'+re.escape(name)+r'\s+ngày\s+'+re.escape(date)+r'(?!\d)',text,re.I)
    if not head:raise ValueError('XS Việt: sai đài/ngày')
    tail=text[head.end():]
    # Scope to the single station table before the head/tail statistics.
    table=re.search(r'Giải\s+'+re.escape(name)+r'\s+(.*?)(?=Lô tô\s+'+re.escape(name)+r'|Cập nhật lúc|Kỳ trước|$)',tail,re.I)
    if not table:raise ValueError('XS Việt: bảng chưa đủ')
    labels=['G.ĐB (Giải Đặc biệt)','G.1 (Giải Nhất)','G.2 (Giải Nhì)','G.3 (Giải Ba)','G.4 (Giải Tư)','G.5 (Giải Năm)','G.6 (Giải Sáu)','G.7 (Giải Bảy)','G.8 (Giải Tám)']
    out=[]
    for label,count,width in zip(labels,COUNTS['mn'],WIDTHS['mn']):
        hits=list(re.finditer(re.escape(label)+r'\s*',table[1],re.I))
        if len(hits)!=1:raise ValueError('XS Việt: thiếu/trùng '+label)
        nums=re.match(r'(?:[0-9]{'+str(width)+r'}(?![0-9])\s*){'+str(count)+r'}',table[1][hits[0].end():])
        if not nums:raise ValueError('XS Việt: chưa đủ '+label)
        remainder=table[1][hits[0].end()+nums.end():]
        if re.match(r'[0-9]',remainder):raise ValueError('XS Việt: thừa số '+label)
        out.extend(re.findall(r'[0-9]+',nums.group()))
    return {'row':[day.isoformat(),*out],'station':slug,'source':'XS Việt'}

def fetch_xsviet(day):
    _,slug=station('mn',day)
    return parse_xsviet(read_page('https://xsviet.com/xsmn/'+slug+'/'+day.strftime('%d-%m-%Y')+'/'),day)

def fetch(region,day):
    records=[];errors=[]
    with ThreadPoolExecutor(max_workers=2) as pool:
        fallback=('Ketquaxoso.net',pool.submit(fetch_kqnet,day)) if region=='mb' else ('XS Việt',pool.submit(fetch_xsviet,day))
        jobs=[('Minh Ngọc',pool.submit(fetch_minhngoc,region,day)),fallback]
        for source,job in jobs:
            try:records.append(job.result())
            except Exception as e:errors.append(source+': '+str(e))
    if not records:raise ValueError(' | '.join(errors))
    if any(r['row']!=records[0]['row'] for r in records):raise ValueError('Nguồn khác nhau, không ghi đè')
    if errors:print(day,'; '.join(errors),file=sys.stderr)
    return {**records[0],'source':' + '.join(r['source'] for r in records)}
def update():
    feed=json.loads(FEED.read_text());now=dt.datetime.now(VN);changed=False
    for region,cutoff in [('mb',dt.time(18,35)),('mn',dt.time(17,10))]:
        existing={r['row'][0] for r in feed[region]}
        end=now.date()-(dt.timedelta(days=1) if now.time()<cutoff else dt.timedelta())
        # Fetch the latest missing day first; an older missing day never blocks today's result.
        if not existing:begin=end
        else:begin=max(dt.date.fromisoformat(min(existing)),end-dt.timedelta(days=13))
        days=[begin+dt.timedelta(days=i) for i in range(max(0,(end-begin).days+1))]
        days.reverse()
        for day in days:
            if day.isoformat() in existing:continue
            try:record=fetch(region,day)
            except Exception as e:
                print(region,day,'chưa xác nhận:',str(e),file=sys.stderr)
                continue
            feed[region].append(record);existing.add(day.isoformat());changed=True
            print(region,day,'đã cập nhật',record['source'])
        feed[region].sort(key=lambda r:r['row'][0])
    if changed:
        temp=FEED.with_suffix('.tmp');temp.write_text(json.dumps(feed,ensure_ascii=False,separators=(',',':'))+'\n');temp.replace(FEED)
if __name__=='__main__':update()
