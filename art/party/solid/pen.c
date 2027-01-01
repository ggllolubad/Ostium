// The pen for solid figures: a small rasteriser and the ink shader's flat part. gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC pen.c -o pen.so -lm
#include <math.h>
#include <string.h>
#include <stdlib.h>
#include <stdint.h>
typedef float f; typedef int32_t i32;
static inline f mn(f a,f b){return a<b?a:b;} static inline f mx(f a,f b){return a>b?a:b;}
static inline f cl(f x,f a,f b){return x<a?a:x>b?b:x;}
static inline f ss(f a,f b,f x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static inline f lp(f a,f b,f t){return a+(b-a)*t;}
static inline uint32_t hs(i32 x,i32 y,i32 z){uint32_t h=(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)z*2147483647u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2246822519u;return h^(h>>13);}
static inline f h1(i32 x,i32 y,i32 z){return (hs(x,y,z)&0xffffff)/16777216.f;}
static f vn(f x,f y,f z){f fx=floorf(x),fy=floorf(y),fz=floorf(z);i32 X=fx,Y=fy,Z=fz;x-=fx;y-=fy;z-=fz;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
 f a=lp(lp(h1(X,Y,Z),h1(X+1,Y,Z),x),lp(h1(X,Y+1,Z),h1(X+1,Y+1,Z),x),y),b=lp(lp(h1(X,Y,Z+1),h1(X+1,Y,Z+1),x),lp(h1(X,Y+1,Z+1),h1(X+1,Y+1,Z+1),x),y);return lp(a,b,z);}
static f fb(f x,f y,f z){return vn(x,y,z)*.53f+vn(x*2.1f+5,y*2.1f,z*2.1f)*.29f+vn(x*4.3f,y*4.3f+9,z*4.3f)*.18f;}
// z-buffer: sx sy in pixels, iz = 1/depth. out: tri (-1 none), b1 b2 perspective-correct, dep
void raster(int nf,const i32*F,const f*sx,const f*sy,const f*iz,int W,int H,i32*tri,f*b1,f*b2,f*dep,int cull){
 #pragma omp parallel num_threads(2)
 {
 #pragma omp for schedule(dynamic,1)
 for(int band=0;band<32;band++){int y0b=(int)((long)H*band/32),y1b=(int)((long)H*(band+1)/32);
  for(long i=(long)y0b*W;i<(long)y1b*W;i++){tri[i]=-1;dep[i]=0;}
  for(int t=0;t<nf;t++){int a=F[3*t],b=F[3*t+1],c=F[3*t+2];f ya=sy[a],yb=sy[b],yc=sy[c];
   f lo=mn(ya,mn(yb,yc)),hi=mx(ya,mx(yb,yc));if(hi<y0b||lo>y1b)continue;
   f xa=sx[a],xb=sx[b],xc=sx[c];f ar=(xb-xa)*(yc-ya)-(xc-xa)*(yb-ya);if(fabsf(ar)<1e-7f)continue;if(cull&&ar>0)continue;
   int X0=(int)ceilf(mn(xa,mn(xb,xc))-.5f),X1=(int)floorf(mx(xa,mx(xb,xc))-.5f),Y0=(int)ceilf(lo-.5f),Y1=(int)floorf(hi-.5f);
   if(X0<0)X0=0;if(X1>=W)X1=W-1;if(Y0<y0b)Y0=y0b;if(Y1>=y1b)Y1=y1b-1;f ia=1/ar;
   for(int y=Y0;y<=Y1;y++){f py=y+.5f;for(int x=X0;x<=X1;x++){f px=x+.5f;
     f w1=((px-xa)*(yc-ya)-(xc-xa)*(py-ya))*ia,w2=((xb-xa)*(py-ya)-(px-xa)*(yb-ya))*ia,w0=1-w1-w2;
     if(w0<0||w1<0||w2<0)continue;f d=w0*iz[a]+w1*iz[b]+w2*iz[c];long i=(long)y*W+x;
     if(d>dep[i]){dep[i]=d;tri[i]=t;if(b1){b1[i]=w1*iz[b]/d;b2[i]=w2*iz[c]/d;}}}}}}
 }}
// light: cube K[6][3] right left above below front behind; key dir, key strength; shadow map orthographic
typedef struct{f K[18];f key[3];f kcol[3];f kk;f amb;f gain;f sm_o[3],sm_u[3],sm_v[3],sm_w[3];f sm_s;i32 sm_n;f sm_bias;f px;f hatch;f grade;f time;}Lt;
static f ramp_th[4]={.17f,.38f,.62f,.86f};
static inline void ramp(const f*R,f t,f soft,f*o){ // five tones, dark first
 f k0=ss(ramp_th[0]-soft,ramp_th[0]+soft,t),k1=ss(ramp_th[1]-soft,ramp_th[1]+soft,t),k2=ss(ramp_th[2]-soft,ramp_th[2]+soft,t),k3=ss(ramp_th[3]-soft,ramp_th[3]+soft,t);
 for(int c=0;c<3;c++){f v=R[c];v=lp(v,R[3+c],k0);v=lp(v,R[6+c],k1);v=lp(v,R[9+c],k2);v=lp(v,R[12+c],k3);o[c]=v;}}
static inline void mixc(f*o,f r,f g,f b,f k){o[0]=lp(o[0],r,k);o[1]=lp(o[1],g,k);o[2]=lp(o[2],b,k);}
// stains: kind (0 blood, 1 mud, 2 soot), place in rest coordinates, reach, how far it runs down
static f ST[400][8];static int nST=0; void stains(int n,const f*a){nST=n>400?400:n;memcpy(ST,a,sizeof(f)*8*nST);}
#define METAL (m==3||m==17||m==18||m==23||m==45||m==46)
// people (people.py): 26 27 28 living skin (tan, fair, brown), 29 black leather, 30 black wool, 31 32 33 hair (black, brown, grey), 34 the white of an eye,
// 35 grey-green wool, 36 velvet, 37 white linen and feather, 38 sinew: lips, wet flesh, 39 brown boot leather, 40 raw linen.
// On leather wr is rubbing (+: edges, toes, the ridges of creases), on cloth and velvet fading or sheen on the ridges (+) and ground-in dirt (-). On skin the vertex number wr is blood under it (+) or stubble (-).
#define FLESH ((m>=26&&m<=28)||m==38||(m>=49&&m<=54)||(m>=60&&m<=66)||m==68||m==69)   // 49 to 54: skin with one of the six inks in it; 60 to 65 the same, dark in itself; 66 weathered tan, 68 the paler heart of a line of lightning, 69 its near white one
#define HAIRY (m>=31&&m<=33)
#define LTHR (m==29||m==39)
#define WOOLLY (m==30||m==35||m==37||m==40||m==41||m==42||m==44||m==48||(m>=55&&m<=59)||m==67)   // 55 to 58: wools dark in themselves; 59 faded violet
// The unlit picture for the game (rig_out.py): BK gets ten numbers a pixel: own colour (rgb, as at the second lightest tone), what the stuff adds to
// the tone, how dark it must be for a pen stroke to be laid here (0..1, 1 never), openness, the normal with its small dents, metal or not.
#define LT0 .62f
// how coarse the pen is: a figure stands about 250 px tall in a fight, where strokes 3 units apart are one grey noise (reviewer, 2026-12-30)
static f GH=2.0f,GM=1.45f; void grain(f h,f m){GH=h;GM=m;}
static f*BK=0; void baketo(f*p){BK=p;}
// how much of a distant light reaches each point (shadow map as in shade); adds to out
void vis(long n,const f*pos,const f*nr,const f*smap,const f*o,const f*u,const f*v,const f*w,f s,int N,f bias,f k,f*out){
 #pragma omp parallel for schedule(static) num_threads(2)
 for(long i=0;i<n;i++){const f*p=pos+3*i,*q=nr+3*i;f a[3]={p[0]+q[0]*2-o[0],p[1]+q[1]*2-o[1],p[2]+q[2]*2-o[2]};f U=(a[0]*u[0]+a[1]*u[1]+a[2]*u[2])*s,V=(a[0]*v[0]+a[1]*v[1]+a[2]*v[2])*s,D=a[0]*w[0]+a[1]*w[1]+a[2]*w[2];
  f h=0;int X0=(int)floorf(U-.5f),Y0=(int)floorf(V-.5f);f fx=U-.5f-X0,fy=V-.5f-Y0;for(int dy=0;dy<2;dy++)for(int dx=0;dx<2;dx++){int X=X0+dx,Y=Y0+dy;f l=(X<0||Y<0||X>=N||Y>=N)?1:(smap[(long)Y*N+X]>D+bias?0:1);h+=l*(dx?fx:1-fx)*(dy?fy:1-fy);}
  out[i]+=h*k;}}
// attributes per vertex A[14]: wx wy wz  nx ny nz  rx ry rz(rest)  u v  ao tb wr ; per face: obj, mat ; per object: OB[4]= rnd, tint, hatch angle, spare
void shade(int W,int H,const i32*tri,const f*b1,const f*b2,const i32*F,const f*A,const i32*obj,const i32*mat,const f*OB,const f*RAMP,const f*smap,const Lt*L,f*rgb,f*nrm,f*pos,f*tone){
 const f IK[3]={.075f,.062f,.06f};
 #pragma omp parallel for schedule(dynamic,16) num_threads(2)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){long i=(long)y*W+x;int t=tri[i];if(t<0){rgb[3*i]=rgb[3*i+1]=rgb[3*i+2]=0;nrm[3*i]=nrm[3*i+1]=nrm[3*i+2]=0;pos[3*i]=pos[3*i+1]=pos[3*i+2]=0;tone[i]=0;continue;}
  f a[14];{const f*p=A+14L*F[3*t],*q=A+14L*F[3*t+1],*r=A+14L*F[3*t+2];f w1=b1[i],w2=b2[i],w0=1-w1-w2;for(int k=0;k<14;k++)a[k]=p[k]*w0+q[k]*w1+r[k]*w2;}
  int o=obj[t],m=mat[t];f rnd=OB[4*o],tint=OB[4*o+1],ha=OB[4*o+2];
  f nl=1/sqrtf(a[3]*a[3]+a[4]*a[4]+a[5]*a[5]+1e-9f);f N[3]={a[3]*nl,a[4]*nl,a[5]*nl};
  f rx=a[6],ry=a[7],rz=a[8],u=a[9],v=a[10],ao=a[11],tb=a[12],wr=a[13];
  // --- surface relief by stuff: pat = tone added, ink = line laid on
  f pat=0,ink=0,bump[2]={0,0};
  if(m==8){ // mail: whole rings, each row lying over the one above and linked through it, on the dark behind
    f P_=5.2f*GM,Q=3.7f*GM;f vv=v/Q;int r0_=(int)floorf(vv);f w_=0,sh_=0;int hit=0;
    for(int dr=-1;dr<=2&&!hit;dr++){int row=r0_+1-dr;f sg=(row&1)?1.f:-1.f;f uu=u/P_+(row&1)*.5f;int c0=(int)floorf(uu);f be=9,bs=0;
      for(int dc=-1;dc<=1;dc++){f fx=(uu-(c0+dc)-.5f)*P_,fy=(vv-row-.5f)*Q;f jx=(h1(c0+dc,row,3)-.5f)*.5f*GM;fx+=jx;f x_=fx/(2.75f*GM),y_=fy/(3.05f*GM);f d=sqrtf(x_*x_+y_*y_);f e=fabsf(d-.80f);if(sg*fx>0&&dr>0)e+=.02f;if(e<be){be=e;bs=-x_*.45f+fy*-.12f*0+(y_<0?-.28f:.16f)*fabsf(y_)*-1.f+(h1(c0+dc,row,7)-.5f)*.35f;}}
      if(be<.235f){hit=1;w_=1-ss(.15f,.235f,be);sh_=bs-dr*.05f;}}
    f fr_=BK?1.f:ss(.9f/GM,1.8f/GM,L->px);pat+=hit?lp(-.05f,.12f+sh_*.6f,fr_)-(1-w_)*.35f*fr_:-.62f*lp(.45f,1.f,fr_);ink=mx(ink,hit?0:.55f*fr_);}
  if(m==19||m==20||m==21){f a1=u*1.5f,b1_=v*1.5f;f w1=.5f+.5f*sinf(a1*3.1416f),w2=.5f+.5f*sinf(b1_*3.1416f);pat+=(w1*w2-.25f)*(m==20?.20f:.13f);ink=mx(ink,ss(.80f,.95f,vn(u*.5f,v*.12f,rnd*31))*.32f);}
  if(m==22){f k=vn(rx*.012f+rnd*17,ry*.006f,3);f g=vn(u*.55f+k*5+rnd*40,v*.020f,3+rnd*9);pat+=(g-.5f)*.55f;f g2=vn(u*1.05f+k*7+rnd*20,v*.016f,20+rnd*7);ink=mx(ink,ss(.70f,.77f,g2)*.75f);ink=mx(ink,ss(.80f,.84f,vn(u*.33f+rnd*11,v*.010f,55))*.9f);}
  f nz=fb(rx*.045f,ry*.045f,rz*.045f)-.5f, nf=vn(rx*.16f,ry*.16f,rz*.16f)-.5f;
  if(m==10){f g=vn(u*.6f,v*.05f,3+rnd*9);pat+=(g-.5f)*.5f;ink=mx(ink,ss(.74f,.8f,vn(u*.9f,v*.035f,20))*.7f);}
  if(m==4){f g=vn(u*.55f,v*.045f,rnd*31);pat+=(g-.5f)*.34f;ink=mx(ink,ss(.80f,.84f,vn(u*.62f,v*.03f+4,rnd*17))*.55f*ss(.1f,.5f,v/40));}
  if(m==5){f g=vn(rx*.12f,ry*.018f,rz*.12f);pat+=(g-.5f)*.22f;}
  if(m==7){f g=fabsf(vn(rx*.13f,ry*.13f,rz*.13f)-.5f);pat+=nf*.2f;ink=mx(ink,(1-ss(.006f,.016f,g))*.4f*ss(.45f,.6f,vn(rx*.05f,ry*.05f,rz*.05f)));}
  if(m==0){f g=fabsf(vn(rx*.2f,ry*.2f,rz*.2f)-.5f);ink=mx(ink,(1-ss(.008f,.02f,g))*.35f*ss(.5f,.62f,vn(rx*.07f+3,ry*.07f,rz*.07f)));}
  if(WOOLLY){f w1=.5f+.5f*sinf(u*4.7f),w2=.5f+.5f*sinf(v*4.7f);pat+=(w1*w2-.25f)*(m==37?.07f:.11f)+(vn(u*.35f,v*.07f,rnd*31)-.5f)*.14f;if(m!=37)ink=mx(ink,ss(.80f,.95f,vn(u*.5f,v*.12f,rnd*31))*.13f);}
  if(LTHR){f g=fabsf(vn(rx*.11f,ry*.11f,rz*.11f+rnd*9)-.5f),g2=vn(rx*.045f,ry*.045f,rz*.045f+5);pat+=nf*.10f+(vn(u*.9f,v*.9f,rnd*7)-.5f)*.16f;ink=mx(ink,(1-ss(.006f,.016f,g))*.30f*ss(.52f,.66f,g2));}
  if(HAIRY){f g=vn(u*.62f+rnd*31,v*.030f,3+rnd*9),g2=vn(u*1.5f+rnd*17,v*.045f,9);pat+=(g-.5f)*.62f+(g2-.5f)*.30f;ink=mx(ink,ss(.66f,.76f,vn(u*.95f+rnd*23,v*.030f,20+rnd*5))*.62f);}
  if(m==36){f e=1-fabsf(N[2]);pat+=.62f*e*e-.10f+wr*.42f+(vn(u*.25f,v*.25f,rnd*31)-.5f)*.16f;}
  f N0[3]={N[0],N[1],N[2]};
  if(METAL){f am_=m==18?.15f:.042f,q=.050f,e=.6f;for(int o2=0;o2<2;o2++){f b=vn(rx*q+rnd*9,ry*q,rz*q);N[0]+=am_*(vn((rx+e)*q+rnd*9,ry*q,rz*q)-b)/(q*e)*.5f;N[1]+=am_*(vn(rx*q+rnd*9,(ry+e)*q,rz*q)-b)/(q*e)*.5f;N[2]+=am_*(vn(rx*q+rnd*9,ry*q,(rz+e)*q)-b)/(q*e)*.5f;q*=2.6f;am_*=.30f;}
   f l=1/sqrtf(N[0]*N[0]+N[1]*N[1]+N[2]*N[2]+1e-9f);N[0]*=l;N[1]*=l;N[2]*=l;}
  // --- light: each side of the place, by where the surface looks; the key with its own shadow
  f w[6]={mx(N[0],0),mx(-N[0],0),mx(N[1],0),mx(-N[1],0),mx(N[2],0),mx(-N[2],0)};f am[3]={0,0,0};for(int k=0;k<6;k++){f q=w[k]*w[k];for(int c=0;c<3;c++)am[c]+=q*L->K[3*k+c];}
  f nd=N[0]*L->key[0]+N[1]*L->key[1]+N[2]*L->key[2],sh=1;
  if(L->sm_n){f q[3]={a[0]+N[0]*2-L->sm_o[0],a[1]+N[1]*2-L->sm_o[1],a[2]+N[2]*2-L->sm_o[2]};f U=(q[0]*L->sm_u[0]+q[1]*L->sm_u[1]+q[2]*L->sm_u[2])*L->sm_s,V=(q[0]*L->sm_v[0]+q[1]*L->sm_v[1]+q[2]*L->sm_v[2])*L->sm_s,D=q[0]*L->sm_w[0]+q[1]*L->sm_w[1]+q[2]*L->sm_w[2];
    int n=L->sm_n;f s=0;int c=0;for(int dy=-1;dy<=1;dy++)for(int dx=-1;dx<=1;dx++){int X=(int)(U+dx*1.2f),Y=(int)(V+dy*1.2f);c++;if(X<0||Y<0||X>=n||Y>=n){s+=1;continue;}f sd=smap[(long)Y*n+X];s+=(sd>D+L->sm_bias)?0:1;}
    sh=s/c;sh=ss(.3f,.7f,sh);}
  f kl=mx(nd,0)*sh*L->kk;f occ=lp(1,powf(ao,.62f),.88f);
  f lum=(am[0]*.3f+am[1]*.55f+am[2]*.15f)*L->amb*occ+kl*lp(1,ao,.35f);
  f lt=BK?LT0:lum*L->gain;if(BK)sh=1;
  f tn=lt*(1+pat*.75f)+pat*.16f+tb*.6f+tb*lt*.6f+(rnd-.5f)*tint+(nz*.17f+nf*.07f)*(FLESH?.30f:m==34?0.f:LTHR||WOOLLY||m==36?.34f:1.f);
  if(METAL){ // what plate mirrors: the bright sky over it, the dark line of the walls, the floor's faint return
   f R1=2*N[2]*N[1],R0=2*N[2]*N[0],R2=2*N[2]*N[2]-1;f env=.17f*ss(.18f,.50f,R1-.18f*R0)*(1-.5f*ss(.78f,.97f,R1))-.17f*(1-ss(.04f,.24f,fabsf(R1+.05f)))+.09f*ss(-.25f,-.6f,R1);
   f hl=ss(.90f,.965f,R0*L->key[0]+R1*L->key[1]+R2*L->key[2])*sh;tn+=(env*lp(.35f,1,sh)*lp(.3f,1,ao)+(BK?0:hl*.40f))*1.f*(m==18?.55f:(m==23||m==45||m==46)?.8f:1.f);tn-=wr*.10f+(m==17?.13f:.04f);tn-=.30f*ss(.62f,.25f,ao);}
  if(BK){f*g=BK+10*i;g[3]=m==24?1.f:tn-LT0;g[5]=ao;g[6]=N[0];g[7]=N[1];g[8]=N[2];g[9]=METAL?1:0;}
  const f HK=FLESH?0.f:HAIRY||m==34?0.f:m==36?.25f:m==37?.14f:LTHR?.50f:m==30||m==35?.7f:1.f;
  f hd=ss(.50f,.18f,tn)*L->hatch*HK*(OB[4*o+3]<0&&!FLESH?1+OB[4*o+3]:1)*(m==8||m==12||m==13||m==9||m==15||m==24?0:METAL?.38f:m==20?.16f:m==4?.45f:1);
  if(BK)tn=.74f;
  // --- colour
  const f*R=RAMP+15*m;f c[3];if(m==24)tn=1.1f;f soft=m==9?.035f:m==0?.03f:FLESH?.034f:.022f;ramp(R,tn,soft+.6f/ (L->px*12),c);
  f sp=0;
  if(m==2||m==3||m==1||m==8||m==17||m==18){ // rust: blooms from edges and low places, two browns, a dark rim; pits
    f n1=fb(rx*.075f+rnd*7,ry*.075f,rz*.075f),n2=fb(rx*.03f+11,ry*.03f,rz*.03f);
    f th=(m==2?.685f:m==3?.70f:m==17?.735f:m==18?.70f:m==1?.62f:.68f)-wr*.30f-(n2-.5f)*.25f;f k=ss(th,th+.015f,n1+nf*.12f);f kk=k*(m==1?.35f:m==8?.5f:m==17?.62f:.7f);
    f z=cl(.34f+tn*.95f,.28f,1.25f);f r1=n1>th+.06f?1:0;mixc(c,lp(.33f,.45f,r1)*z,lp(.19f,.245f,r1)*z,lp(.135f,.15f,r1)*z,kk);
    f g=6.2f;i32 X=(i32)floorf(rx/g),Y=(i32)floorf(ry/g),Z=(i32)floorf(rz/g);f px=(X+.2f+.6f*h1(X,Y,Z))*g-rx,py=(Y+.2f+.6f*h1(X,Y,Z+91))*g-ry;f r=h1(X+3,Y,Z);if(r>(m==17||m==18?.93f:.72f)&&m!=8){f rr=.5f+1.1f*h1(X,Y+7,Z);f q=1-ss(rr*.8f,rr,sqrtf(px*px+py*py));mixc(c,.13f,.085f,.07f,q*.75f);}
  }
  if(m==2){f z=cl(.4f+tn,.3f,1.5f);mixc(c,.415f*z,.29f*z,.227f*z,rnd*.36f);}   // each plate its own brown
  if(METAL){f s=vn(rx*.02f+ry*.10f,ry*.02f-rx*.05f,rz*.05f);f q=ss(.80f,.82f,s)*.34f*ss(.35f,.6f,tn);mixc(c,.86f,.84f,.80f,q);}
  if(m==5){f n1=fb(rx*.02f+3,ry*.02f,rz*.02f);mixc(c,.20f,.235f,.13f,ss(.53f,.56f,n1)*.42f);mixc(c,.13f,.12f,.09f,ss(.60f,.62f,fb(rx*.05f,ry*.035f,rz*.05f+8))*.35f);}
  if(m==7||m==10||m==6||m==19||m==20||m==22||m==21){f n1=fb(rx*.05f+3,ry*.05f,rz*.05f+rnd);mixc(c,c[0]*.62f,c[1]*.6f,c[2]*.58f,ss(.56f,.60f,n1)*(m==20?.32f:m==22?.08f:.5f));}
  if(m==0){f n1=fb(rx*.06f,ry*.06f,rz*.06f+2);mixc(c,.33f,.28f,.27f,ss(.60f,.66f,n1)*.35f);}
  if(FLESH){ // blood under it, the shadow of a shaved beard, weather
    f z=cl(.30f+tn*.95f,.25f,1.2f);if(wr>0){f k=cl(wr,0,1)*(.75f+.5f*(nf+.5f));mixc(c,c[0]*1.02f,c[1]*.74f,c[2]*.68f,k);}
    if(wr<0){f k=cl(-wr,0,1);mixc(c,c[0]*.60f,c[1]*.62f,c[2]*.68f,k*.75f);f g=1.9f;i32 X=(i32)floorf(rx/g),Y=(i32)floorf(ry/g),Z=(i32)floorf(rz/g);f px=(X+.5f+.6f*(h1(X,Y,Z)-.5f))*g-rx,py=(Y+.5f+.6f*(h1(X,Y,Z+91)-.5f))*g-ry;f q=1-ss(.30f,.62f,sqrtf(px*px*2.2f+py*py*.6f));mixc(c,.10f,.085f,.085f,q*k*.62f);}
    f n1=fb(rx*.05f,ry*.05f,rz*.05f+12);mixc(c,.33f*z,.21f*z,.15f*z,ss(.60f,.70f,n1)*.22f*(1-fabsf(OB[4*o+3])));   /* OB[3] (Build.add 'plain'): 1, a skin without weather's brown patches */
    f G_=2.1f;i32 X=(i32)floorf(rx/G_),Y=(i32)floorf(ry/G_),Z=(i32)floorf(rz/G_);if(h1(X,Y,Z+700)>.982f){f px=(X+.5f)*G_-rx,py=(Y+.5f)*G_-ry;mixc(c,.30f*z,.16f*z,.12f*z,(1-ss(.20f,.45f,sqrtf(px*px+py*py)))*.35f);}}
  if(LTHR){ // rubbed: the paler hide comes through where it bends and knocks (wr), never in patches of its own
    f X_=.8f*rx+.6f*ry,Y_=-.48f*rx+.64f*ry+.6f*rz,Z_=.36f*rx-.48f*ry+.8f*rz;f n=vn(X_*.10f+rnd*5,Y_*.10f,Z_*.10f)*.62f+vn(Y_*.27f+3,Z_*.27f,X_*.27f)*.38f;f k=ss(.49f,.60f,n*.55f+wr*.62f);f z=cl(.34f+tn*.95f,.28f,1.25f);mixc(c,(m==39?.66f:.50f)*z,(m==39?.50f:.40f)*z,(m==39?.35f:.31f)*z,k*.55f);
    f k2=ss(.0f,.8f,-wr)*(.5f+.5f*n);mixc(c,c[0]*.62f,c[1]*.58f,c[2]*.54f,k2*.8f);}
  if(WOOLLY||m==36){f n=fb(rx*.12f+rnd*5,ry*.12f,rz*.12f);f k=ss(.44f,.62f,n*.5f+wr*.5f);if(m!=36)mixc(c,c[0]*1.20f,c[1]*1.18f,c[2]*1.12f,k*.45f);f k2=cl(-wr,0,1)*(.35f+.9f*n);mixc(c,c[0]*.66f,c[1]*.60f,c[2]*.52f,k2);}
  if(m==4){mixc(c,.42f,.38f,.31f,ss(.57f,.63f,fb(rx*.03f,ry*.02f,rz*.03f+4))*.35f);}
  if(m==9){ // ice: clear, the iron in it, white cracks
    f fr=mx(N[2],0);mixc(c,.30f,.22f,.20f,ss(.72f,.9f,fr+(nz)*.35f)*.55f*cl(wr*2,0,1));f g=fabsf(vn(rx*.075f,ry*.075f,rz*.075f+rnd*50)-.5f);mixc(c,.93f,.97f,1.f,(1-ss(.008f,.02f,g))*.75f*cl(wr*2,0,1));}
  if(m!=9&&m!=12&&m!=13&&m!=15&&m!=24&&!FLESH&&!HAIRY&&m!=34&&m!=37){ // grit: the fine dirt of the drawings, dots and short scores
    f g=3.1f;i32 X=(i32)floorf(rx/g),Y=(i32)floorf(ry/g),Z=(i32)floorf(rz/g);f r=h1(X,Y,Z+500);if(r>(m==4||m==0?.965f:m==17||m==18?.955f:.88f)){f px=(X+.5f)*g-rx+.8f*(h1(X,Y,Z+7)-.5f),py=(Y+.5f)*g-ry;f q=1-ss(.3f,.62f,sqrtf(px*px*((m==7||m==10)&&r>.95f?.12f:1.6f)+py*py*((m==7||m==10)?1.f:1.6f)));ink=mx(ink,q*.5f);}
    f w0=fb(rx*.06f,ry*.06f,rz*.06f+5)-.5f;f d=vn((.8f*rx+.6f*ry)*.028f+7+w0*1.3f,(-.48f*rx+.64f*ry+.6f*rz)*.028f+w0*1.3f,(.36f*rx-.48f*ry+.8f*rz)*.028f); /* turned and warped: on the axes the noise's cells showed as grey round-cornered patches */ f k=ss(.62f,.72f,d)*(LTHR||WOOLLY||m==36?.07f:.22f)*(m==4?.5f:1);for(int q=0;q<3;q++)c[q]*=1-k;}
  f bd=9,bk=0,bs=0; // blood: all its stains are one pool with one rim, drops beside it
  for(int q_=0;q_<nST;q_++){const f*T=ST[q_];f dx=rx-T[1],dy=ry-T[2],dz=rz-T[3];f rr=T[4];if(fabsf(dx)>rr*1.7f||dy>rr*1.7f||fabsf(dz)>rr*2.2f)continue;f lane=vn(rx*.30f+q_*7,rz*.30f,4);if(dy<0)dy/=1+T[5]*lane*lane*2.2f;f d=sqrtf(dx*dx+dy*dy+dz*dz*.5f)/rr+(fb(rx*.11f+q_*3,ry*.07f,rz*.11f)-.5f)*1.5f;
   int kd=(int)T[0];if(kd==0){if(d<bd)bd=d;if(T[6]>bk)bk=T[6];if(d>.76f&&d<1.5f){f g=3.4f;i32 X=(i32)floorf(rx/g),Y=(i32)floorf(ry/g),Z=(i32)floorf(rz/g);if(h1(X+q_*3,Y,Z+900)>.80f+.5f*(d-.76f)){f a_=(X+.35f+.3f*h1(X,Y,Z+31))*g-rx,b_=(Y+.35f+.3f*h1(X,Y,Z+37))*g-ry,c_=(Z+.5f)*g-rz,r_=(.12f+.24f*h1(X,Y+5,Z))*g;bs=mx(bs,1-ss(r_-.25f,r_+.1f,sqrtf(a_*a_+b_*b_+c_*c_*.25f)));}  /* round drops: noise on the axes left little crosses */}}
   else{f k=(1-ss(.45f,1.05f,d))*T[6];f z=cl(.35f+tn,.25f,1.2f);if(kd==1)mixc(c,.30f*z,.225f*z,.15f*z,k);else mixc(c,.10f*z,.09f*z,.09f*z,k);}}
  if(bk>0){f k=mx(1-ss(.72f,.76f,bd),bs);f z=cl(.30f+tn*.95f,.22f,1.3f);f rim=ss(.62f,.71f,bd);mixc(c,lp(.36f,.20f,rim)*z,lp(.050f,.030f,rim)*z,lp(.042f,.030f,rim)*z,k*bk*.93f);}
  if(METAL||m==22||m==7||LTHR){f k=ss(.66f,.30f,ao+(fb(rx*.09f,ry*.09f,rz*.09f)-.5f)*.5f)*.55f;f z=cl(.35f+tn,.25f,1.1f);mixc(c,.20f*z,.155f*z,.12f*z,k);}
  // hatching: strokes across the form, in the dark tones only, broken like a pen's
  if(BK){f hk=L->hatch*HK*(m==8||m==12||m==13||m==9||m==15||m==24?0:METAL?.38f:m==20?.16f:m==4?.45f:1)*(FLESH?1:1-fabsf(OB[4*o+3])),H=1;   /* plain on cloth: no pen strokes (a lining: its own folds are enough); below nought: the same, and none in the large picture either */
   if(hk>.01f){if(METAL)ha+=1.5708f;f ca=cosf(ha),sa=sinf(ha);f s=(u*ca+v*sa),q=(v*ca-u*sa);f sc=3.3f*GH;s+=1.3f*GH*(vn(q*.06f,s*.05f/GH,rnd*40)-.5f)*2;f k=s/sc;f id=floorf(k);f e=fabsf(k-id-.5f)*2;f br=vn(q*.045f+h1(id,3,5)*40,id*1.7f,1);H=cl(e/(hk*.62f*ss(.30f,.5f,br)+1e-3f),0,1);}
   BK[10*i+4]=H;}
  else if(hd>.01f){if(METAL)ha+=1.5708f;f ca=cosf(ha),sa=sinf(ha);f s=(u*ca+v*sa),q=(v*ca-u*sa);f sc=3.3f*GH;s+=1.3f*GH*(vn(q*.06f,s*.05f/GH,rnd*40)-.5f)*2;f k=s/sc;f id=floorf(k);f e=fabsf(k-id-.5f)*2;f br=vn(q*.045f+h1(id,3,5)*40,id*1.7f,1);f wd=hd*.62f*ss(.30f,.5f,br);ink=mx(ink,(1-ss(wd-.18f,wd+.12f,e))*ss(0,.12f,wd)*.72f);}
  f ka[3]={am[0]*L->amb*occ+L->kcol[0]*kl,am[1]*L->amb*occ+L->kcol[1]*kl,am[2]*L->amb*occ+L->kcol[2]*kl};f kq=ka[0]*.3f+ka[1]*.55f+ka[2]*.15f+1e-4f;
  for(int k=0;k<3;k++){f q=lp(c[k],IK[k],cl(ink,0,1));if(!BK)q=lp(q,q*ka[k]/kq,L->grade);else BK[10*i+k]=q;rgb[3*i+k]=q;nrm[3*i+k]=N0[k];pos[3*i+k]=k==0?rx:k==1?ry:rz;}
  tone[i]=tn;}
}
