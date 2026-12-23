// The night over the yard: a cold heavy blue, stars, the moon low in the north-north-west, banks of cloud engraved in three tones
// with their moonward edges silvered, the black hills. Everything is placed by direction, so it stands still as we turn.
static const F MAZ=-28*3.14159265f/180,MEL=.42f;
static F adiff(F a,F b){F d=a-b;return atan2f(sinf(d),cosf(d));}
static F billow(F x,F y,uint32_t s){F h=0,w=1,t=0;for(int o=0;o<3;o++){Vor v=vor(x,y,s+o*13,.95f);h+=w*sqrtf(max(0.f,1-1.15f*v.f1*v.f1));t+=w;w*=.46f;x*=2.1f;y*=2.1f;}return h/t;}
static F puff(F x,F y,uint32_t s){int i=(int)floorf(x),j=(int)floorf(y);F h=0;for(int b=-1;b<=1;b++)for(int a=-1;a<=1;a++){uint32_t q=h2i(i+a,j+b,s);F dx=i+a+.5f+(h01(q)-.5f)*.9f-x,dy=j+b+.5f+(h01(hu(q+1))-.5f)*.9f-y,r=.58f+.40f*h01(hu(q+2));F d=1-(dx*dx+dy*dy)/(r*r);if(d>0)h=max(h,sqrtf(d)*(.7f+.3f*r));}return h;}
static F cloudF(F az,F el,uint32_t s){   // banks: long low masses, each heaped with billows on billows
  F x=az*2.35f,y=el*8.6f;F n=fbm(x+3,y*1.05f+n1(x*.8f,311)*1.2f,s,3);F band=ss(.02f,.09f,el)*ss(.60f,.40f,el);F m=n-.535f-(1-band)*.4f;if(m<-.16f)return m;
  F b=puff(az*9.5f,el*15.f,s+3)*.55f+puff(az*21.f+3,el*31.f,s+4)*.27f+puff(az*47.f+7,el*66.f,s+5)*.11f;return m*.9f+(b-.50f)*.30f;}
static F cloudD(F az,F el){F bw=ss(2.75f,3.12f,fabsf(az));F d=bw<1?cloudF(az,el,1301):0;if(bw>0){F d2=cloudF((az>0?az:az+6.2831853f)+40,el,1301);d=bw<1?mixf(d,d2,bw):d2;}return d;}   // closing on itself behind us
// chimney smoke, drawn on the upright plane through its flue: rolls that widen, lean on the wind, break and thin
static V3 plumes(V3 d,F pxr,V3 c){if(d.y<=0)return c;for(size_t i=0;i<ST.size();i++){const Stain&s=ST[i];if(s.mode!=9)continue;F D=hypotf(s.p.x,s.p.z),az=atan2f(s.p.x,s.p.z);F q=adiff(atan2f(d.x,d.z),az);if(fabsf(q)>.7f)continue;F x=tanf(q)*D,y=EYE.y+D*d.y/hypotf(d.x,d.z)/cosf(q)-s.p.y,h=s.r.y;F t=y/h;if(t<-.02f||t>1.25f)continue;t=max(t,0.f);
    F cx=h*.42f*powf(t,1.35f)+.16f*sinf(t*7+i*2.1f)*(.2f+t),w=.13f+.52f*powf(t,.8f)*s.r.x;F u=(x-cx)/w;if(fabsf(u)>1.7f)continue;auto f=[&](F X,F Y){F uu=(X-cx)/w;F bl=billow(X*1.9f/(.5f+t)+i*7,(Y-.0f)*1.7f/(.5f+t)-i*3,361);return 1-uu*uu*.9f+(bl-.72f)*1.5f-.38f-ss(.45f,1.2f,t)*.75f;};F wb=(n2(y*1.1f+i*9,x*1.1f,371)-.5f)*.9f*t+.25f*sinf(y*2.6f+i*2)*t;x+=wb;F D0=f(x,y);if(D0<=0)continue;F L=(D0-f(x-.05f,y+.06f))*3.f;
    F a=ss(0,.16f,D0)*mixf(.80f,.40f,cl(t));V3 b=mix(hex(0x2a2f40),hex(0x4a5268),ss(-.3f,.1f,L));b=mix(b,hex(0x7d88a4),ss(.15f,.3f,L));if(s.k>.5f)b=b+V3(.50f,.22f,.07f)*expf(-t*5);F ht=(x-y*1.3f)*D*0+((atan2f(d.x,d.z)*.6f-asinf(d.y))*760/3.8f);if(fabsf(ht-floorf(ht)-.5f)<.14f*ss(.1f,-.2f,L))b=b*.72f;c=mix(c,b,a);if(D0<.07f)c=mix(c,hex(0x10131f),.45f*(1-t*.6f)*ss(0,.02f,D0));(void)pxr;}return c;}
