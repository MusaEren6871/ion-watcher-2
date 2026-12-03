/**
 * Reaktör tüneli — gerçek zamanlı WebGL parça gölgelendiricisi.
 * Reaktör çekirdeğine uzanan, on iki yüzlü (dodekagon) kesitli uzun bir erişim tünelinin
 * eksenindeyiz. Tünel belirli aralıklarla yapısal kaburgalarla (rib) bölünür; her kaburganın
 * iç yüzünde parçalı bir ışık şeridi vardır. Duvarlar panellerle kaplıdır; köşe kanallarında
 * ışık akar, enerji darbeleri kaburgadan kaburgaya tünelin derinliğine doğru ilerler.
 * Kesişim analitiktir (raymarch yok): kamera eksende olduğu için ışının çarptığı yüz,
 * kaburga iç yüzü ve kaburga yan yüzü doğrudan hesaplanır — mobilde de ucuzdur.
 * Aynı kod `ARKAPLAN-URETIM/genT.html` ile 4K yedek görseli üretmek için de kullanılır (uOff).
 */

export const CORE_TUNNEL_VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

export const CORE_TUNNEL_FRAG = `
precision highp float;
uniform vec2 uRes; uniform vec2 uOff; uniform float uTime; uniform float uFov;
uniform float uTravel; uniform float uSpin; uniform float uSurge; uniform float uPower;
#define PI 3.14159265
const float NF=12.;                       // kesit yüz sayısı
const float RW=1.0, RR=.86, L=1.6, W=.24;  // duvar ve kaburga iç yarıçapı (apotem), kaburga aralığı ve kalınlığı
const float S=19.2, VP=6.5;               // enerji darbesi aralığı ve hızı
vec3 C1=vec3(1.,113.,194.)/255.; vec3 C3=vec3(1.,160.,231.)/255.; vec3 C4=vec3(0.,190.,255.)/255.;
vec3 C5=vec3(52.,220.,255.)/255.; vec3 CW=vec3(.90,.98,1.);

float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}

// k. kaburganın ışık şiddeti: taban durum (bazıları sönük) + tünelin derinliğine ilerleyen darbeler
float ribI(float k){
 float b=mix(.18,1.,step(.2,h21(vec2(k,1.))));
 b*=.88+.12*sin(uTime*(1.3+2.*h21(vec2(k,2.)))+k*1.7);
 float x=fract((k*L+VP*uTime)/S); float dd=min(x,1.-x)*S;
 float pulse=exp(-dd*dd/1.1);
 return uPower*(.55*b+pulse*(1.3+1.6*uSurge));
}
float fall(float d){return 1./(1.+d*d*5.);}   // şerit ışığının duvar boyunca sönümü

vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}

void main(){
 vec2 FC=gl_FragCoord.xy+uOff;
 vec2 p=(FC-.5*uRes)/uRes.y;
 vec3 rd=normalize(vec3(p*2.*uFov,-1.));
 float cs=cos(uSpin), sn=sin(uSpin);
 vec2 d2=mat2(cs,-sn,sn,cs)*rd.xy;           // tünel kendi ekseni çevresinde döner
 float zc=-uTravel;                          // kameranın tünel içindeki konumu (−z: derinlik)
 float sec=2.*PI/NF;
 float phi=atan(d2.y,d2.x);
 float k=floor(phi/sec); float th=(k+.5)*sec; vec2 n=vec2(cos(th),sin(th));
 float s=max(dot(d2,n),1e-4);
 float uF=dot(d2,vec2(-n.y,n.x))/s/(2.*tan(PI/NF));   // yüz üzerinde enine konum (−.5..+.5)
 float face=mod(k,NF);
 float t1=RW/s, t2=RR/s;
 float z2=zc+rd.z*t2;
 float kr=floor(z2/L+.5); float m=z2-kr*L;
 float t; vec3 col=vec3(0.); vec3 emis=vec3(0.);
 float aa=clamp(t2*.012,.004,.2);
 if(abs(m)<W*.5){
  // --- kaburga iç yüzü: parçalı ışık şeridi
  t=t2; float I=ribI(kr);
  float seg=fract((uF+.5)*4.); float gap=smoothstep(.0,.06+aa,seg)*smoothstep(1.,.94-aa,seg);
  float lineW=.010+aa*.3;
  emis+=(CW*exp(-m*m/(lineW*lineW))*1.5+C5*exp(-m*m/(.045*.045))*.5)*I*gap;
  float edge=smoothstep(W*.5-.012-aa*.2,W*.5,abs(m));                       // kaburga kenarı pahı
  vec3 alb=vec3(.05,.065,.085)*(.8+.4*h21(vec2(kr,face)));
  col+=alb*(I*.9+.05)+C4*edge*I*.10;
 } else {
  float kb=floor((z2-W*.5)/L); float zb=kb*L+W*.5;
  float tb=t2+(zb-z2)/rd.z;
  if(tb<t1){
   // --- kaburga yan yüzü (kameraya bakar): bir sonraki kaburganın ışığıyla aydınlanır
   t=tb; float r=tb*s;                       // yarıçap: RR..RW
   float rr=(r-RR)/(RW-RR);
   float I0=ribI(kb), I1=ribI(kb+1.);
   float rad=fract((uF+.5)*6.); float seam=1.-smoothstep(.02,.06+aa,min(rad,1.-rad));
   vec3 alb=vec3(.06,.075,.095)*(1.-seam*.6);
   col+=alb*(I1*fall(L-W)*1.6+.04);
   col+=(C5*.8+CW*.4)*exp(-rr/.06)*I0*.35;                                       // iç kenarda şeridin taşan ışığı
   float bolt=step(.75,h21(vec2(floor((uF+.5)*12.),kb)))*smoothstep(.09,.05,length(vec2(fract((uF+.5)*12.)-.5,(rr-.6)*2.2)));
   emis+=C4*bolt*I0*.25;
  } else {
   // --- duvar: paneller, pencere ışıkları, köşe kanallarında akan ışık
   t=t1; float zt=zc+rd.z*t1;
   float ks=floor(zt/L); float zr=zt-ks*L;          // kaburgalar arası konum
   float zp=clamp((zr-W*.5)/(L-W),0.,1.);
   vec2 g=vec2((uF+.5)*4.,zp*3.); vec2 cell=floor(g); vec2 f=fract(g);
   float h=h21(cell+vec2(face*7.,ks*13.));
   if(h>.7){ g*=vec2(2.,2.); cell=floor(g); f=fract(g); h=h21(cell+vec2(face*5.,ks*11.)+.5); }
   vec2 e=min(f,1.-f); float seam=1.-smoothstep(.03,.07+aa*2.,min(e.x,e.y));
   float I0=ribI(ks), I1=ribI(ks+1.);
   float E=I0*fall(zr-W*.5)+I1*fall(L-W*.5-zr);
   float depth=h21(cell+vec2(3.,face));
   vec3 alb=vec3(.045,.06,.08)*(.55+.8*depth)*(1.-seam*.75);
   float bev=smoothstep(.0,.14,f.y)*(1.-smoothstep(.0,.14,1.-f.y))*(1.-seam);
   col+=alb*(E*1.1+.03)+mix(C4,CW,.3)*bev*E*.035*(.5+depth);
   float win=step(h,.035)*smoothstep(.2,.16,abs(f.x-.5))*smoothstep(.14,.1,abs(f.y-.5));
   emis+=C5*win*(.3+.8*h21(cell+9.))*.55*uPower*(1.+uSurge);
   // köşe kanalları: yüz kenarına yakın iki ince hat, derinliğe doğru akan ışık
   float cx=abs(abs(uF)-.43);
   float lane=step(.35,h21(vec2(face,2.)));
   float line=smoothstep(.022+aa,.006,cx)*lane;
   float flow=pow(fract(zt*.18+uTime*.55+h21(vec2(face,4.))),10.);
   emis+=C4*line*(.10+1.8*flow)*uPower*(1.+1.4*uSurge);
  }
 }
 // --- yürüme yolu (zemin ızgarası) ve boru hatları: tünel yüzeyinden önce gelirse onları çiz
 const float YF=-.62;
 if(d2.y<-1e-4){
  float tf=YF/d2.y;
  if(tf<t){
   t=tf; col=vec3(0.); emis=vec3(0.);
   float x=d2.x*tf; float zt=zc+rd.z*tf;
   float ks=floor(zt/L); float zr=zt-ks*L;
   float E=ribI(ks)*fall(zr)+ribI(ks+1.)*fall(L-zr);
   float fa=clamp(tf*.02,.004,.3);
   vec2 gq=vec2(x,zt)*vec2(14.,9.); vec2 gf=abs(fract(gq)-.5);
   float grate=smoothstep(.36-fa*3.,.46,max(gf.x,gf.y));
   float plate=step(.42,abs(x));                                                  // yolun iki yanında düz saclar
   float sideSeam=smoothstep(.012+fa,.0,abs(abs(x)-.42));
   vec3 alb=mix(vec3(.04,.05,.065)*(1.-grate*.7),vec3(.055,.068,.085),plate);
   col+=alb*(E*1.2+.03);
   col+=mix(C4,CW,.4)*E*.05*exp(-zr*zr/.02)*(1.-plate);                          // kaburga altındaki ışık havuzu (parlak sac)
   // kenar kılavuz ışıkları: derinliğe akan kesik çizgiler
   float gx=abs(abs(x)-.38);
   float dash=step(.55,fract(zt*1.25));
   float flow=pow(fract(zt*.11+uTime*.45),12.);
   emis+=C5*smoothstep(.008+fa,.002,gx)*(dash*.22+.08+1.8*flow)*uPower*(1.+1.4*uSurge);
   emis+=C4*sideSeam*.08*uPower;
  }
 }
 for(int i=0;i<2;i++){
  vec2 c=vec2(i==0?-.6:.6,.5); float r=.032;
  float b=dot(d2,c); float a2=dot(d2,d2); float dsc=b*b-a2*(dot(c,c)-r*r);
  if(dsc>0.){
   float tp=(b-sqrt(dsc))/a2;
   if(tp>0. && tp<t){
    t=tp; col=vec3(0.); emis=vec3(0.);
    vec2 N2=(d2*tp-c)/r; float zt=zc+rd.z*tp;
    float ks=floor(zt/L); float zr=zt-ks*L;
    float E=ribI(ks)*fall(zr)+ribI(ks+1.)*fall(L-zr);
    float sheen=pow(max(dot(N2,-normalize(c)),0.),5.);                            // eksene bakan yüzde metal parlaması
    float rim=pow(1.-abs(dot(N2,normalize(d2))),3.);
    float clamp1=smoothstep(.07,.05,abs(zr-.0))+smoothstep(.07,.05,abs(zr-L));    // kaburgadaki kelepçe
    vec3 base=vec3(.05,.06,.075)*(1.+clamp1*.6);
    col+=base*(E*.9+.04)+mix(C4,CW,.5)*E*(sheen*.5+rim*.12)*(1.-clamp1*.5);
    emis+=C4*clamp1*step(.6,h21(vec2(ks,float(i))))*.25*uPower;
   }
  }
 }
 float fog=exp(-t*.24);
 col*=fog; emis*=exp(-t*.2);
 col+=emis;
 // kaburga şeritlerinin hava içindeki halesi (ışın, kaburga düzlemlerini keserken)
 float k0=floor(zc/L);
 for(int j=0;j<14;j++){
  float kk=k0-float(j); float tz=(kk*L-zc)/rd.z;
  if(tz>t) break;
  if(tz>0.){
   float r=tz*s;
   col+=(C5*.7+CW*.3)*ribI(kk)*exp(-max(RR-r,0.)/.045)*.055*exp(-tz*.2);
  }
 }
 // tünelin sonundaki reaktör çekirdeği: uzakta, küçük ve sönük (logonun okunurluğu için)
 float ang=length(p);
 float glow=exp(-ang/.025)*.22+exp(-ang/.11)*.05;
 col+=mix(C4,CW,.25)*glow*uPower*(.7+.9*uSurge);
 col=aces(col*.95);
 col=pow(col,vec3(1./2.2));
 col+=(h21(FC*.731)-.5)/255.*1.5;
 gl_FragColor=vec4(col,1.);
}`;
