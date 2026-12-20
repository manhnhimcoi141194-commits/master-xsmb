"""Refresh only finalized, exact-date ROYAL STL results from Minh Ngọc."""
import datetime as dt, html, json, pathlib, re, sys, urllib.request
from html.parser import HTMLParser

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

def fetch(region,day):
    _,slug=station(region,day);path='mien-bac' if region=='mb' else 'mien-nam/'+slug
    url='https://www.minhngoc.net.vn/ket-qua-xo-so/'+path+'/'+day.strftime('%d-%m-%Y')+'.html'
    request=urllib.request.Request(url,headers={'User-Agent':'ROYAL-STL Result Sync/1.0','Accept':'text/html'})
    with urllib.request.urlopen(request,timeout=18) as f:
        if f.status!=200:raise ValueError(f'HTTP {f.status}')
        return parse_page(f.read(3_000_000).decode(f.headers.get_content_charset() or 'utf-8','replace'),region,day)

def update():
    feed=json.loads(FEED.read_text());now=dt.datetime.now(VN);changed=False
    for region, cutoff in [('mb',dt.time(18,40)),('mn',dt.time(17,10))]:
        last=dt.date.fromisoformat(feed[region][-1]['row'][0]);end=now.date()-(dt.timedelta(days=1) if now.time()<cutoff else dt.timedelta())
        for _ in range(14):
            day=last+dt.timedelta(days=1)
            if day>end:break
            try:record=fetch(region,day)
            except Exception as e:
                print(region,day,'chưa xác nhận:',str(e),file=sys.stderr);break
            feed[region].append(record);last=day;changed=True;print(region,day,'đã cập nhật')
    if changed:
        temp=FEED.with_suffix('.tmp');temp.write_text(json.dumps(feed,ensure_ascii=False,separators=(',',':'))+'\n');temp.replace(FEED)
if __name__=='__main__':update()