// where the stars gather: rivers and knots of them with bare dark between (the fine ones keep closest to it)
static F starfield(V3 d,int o){F q=fbm3(d*2.6f+V3(3,1,7),326,3)*.72f+fbm3(d*8.5f,327,2)*.28f;F k=ss(.47f,.66f,q);return o==2?.35f+1.2f*k:.05f+(o?1.5f:1.75f)*k*k;}
static V3 skyC(V3 d,F pxr,int depth){   // pxr: radians per sample
  F az=atan2f(d.x,d.z),el=asinf(cl(d.y,-1,1));V3 c=mix(hex(0x39445c),hex(0x1c2440),ss(-.02f,.22f,el));c=mix(c,hex(0x131a33),ss(.16f,.42f,el));c=mix(c,hex(0x0b1024),ss(.4f,.85f,el));
  F md=acosf(cl(dot(d,V3(sinf(MAZ)*cosf(MEL),sinf(MEL),cosf(MAZ)*cosf(MEL))),-1,1));
  c=c+hex(0x8fa2cc)*(.30f*expf(-md*7.5f)+.12f*expf(-md*2.2f));
  if(el>.02f){   // stars: dust, middling, and a few great ones
    F s=0;for(int o=0;o<3;o++){F cs=o==0?.012f:o==1?.034f:.115f;F ce=cosf(el);int j=(int)floorf(el/cs);int n=(int)(6.2831853f*max(.05f,cosf((j+.5f)*cs))/cs);F a=(az+3.14159265f)/6.2831853f*n;int i=(int)floorf(a);uint32_t h=h2i(i,j,321+o);F p=o==0?.28f:o==1?.10f:.055f;{F ca=(i+.5f)/n*6.2831853f-3.14159265f,ee=(j+.5f)*cs;p*=starfield(V3(sinf(ca)*cosf(ee),sinf(ee),cosf(ca)*cosf(ee)),o);}if(h01(h)>p)continue;
        F ox=.2f+.6f*h01(hu(h+1)),oy=.2f+.6f*h01(hu(h+2));F dx=(a-i-ox)*6.2831853f/n*ce,dy=(el/cs-j-oy)*cs;F r=sqrtf(dx*dx+dy*dy);F R=(o==0?.00045f:o==1?.00075f:.00125f)*(.45f+1.0f*h01(hu(h+3))*h01(hu(h+3)));F b=(o==0?.35f:o==1?.6f:1.f)*(.4f+.6f*h01(hu(h+4)));s+=b*(1-ss(R,R+pxr*1.2f,r));if(o==2){s+=.20f*b*expf(-r/.0028f);F g=min(fabsf(dx),fabsf(dy)),l=max(fabsf(dx),fabsf(dy));s+=.45f*b*(1-ss(.00025f,.0004f+pxr,g))*(1-ss(.0f,.011f,l));}}
    c=c+mix(V3(.80f,.86f,1.f),V3(1.f,.9f,.76f),h2((int)(az*70),(int)(el*70),325)>.75f?1.f:0.f)*s*ss(.03f,.2f,el)*(1-.8f*expf(-md*5));}
  const F MR=.041f;if(md<MR+.004f){F dx=adiff(az,MAZ)*cosf(el),dy=el-MEL;V3 m=hex(0xdfe3e6);F z=sqrtf(max(0.f,1-md*md/(MR*MR)));F a=fbm(dx*44+3.4f,dy*44+9,331,4),b=fbm(dx*150,dy*150,332,3);m=mix(m,hex(0x8e9bb0),ss(.49f,.56f,a)*.80f);m=m*(.86f+.2f*b)*(.80f+.2f*z);
      for(int k=0;k<5;k++){F cx=(h1(k,333)-.5f)*1.5f*MR,cy=(h1(k,334)-.5f)*1.5f*MR,cr=MR*(.04f+.055f*h1(k,335));F r=hypotf(dx-cx,dy-cy);if(r<cr*1.3f){m=m*(1-.10f*(1-ss(cr*.7f,cr,r)));m=m+V3(.10f,.10f,.09f)*(ss(cr*.75f,cr,r)*(1-ss(cr,cr*1.3f,r)));}}   // craters, low rims
      F ht=(dx+dy)*760/3.4f;if(a>.52f&&fabsf(ht-floorf(ht)-.5f)<.13f)m=m*.86f;c=mix(m,c,ss(MR-pxr,MR+pxr,md));F ed=fabsf(md-MR);c=mix(c,hex(0x2a3048),.65f*(1-ss(.0007f,.0007f+pxr,ed)));}
  F D=cloudD(az,el);{F q=md/.105f;D-=.42f*expf(-q*q)*(1-.55f*ss(-.012f,-.05f,el-MEL));}   // the banks stand round the moon, and only their edges cross it
  if(D>-.02f){F mx=sinf(MAZ-az),my=MEL-el+.30f*(1-cosf(MAZ-az))*.5f+.05f,ml=sqrtf(mx*mx+my*my)+1e-4f;mx/=ml;my/=ml;F near=expf(-md*1.35f);F e1=.030f,e2=.010f;F L=(D-cloudD(az+mx*e1*1.5f,el+my*e1+.006f))*3.4f+(D-cloudD(az+mx*e2*1.5f,el+my*e2+.002f))*2.0f;F a=ss(0,.004f+pxr,D);
      V3 b=mix(hex(0x11162a),hex(0x1d2540),ss(-.30f,.05f,L));b=mix(b,mix(hex(0x2c3652),hex(0x4a5678),near),ss(.09f,.14f,L));b=mix(b,mix(hex(0x465274),hex(0x98a5c6),near),ss(.27f,.32f,L));b=mix(b,mix(hex(0x64709a),hex(0xc4cee2),near),ss(.52f,.57f,L));
      F ht=(az*.55f-el)*760/3.6f+(n2(az*20,el*30,341)-.5f)*1.2f;F lw=.17f*ss(.16f,-.20f,L);if(fabsf(ht-floorf(ht)-.5f)<lw)b=b*.74f;   // engraved shade
      F ink=(1-ss(.003f,.009f,fabsf(D-.003f)))*.55f;b=mix(b,hex(0x0a0d1a),ink*(L>.27f?.15f:1));c=mix(c,b,a*.95f);}
  // the hills beyond the wall, two ridges of them, pines on the nearer
  {F h2_=.115f+.045f*sinf(az*2+1)+.02f*sinf(az*5+2)+.012f*(n1(az*9+50,351)-.5f);h2_=max(h2_,.05f);if(el<h2_+.001f){V3 q=mix(hex(0x1a2036),hex(0x2a3350),ss(h2_,0,el));F ht=(az*.8f+el*1.4f)*760/4.f;if(fabsf(ht-floorf(ht)-.5f)<.14f)q=q*.82f;c=mix(c,q,1-ss(h2_-pxr,h2_+pxr,el));if(fabsf(el-h2_)<.0011f+pxr)c=mix(c,hex(0x0c1020),.7f);}
   F tr=fabsf(fmodf(az*95+100+n1(az*30+70,353)*1.6f,1.f)-.5f);F tooth=n1(floorf(az*95+100+n1(az*30+70,353)*1.6f),354);F h1_=.085f+.03f*sinf(az*3+4)+.014f*sinf(az*7)+(tooth*.028f+.006f)*(1-2*tr);if(el<h1_){c=mix(c,hex(0x0f1420),1-ss(h1_-pxr*2,h1_,el));}}
  (void)depth;return plumes(d,pxr,c);}
