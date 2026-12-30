// Stage 57. Procedural source-filter animal calls. No input audio or lookup tables of samples.
// Build with wasi-sdk 25 (clang 19):
// clang++ -O3 -std=c++17 -nostartfiles -Wl,--no-entry,--export=render,--export=data -o web/wild.wasm src/wild.cpp
#include <math.h>
#include <stdint.h>

namespace {
constexpr int sr=48000;
constexpr double tau=6.283185307179586;
float pcm[sr*7];

struct Filter {
  double a=0,b=0;
  double ring(double x,double f,double bandwidth){
    double r=exp(-tau*.5*bandwidth/sr);
    double y=2*r*cos(tau*f/sr)*a-r*r*b+(1-r)*x;
    b=a;
    a=y;
    return y;
  }
};
struct Profile {
  double pitch, length, formant1, formant2, breath, tremolo;
};
// Hz, seconds, Hz, Hz, turbulence amount, modulation rate (Hz).
constexpr Profile animal[]={
  {450,.51,480,1050,.013,6}, // owl
  {305,.34,720,1430,.11,17}, // goose
  {545,.78,1180,2510,.12,9}, // rooster
  {150,.38,540,1380,.06,32}, // frog
  {275,.69,810,1550,.06,10}, // sheep
  {119,1.32,365,835,.035,4}, // cow
  {657,1.16,1090,2300,.12,8}, // horse
  {126,.26,480,1110,.24,18}, // pig
  {860,.45,1390,3020,.16,13}, // fox
  {520,.40,920,1800,.065,6}, // monkey
  {377,1.03,850,1860,.16,14}, // elephant
  {77,1.28,320,705,.28,21} // lion
};
struct Shape {int notes;double pitch,duration,end,arch,pause;};
constexpr Shape contour[]={
  {1,1,1,.94,.16,0},{2,1.14,.58,.86,.21,.16},{1,.77,1.22,.71,.04,0},
  {1,1.05,.86,1.48,.09,0},{3,1.19,.39,.79,.25,.11},{1,.96,1.52,.85,.32,0},
  {1,1.24,.73,.54,.12,0},{4,.89,.24,1.12,.04,.06},{2,.72,.89,1.07,.29,.27},
  {1,1.27,.44,1.12,.19,0}
};
double clip(double x){return fmin(1,fmax(0,x));}
double smooth(double x){x=clip(x);return x*x*(3-2*x);}
}

extern "C" float* data(){return pcm;}
extern "C" int render(int species,int slot){
  if(species<0 || species>=12 || slot<1 || slot>50)return 0;
  auto p=animal[species];
  auto shape=contour[(slot-1)/5];
  int v=(slot-1)%5-2;
  uint32_t seed=(1+species)*1000+slot;
  auto noise=[&](){seed=1664525u*seed+1013904223u;return seed/2147483648.-1.;};
  double peak=0;
  int pos=0;
  for(int k=0;k<shape.notes;k++){
    int n=int(sr*p.length*shape.duration*(1-.067*v+.09*noise())*(k+1<shape.notes?.87:1.));
    double base=p.pitch*shape.pitch*(1+.068*v+.048*noise()+.042*k);
    int gap=int(sr*shape.pause*(1+.13*noise()));
    if(pos+n+gap>=sr*7)return 0;
    double phase=0, jitter=0, air=0, low=0, fm=0;
    Filter throat,nose;
    for(int i=0;i<n;i++){
      double u=double(i)/n,t=double(i)/sr;
      double wave=sin(tau*.5*u),rise=smooth(u*4);
      double freq=1+(shape.end-1)*u+shape.arch*wave;
      double env=smooth(t/.016)*smooth((n-i)/(.049*sr))*(.71+.29*wave);
      double vibr=sin(tau*(t*p.tremolo*(1+.043*v)+.07*sin(14*u)));
      double grit=.54,sub=0,res=1,airMix=p.breath;
      switch(species){
        case 0: freq*=.86+.17*rise-.09*u+.013*vibr;env*=smooth(u*5)*(1-.45*u);grit=.035;break;
        case 1: freq*=.72+.42*rise-.34*smooth((u-.54)*2.2)+.03*vibr;grit=.91;res=.82+.36*wave;break;
        case 2: {
          const double t0=u<.17?0:u<.29?.17:u<.47?.29:.47;
          env*=.12+.88*smooth((u-t0)*26);
          freq*=(u<.17?.8:u<.29?1.02:u<.47?.91:1.09-.7*fmax(0,u-.74))+.034*vibr;
          grit=.74;break;
        }
        case 3: env*=.08+.92*pow(.5+.5*vibr,1.7);freq*=1+.09*vibr;res=.76+.38*wave;grit=.92;break;
        case 4: freq*=.77+.26*rise+.083*vibr;env*=.79+.21*vibr;res=.8+.34*wave;break;
        case 5: freq*=.76+.27*rise-.15*u+.027*vibr;res=.72+.42*wave;env*=smooth(u*4);grit=.32;break;
        case 6: freq*=.7+.62*rise-.83*u*u+(.015+.105*u)*vibr;sub=.36;env*=1-u*.42*(1-vibr);break;
        case 7: freq*=1.36-.66*u+.07*vibr;env*=1-.47*u;sub=.35;grit=.97;break;
        case 8: freq*=.72+.56*smooth(7*u)-.57*u+.075*vibr;grit=.8;sub=.21;break;
        case 9: freq*=.61+.62*wave+.031*vibr;grit=.21;res=.89+.26*wave;break;
        case 10: freq*=.53+.56*rise-.42*u*u+.054*vibr;res=.64+.55*wave;grit=.98;sub=.25;break;
        case 11: freq*=.76+.47*rise-.51*u+.12*vibr;grit=.97;sub=.55;env*=smooth(u*6)*(1-.5*u);res=.61+.62*wave;break;
      }
      jitter+=.012*(noise()-jitter);
      phase+=tau*base*freq*(1+airMix*jitter*3)/sr;
      fm+=tau*base*(.506+.034*sin(19*u))/sr;
      air+=.38*(noise()-air);
      double angle=phase+sub*sin(fm)+jitter*airMix;
      double glottis=sin(angle+grit*sin(angle)+grit*.27*sin(2*angle))+sub*sin(angle*.5);
      double raw=glottis+.87*airMix*air;
      double vocal=throat.ring(raw,p.formant1*res*(1+.028*v),p.formant1*.21);
      double nasal=nose.ring(raw,p.formant2*(1+.025*v+.06*wave),p.formant2*.17);
      double tone=.33*raw+1.6*vocal+1.42*nasal;
      low+=.006*(tone-low);
      double sample=env*tanh((tone-low)*1.42);
      pcm[pos++]=float(sample);
      peak=fmax(peak,fabs(sample));
    }
    if(k+1<shape.notes)for(int j=0;j<gap;j++)pcm[pos++]=0;
  }
  if(peak<=0)return 0;
  for(int i=0;i<pos;i++)pcm[i]*=float(.78/peak);
  return pos;
}
