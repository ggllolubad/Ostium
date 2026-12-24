// The light where people walk (2026-12-23):  ray <scene.bin> light <out> <x0> <z0> <nx> <nz> <step>   ->  bake.py writes data/stage/yard.json from it (stage.py)
// On a grid over the yard, at two heights (shins, chest): what comes from +x, -x, above, below, +z, -z, as the pen of this picture would set it down on a pale
// thing facing that way: the moon and every lamp with their shadows, and what stands round about in its own colour. Then how much of the moon is there, and whether the place lies under a roof.
#pragma once
static const V3 PAX[6]={V3(1,0,0),V3(-1,0,0),V3(0,1,0),V3(0,-1,0),V3(0,0,1),V3(0,0,-1)};
static void lightAt(V3 p,F*o){V3 E[6],G[6];F W[6]={0};for(auto&e:E)e=V3(0,0,0);for(auto&e:G)e=V3(0,0,0);F moon=0;
  for(int i=0;i<4;i++){V3 q=p+V3((i&1)*.24f-.12f,0,(i>>1)*.24f-.12f);if(!shadowed(q,MOON,120))moon+=.25f;}
  for(int f=0;f<6;f++){F nl=dot(PAX[f],MOON);if(nl>0)E[f]=E[f]+V3(.635f,.72f,.93f)*(.80f*ss(0,.75f,nl)*moon);}
  for(const Lamp&l:L){V3 v=l.p-p;F dd=dot(v,v);if(dd>l.reach*l.reach)continue;F dl=sqrtf(dd);v=v*(1/max(dl,1e-4f));F q=1-dd/(l.reach*l.reach),fo=q*q*l.k/(1+dd*14/(l.reach*l.reach));if(fo<.012f||(dl>.35f&&shadowed(p,v,dl-max(l.pad,.12f))))continue;for(int f=0;f<6;f++){F nl=dot(PAX[f],v);if(nl>0)E[f]=E[f]+l.c*(fo*cl(nl*1.15f+.05f));}}
  const int N=128;V3 mean(0,0,0);for(int i=0;i<N;i++){F y=1-2*(i+.5f)/N,r=sqrtf(1-y*y),a=i*2.39996323f;V3 d(r*cosf(a),y,r*sinf(a));V3 c=radiance(p,d,.012f,i*37.f,i*11.f,nullptr,.8f,1);c=V3(cl(c.x,0,1.2f),cl(c.y,0,1.2f),cl(c.z,0,1.2f));mean=mean+c*(1.f/N);for(int f=0;f<6;f++){F w=max(0.f,dot(d,PAX[f]));G[f]=G[f]+c*w;W[f]+=w;}}
  // the pen's own sky light on every side, leaning to where it really comes from and in that side's colour
  for(int f=0;f<6;f++){V3 g=G[f]*(1/W[f]);F sk=.5f+.5f*PAX[f].y;V3 am=mix(V3(.178f,.170f,.176f),V3(.335f,.385f,.505f),sk);F rel=powf(cl(lum(g)/max(lum(mean),1e-3f),.2f,4.f),.6f);V3 hue=g*(1/max(lum(g),1e-3f));V3 a=(am*.45f+hue*(lum(am)*.55f))*rel*.9f;E[f]=(E[f]+a)*1.18f;for(int k=0;k<3;k++)*o++=E[f][k];}*o++=moon;}
static int probe(int c,char**v){if(c<9)return 1;F x0=atof(v[4]),z0=atof(v[5]),st=atof(v[8]);int nx=atoi(v[6]),nz=atoi(v[7]);vector<F>o((size_t)nx*nz*2*20,0.f);atomic<int>nx_(0);vector<thread>t;
  for(int k=0;k<2;k++)t.emplace_back([&]{int i;while((i=nx_++)<nx*nz*2){int a=i%(nx*nz);V3 p(x0+(a%nx)*st,0,z0+(a/nx)*st);Hit h;F g=0;if(trace(V3(p.x,3.f,p.z),V3(0,-1,0),6,h,1,false))g=3-h.t;if(g>1.2f)g=0;p.y=g+(i<nx*nz?.45f:1.45f);lightAt(p,&o[(size_t)i*20]);
    bool in=false;F y=40;for(int k=0;k<40&&!in;k++){Hit r;if(!trace(V3(p.x,y,p.z),V3(0,-1,0),y,r,0,false))break;y-=r.t+.01f;if(y<1.9f)break;int m=P[A[T[r.id].id].part].mat;if(m!=LEAF&&m!=YEW&&m!=BARK&&m!=BLADE)in=true;}o[(size_t)i*20+19]=in;}});for(auto&q:t)q.join();
  FILE*f=fopen(v[3],"wb");fwrite(o.data(),4,o.size(),f);fclose(f);return 0;}
