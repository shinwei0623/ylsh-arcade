import math,os,numpy as np
from PIL import Image
Z=11;N=2**Z;TS=256
cache={}
def tilearr(x,y):
    k=(x,y)
    if k not in cache:
        f=f'trgb/tiles/{Z}/{x}/{y}.png'
        if os.path.exists(f):
            a=np.asarray(Image.open(f).convert('RGB')).astype(np.float64)
            cache[k]=-10000+(a[...,0]*65536+a[...,1]*256+a[...,2])*0.1
        else: cache[k]=None
    return cache[k]
def elev(lat,lon):
    x=(lon+180)/360*N*TS; y=(1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)/2*N*TS
    out=np.zeros_like(x)
    tx=(x//TS).astype(int); ty=(y//TS).astype(int)
    for k in set(zip(tx.ravel(),ty.ravel())):
        a=tilearr(*k); m=(tx==k[0])&(ty==k[1])
        if a is None: continue
        px=np.clip(x[m]-k[0]*TS,0,TS-1.001); py=np.clip(y[m]-k[1]*TS,0,TS-1.001)
        x0=px.astype(int);y0=py.astype(int);fx=px-x0;fy=py-y0;x1=np.minimum(x0+1,TS-1);y1=np.minimum(y0+1,TS-1)
        out[m]=(a[y0,x0]*(1-fx)*(1-fy)+a[y0,x1]*fx*(1-fy)+a[y1,x0]*(1-fx)*fy+a[y1,x1]*fx*fy)
    return np.maximum(out,0)
def render(name,lat,lon,hd,eyeH=8,d0=400.0,fov=64,exag=1.6,sun=(110,25),Wp=720,Hp=300,fogk=16000):
    ang=np.radians(hd+np.linspace(-fov/2,fov/2,Wp))
    focal=(Wp/2)/math.tan(math.radians(fov/2))
    ez=float(elev(np.array([lat]),np.array([lon]))[0])+eyeH
    y0=Hp-8
    ybuf=np.full(Wp,float(Hp));first=np.zeros((Hp,Wp),bool);step0=True;img=np.ones((Hp,Wp));alpha=np.zeros((Hp,Wp))
    sa,se=np.radians(sun[0]),np.radians(sun[1]);L=np.array([np.sin(sa)*np.cos(se),np.cos(sa)*np.cos(se),np.sin(se)])
    d=d0;coslat=math.cos(math.radians(lat))
    while d<85000:
        dlat=d*np.cos(ang)/111320;dlon=d*np.sin(ang)/(111320*coslat)
        la=lat+dlat;lo=lon+dlon
        e=elev(la,lo)
        h=40.0
        ex=elev(la,lo+h/(111320*coslat))-e;ny=elev(la+h/111320,lo)-e
        nrm=np.stack([-ex/h*1.4,-ny/h*1.4,np.ones_like(e)]);nrm/=np.linalg.norm(nrm,axis=0)
        shade=np.clip(L@nrm.reshape(3,-1),0,1)
        he=e-d*d/(2*6371000)*0.87
        ys=y0-(he-ez)/d*focal*exag
        val=0.10+0.30*shade
        fog=1-np.exp(-d/fogk);val=val*(1-fog)+1.0*fog
        for c in np.nonzero(ys<ybuf)[0]:
            a=int(max(ys[c],0));b=int(ybuf[c])
            if a<b:
                img[a:b,c]=val[c];alpha[a:b,c]=1
                if step0: first[a:b,c]=True
            ybuf[c]=ys[c]
        d+=max(25.0,d*0.006);step0=False
    from scipy.ndimage import gaussian_filter1d
    bl=gaussian_filter1d(img,12,axis=1);img[first]=bl[first]
    # darken toward bottom of first-fill to read as foreground slope
    yy=np.arange(Hp)[:,None]/Hp;img[first]=(img*(1-.25*yy))[first]
    g=(np.clip(img,0,1)*255).astype(np.uint8);A=(alpha*255).astype(np.uint8)
    im=Image.merge('LA',(Image.fromarray(g),Image.fromarray(A))).convert('RGBA')
    im.save(f'out_{name}.png');im.save(f'/home/claude/zheyi-act1/tex/sky_{name}.webp','WEBP',quality=85)
    print(name,'eye',round(ez),'m',os.path.getsize(f'/home/claude/zheyi-act1/tex/sky_{name}.webp')//1024,'KB')
V={'lanyang':(24.665,121.655,240,80,3500),'taroko':(24.17,121.52,268,350,5000),'hehuan':(24.06,121.16,70,250,6000),'yilan':(24.755,121.745,285,30,2500)}
for k,(la,lo,hd,eh,d0) in V.items(): render(k,la,lo,hd,eyeH=eh,d0=d0)
