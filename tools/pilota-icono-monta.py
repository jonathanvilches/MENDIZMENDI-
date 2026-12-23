# Paso 2 del icono de Herri Pilota (el 1 y el porqué, en tools/pilota-icono-recorta.py): coloca a los cinco en cuadrado. Deja icono-portada-1024.png (iPhone,
# ordenador), icono-portada-android-1024.png (el grupo más pequeño: Android lo recorta en círculo) e icono-portada-fondo-1024.png: van a investigacion/herri-pilota/
import cv2, numpy as np, json, sys
S=2; N=2048; Z=N/1024; T=json.load(open('sitios.json')); im=cv2.imread('portada.png')
# (sobre 1024: escala respecto a la portada de 1400, y dónde caen el centro de la cara —x— y lo alto del pelo —y—)
C={'coleta':(700,91),'mono':(1065,64),'pelirrojo':(540,106),'rizado':(1228,115),'centro':(888,50)}
A={'coleta':(1.76,326,22),'mono':(1.70,640,10),'pelirrojo':(1.78,186,372),'rizado':(1.78,814,378),'centro':(2.06,502,262)}
def fondo():
    iz=cv2.resize(im[0:860,0:860],(N,N),interpolation=cv2.INTER_CUBIC).astype(np.float32); de=iz[:,::-1].copy(); g=de.max(2); tl=np.dstack([g*1.05,g*.72,g*.18]); x=np.linspace(0,1,N)[None,:,None]; w=1/(1+np.exp(-(x-.5)*14)); f=iz*(1-w)+tl*w
    Y,X=np.mgrid[0:N,0:N]/N; luz=np.zeros((N,N,3),np.float32)
    for (x0,ang,anc,col,fu) in [(.10,.32,.045,(120,30,215),.75),(.22,.22,.03,(130,45,230),.55),(.36,.10,.025,(110,30,190),.45),(.90,-.32,.045,(215,160,20),.75),(.78,-.22,.03,(225,170,40),.5),(.64,-.10,.025,(170,110,20),.4)]:
        d=np.abs(X-(x0+ang*Y)); an=anc*(1+1.6*Y); k=np.clip(1-d/an,0,1)**1.3*np.clip(1-Y/.75,0,1)*fu; luz+=k[...,None]*np.array(col,np.float32)
    halo=np.exp(-(((X-.27)/.3)**2+((Y-.25)/.32)**2))[...,None]*np.array((95,20,150),np.float32)*.55+np.exp(-(((X-.73)/.3)**2+((Y-.25)/.32)**2))[...,None]*np.array((130,95,10),np.float32)*.55
    return np.clip(f*1.15+luz*.8+halo,0,255)
F=fondo()
def lee(k):
    p=cv2.imread(k+'.png',-1)
    if k=='mono':
        ox,oy=T[k]; q=lambda L: np.array([[int((x-ox)*S),int((y-oy)*S)] for x,y in L],np.int32)
        # (lo que en la portada le tapaba el del centro —el hombro y el codo—, seguido con sus mismos colores: queda en sombra, detrás de su cuello)
        m=np.zeros(p.shape[:2],np.uint8); cv2.fillPoly(m,[q([(1000,300),(1021,300),(1031,309),(1043,336),(1061,375),(1074,409),(1080,440),(1074,470),(1064,482),(1000,482)])],255)
        c=cv2.inpaint(p[...,:3],m,7,cv2.INPAINT_TELEA); v=np.zeros_like(m); cv2.fillPoly(v,[q([(1019,296),(1031,309),(1043,336),(1061,375),(1076,409),(1082,440),(1076,470),(1064,482),(1012,482),(1012,300)])],255)
        p[...,:3]=c; p[...,3]=np.maximum(p[...,3],v)
        x0,y0=int((1207-ox)*S),int((380-oy)*S); p[y0:,x0:,3]=0   # (el codo, detrás del de rizos)
    return p
def pon(F,k,sombra=.55):
    p=lee(k).astype(np.float32); e,cx,ty=A[k]; q=e*Z/S; m=np.float32([[q,0,(cx-(C[k][0]-T[k][0])*e)*Z],[0,q,(ty-(C[k][1]-T[k][1])*e)*Z]])
    a=p[...,3:]/255; pm=np.dstack([p[...,:3]*a,a]); r=cv2.warpAffine(pm,m,(N,N),flags=cv2.INTER_AREA if q<1 else cv2.INTER_CUBIC,borderValue=(0,0,0,0)); r=np.clip(r,0,None); a=np.clip(r[...,3:],0,1)
    s=cv2.GaussianBlur(np.roll(a[...,0],int(10*Z),0),(0,0),16*Z)[...,None]*sombra; F=F*(1-s*.85); return F*(1-a)+np.minimum(r[...,:3],255*np.maximum(a,1e-6))
OR=['coleta','mono','pelirrojo','rizado','centro']
def cuadro(esc=1,dy=0):
    global A; B=A; A={k:(e*esc,512+(x-512)*esc,1024-(1024-y)*esc+dy) for k,(e,x,y) in B.items()}
    G=fondo()
    for k in OR: G=pon(G,k)
    A=B; Y=np.linspace(0,1,N)[:,None,None]; G=G*(1-.35*np.clip((Y-.82)/.18,0,1)**1.5); return cv2.resize(np.clip(G,0,255).astype(np.uint8),(1024,1024),interpolation=cv2.INTER_AREA)
o=cuadro(); cv2.imwrite('icono-portada-1024.png',o); an=cuadro(.80,0); cv2.imwrite('icono-portada-android-1024.png',an)
cv2.imwrite('icono-portada-fondo-1024.png',cv2.resize(fondo().astype(np.uint8),(1024,1024),interpolation=cv2.INTER_AREA))
