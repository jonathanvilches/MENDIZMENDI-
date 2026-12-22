# EL ICONO DE HERRI PILOTA, CON LOS PELOTARIS DE LA PORTADA (el autor, 22 dic 2026: «quiero cambiar el icono de app por la portada que tenemos ahora en el
# juego», «pero que ocupe bien todo», «no lo apañes»). La portada es apaisada: en vez de recortarla, se separa a los cinco —de la propia portada, a toda su
# resolución, con pelo y todo— y se colocan en cuadrado, como una foto de equipo, con las caras grandes, sobre su mismo fondo y sus focos.
# Paso 1, este: los recortes. Paso 2: tools/pilota-icono-monta.py. Paso 3: node tools/pilota-icono.mjs (los tamaños de la web) y, desde tiendas/, npm run iconos.
# Uso: en una carpeta con portada.png (src/assets/pelota/fondos/hp/leyendas.webp a 2800 px de ancho):  python pilota-icono-recorta.py   (opencv y numpy)
# (las medidas, sobre la portada a 1400 px de ancho; si la portada cambia de postura, hay que volver a medirlas)
import cv2, numpy as np, concurrent.futures as cf
S=2; im=cv2.imread('portada.png'); H,W=im.shape[:2]
MI=[(826,190),(847,209),(845,232),(835,246),(805,263),(762,294),(755,325),(760,351),(776,378),(778,398),(801,440),(806,470)]   # contorno izquierdo del del centro
MD=[(1025,476),(1069,467),(1075,440),(1069,409),(1056,375),(1038,336),(1027,309),(1015,293)]
PI=[(605,305),(593,321),(593,340),(605,382),(614,401),(635,455),(643,498),(635,521)]
BD=[(1169,313),(1196,340),(1211,371),(1219,386),(1242,425),(1251,455),(1246,475),(1208,478)]
P={
'centro':(MI+[(806,500),(1000,500),(998,470)]+MD[1:]+[(1008,286),(958,271),(933,256),(931,225),(938,205),(948,190),(950,171),(950,157),(961,121),(958,84),(942,71),(923,59),(904,57),(878,53),(858,63),(839,75),(828,82),(818,103),(822,125),(826,151)],160),
'coleta':([(630,285),(628,262),(616,232),(612,205),(614,198),(620,182),(635,136),(641,113),(658,98),(681,91),(701,96),(708,107),(735,111),(755,128),(764,155),(762,202),(766,225),(760,255),(745,240),(726,261),(726,280),(735,286),(762,296)]+MI[6:]+[(806,520)]+[(640,521),(643,498),(635,455),(614,401),(605,382),(593,340),(593,321),(605,305),(635,296),(658,276),(664,262),(650,262)],270),
'pelirrojo':([(468,159),(476,140),(493,121),(518,107),(543,106),(566,117),(585,128),(605,144),(603,171),(596,205),(589,232),(572,255),(574,290),(585,294),(601,305)]+PI[1:]+[(620,540),(466,540),(472,501),(462,448),(443,405),(428,359),(427,336),(439,313),(470,298),(497,278),(506,267),(506,248),(481,225),(481,205),(483,199),(472,182)],250),
'mono':([(1006,159),(1011,125),(1023,113),(1025,94),(1042,75),(1065,66),(1088,64),(1115,75),(1135,98),(1144,125),(1140,151),(1127,163),(1131,192),(1123,221),(1110,228),(1102,255),(1110,288),(1138,305)]+BD+[(1177,500),(1030,500)]+MD+[(1019,292),(1038,280),(1046,275),(1048,259),(1027,240),(1011,225),(1010,186)],240),
'rizado':([(1162,171),(1165,148),(1181,128),(1208,119),(1231,115),(1258,123),(1279,140),(1290,159),(1288,194),(1289,217),(1281,236),(1269,240),(1265,263),(1269,298),(1315,315),(1342,340),(1362,371),(1373,396),(1392,425),(1399,459),(1392,476),(1358,479),(1336,501),(1338,540),(1190,540),(1185,478)]+BD[::-1]+[(1160,310),(1169,301),(1192,288),(1200,275),(1198,259),(1181,244),(1175,225),(1177,201),(1165,190)],250)}
def uno(k):
    pts,pelo=P[k]; poly=np.array([(int(x*S),int(y*S)) for x,y in pts],np.int32)
    x0,y0=np.maximum(poly.min(0)-50,0); x1=min(W,poly[:,0].max()+50); y1=min(H,poly[:,1].max()+10); c=im[y0:y1,x0:x1].copy(); q=poly-[x0,y0]; m=np.zeros(c.shape[:2],np.uint8); cv2.fillPoly(m,[q],255)
    el=lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*n+1,2*n+1)); ys=np.arange(m.shape[0])[:,None]+y0; arriba=ys<pelo*S
    dil=np.where(arriba,cv2.dilate(m,el(26)),cv2.dilate(m,el(9))); ero=np.where(arriba,cv2.erode(m,el(30)),cv2.erode(m,el(9)))
    if y1<H: ero[-12:]=np.maximum(ero[-12:],m[-12:])
    g=np.where(dil==0,0,np.where(ero>0,1,np.where(m>0,3,2))).astype(np.uint8)
    cv2.setRNGSeed(1); b=np.zeros((1,65)); f=np.zeros((1,65)); cv2.grabCut(c,g,None,b,f,6,cv2.GC_INIT_WITH_MASK)
    a=np.where((g==1)|(g==3),255,0).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(a); a=np.where(l==1+np.argmax(st[1:,4]),255,0).astype(np.uint8)
    inv=255-a; n,l,st,_=cv2.connectedComponentsWithStats(inv);  # agujeros pequeños fuera
    for i in range(1,n):
        if st[i,4]<500: a[l==i]=255
    a=cv2.GaussianBlur(a,(0,0),1.5); a=np.clip((a.astype(np.float32)-110)*2.2,0,255).astype(np.uint8)
    cv2.imwrite(k+'.png',np.dstack([c,a])); return k,x0/S,y0/S,c.shape
with cf.ProcessPoolExecutor(3) as e:
    import json; R=list(e.map(uno,P)); json.dump({k:[float(x),float(y)] for k,x,y,_ in R},open('sitios.json','w')); print(R)
