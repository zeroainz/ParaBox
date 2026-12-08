#include <algorithm>
#include <cmath>
#include <vector>
#include <fstream>
#include <iostream>
#include <map>
#include <array>
#include <thread>
#include <atomic>
#include <cstdint>
using namespace std;
const double pi=3.141592653589793;
struct V{
 double x=0,y=0,z=0;
 double operator[](int i)const{return (&x)[i];}
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(double b)const{return {x*b,y*b,z*b};}
 V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
 V operator/(double b)const{return *this*(1/b);}
 V operator-()const{return *this*(-1);}
};
V white={1,1,1},up={0,0,1};
double dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
double len(V a){return sqrt(dot(a,a));}
V unit(V a){return a/max(1e-22,len(a));}
V low(V a,V b){return {min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
V high(V a,V b){return -low(-a,-b);}
double sat(double a){return max(0.,min(1.,a));}
V mix(V a,V b,double u){return a*(1-u)+b*u;}
thread_local uint32_t seed=1;
double rnd(){seed^=seed<<13;seed^=seed>>17;seed^=seed<<5;return (seed+.5)/4294967296.;}
struct Ray{V o,d,inv;Ray(V a,V b):o(a),d(b),inv{1/(b.x+1e-35),1/(b.y+1e-35),1/(b.z+1e-35)}{}};
struct Box{
 V lo=white*1e6,hi=-lo;
 void add(V a){lo=low(lo,a);hi=high(hi,a);}
 bool hit(const Ray&r,double lim)const{
  V a=(lo-r.o)*r.inv,b=(hi-r.o)*r.inv,c=low(a,b),d=high(a,b);
  return max(max(c.x,c.y),max(c.z,0.))<=min(min(d.x,d.y),min(d.z,lim))+1e-8;
 }
};
struct Tri{V v[3],n,e,f,avg,edge[3];double height[3],z[3];int mat;};
vector<Tri> tr;
struct Node{Box b;int l=0,r=0,i=0,j=0,ax=0;};
vector<Node> nodes;
int build(int i,int j){
 int id=nodes.size();nodes.emplace_back();Node &n=nodes[id];Box cent;
 for(int k=i;k<j;k++){for(V v:tr[k].v)n.b.add(v);cent.add(tr[k].avg);}
 if(j-i<=5){n.i=i;n.j=j;return id;}
 V d=cent.hi-cent.lo;int ax=d.x>d.y?0:1;if(d.z>d[ax])ax=2;n.ax=ax;
 int m=(i+j)/2;nth_element(tr.begin()+i,tr.begin()+m,tr.begin()+j,[&](const Tri&a,const Tri&b){return a.avg[ax]<b.avg[ax];});
 n.l=build(i,m);n.r=build(m,j);return id;
}
struct Hit{double t,u=0,v=0;int k=-1;};
bool trace(const Ray&r,Hit&h,bool any=false){
 int stack[80],s=0;stack[s++]=0;bool found=false;
 while(s){const Node&n=nodes[stack[--s]];if(!n.b.hit(r,h.t))continue;
  if(n.l){bool rev=r.d[n.ax]<0;stack[s++]=rev?n.l:n.r;stack[s++]=rev?n.r:n.l;continue;}
  for(int i=n.i;i<n.j;i++){
   const Tri&t=tr[i];V p=cross(r.d,t.f);double det=dot(t.e,p);if(abs(det)<1e-14)continue;
   V a=r.o-t.v[0];double u=dot(a,p)/det;if(u<0||u>1)continue;
   V q=cross(a,t.e);double v=dot(r.d,q)/det;if(v<0||u+v>1)continue;
   double d=dot(t.f,q)/det;if(d<.0001||d>=h.t)continue;
   h={d,u,v,i};if(any)return true;found=true;
  }
 }return found;
}
using Id=array<int,3>;
Id key(V p){return {int(round(p.x*100000)),int(round(p.y*100000)),int(round(p.z*100000))};}
void prepare(){
 map<pair<Id,Id>,pair<int,int>> edges;
 for(int i=0;i<tr.size();i++){
  Tri&t=tr[i];t.e=t.v[1]-t.v[0];t.f=t.v[2]-t.v[0];t.avg=(t.v[0]+t.v[1]+t.v[2])/3.;t.n=unit(cross(t.e,t.f));
  for(int j=0;j<3;j++){
   V a=t.v[(j+1)%3],b=t.v[(j+2)%3];t.height[j]=len(cross(t.e,t.f))/max(1e-12,len(a-b));
   auto k=make_pair(key(a),key(b)),opp=make_pair(k.second,k.first);auto it=edges.find(opp);
   if(it==edges.end())edges[k]={i,j};
   else{auto [m,l]=it->second;Tri&u=tr[m];t.edge[j]=u.n;u.edge[l]=t.n;edges.erase(it);}
  }
 }
 nodes.reserve(tr.size()*2);build(0,tr.size());
}
V local(V n,double x,double y,double z){
 V u=unit(cross(abs(n.z)<.98?up:V{1,0,0},n)),v=cross(n,u);
 return u*x+v*y+n*z;
}
V hemi(V n){double r=sqrt(rnd()),a=rnd()*2*pi;return local(n,r*cos(a),r*sin(a),sqrt(1-r*r));}
V cone(V n,double rad){double r=sqrt(rnd())*rad,a=rnd()*2*pi;return unit(local(n,r*cos(a),r*sin(a),1));}
V mat[]={ {.033,.052,.077},{.068,.101,.147},{.015,.53,.37},{.99,.185,.012},{.024,.031,.039},{.42,.51,.58},{.42,.51,.58},{.42,.51,.58},{.70,.032,.045},{.015,.36,.32},{.96,.34,.025},{.035,.07,.10},{.068,.101,.147},{.46,.105,.68},{.033,.165,.155},{.055,.245,.22} };
struct Light{V d,c;double r;};
Light lights[]={
 {unit({-.65,-.75,1.2}),{1.14,1.09,1.03},.62},
 {unit({1,.06,.6}),{.34,.39,.46},.54},
 {unit({-.15,1,.68}),{.65,.77,.90},.38}
};
double floorZ,shadowScale=1;
V sky(V d){return mix({.52,.52,.50},{.64,.73,.82},sat(d.z*.75+.3));}
double noise(V p){double r=sin(dot(p,{127.1,311.7,74.7}))*43758.5453;return r-floor(r)-.5;}
V shade(const Ray&r,const Hit&h){
 const Tri&t=tr[h.k];V p=r.o+r.d*h.t,n=t.n;if(dot(n,r.d)>0)n=-n;
 V o=p+n*.0015,N=n;
 double w[]={1-h.u-h.v,h.u,h.v},layer=0,rad=t.mat>=5?.125:.44;
 for(int j=0;j<3;j++){
  layer+=w[j]*t.z[j];V b=t.edge[j];double c=dot(n,b);
  if(c<-.5||len(b)<.1||c>.999999)continue;
  double limit=rad*sqrt((1-c)/(1+c));double f=sat(1-w[j]*t.height[j]/limit);
  N=N+(unit(n+b)-n)*(f*.87);
 }
 N=unit(N);int k=t.mat;bool metal=k>=5&&k<=7;
 double grain=noise(p),ripple=sin(layer*2*pi/.20),zface=abs(n.z);
 double texture=1+.12*grain+.036*ripple*(1-zface)+.023*sin((p.x+p.y)*11.1)*zface;
 V base=mat[k]*texture;
 N=unit(N+V{grain,noise(p+up),noise(p-up)}*.035+up*(ripple*.026*(1-zface)));
 V v=-r.d;double nv=max(.015,dot(N,v)),rough=metal?.31:.44;
 V ambient=hemi(n);Hit ao{130};double aoWeight=1;
 V bounce={};
 if(trace(Ray(o,ambient),ao)){
  aoWeight=.13+.78*(1-exp(-ao.t/55));
  bounce=mat[tr[ao.k].mat]*.21;
 }else if(ambient.z<0)aoWeight=.72;
 V result=base*(sky(ambient)*aoWeight+bounce)*.67;
 const Light&l=lights[int(rnd()*3)];
 V L=cone(l.d,l.r);double nl=dot(N,L);
 if(nl>0&&dot(n,L)>-.12){
  Hit shadow{500};
  if(!trace(Ray(o,L),shadow,true)){
   V H=unit(v+L);double nh=sat(dot(N,H)),vh=sat(dot(v,H)),a=rough*rough,a2=a*a;
   double q=nh*nh*(a2-1)+1,D=a2/(q*q),g=(rough+1)*(rough+1)/8;
   double G=1/(4*(nv*(1-g)+g)*(nl*(1-g)+g));
   V F=mix(metal?base*.61:white*.036,white,pow(1-vh,5));
   result=result+(base*(metal?.53:.94)+F*(D*G))*l.c*(nl*3);
  }
 }
 V refl=N*(2*nv)-v;
 double strip=pow(sat(dot(refl,unit({.42,.83,.36}))),24)+.6*pow(sat(dot(refl,unit({-.83,-.35,.42}))),14);
 result=result+white*((.024+.21*pow(1-sat(nv),4))*(.32+strip*2.7)*aoWeight);
 // Soft falloff from the high left studio light across the broad faces.
 return result*(.77+.34*sat(.48+p.z*.0023-p.x*.00072-p.y*.00052));
}
V ground(V p,double x,double y){
 V bg=mix({.95,.967,.981},{.79,.845,.89},sat(.27+.51*y+.15*x));
 Hit a{240};double oc=trace(Ray(p,hemi(up)),a)?exp(-a.t/93):0;
 Hit h{480};double key=trace(Ray(p,cone(lights[0].d,.75)),h,true)?1:0;
 double f=sat((.72*oc+.245*key)*shadowScale);
 return bg*(1-f)+V{.012,.023,.032}*f;
}
unsigned char encode(double x){
 x=max(0.,x);if(x>.84)x=.84+.16*(1-exp(-((x-.84)/.16)));
 return (unsigned char)round(255*sat(x<=.0031308?12.92*x:1.055*pow(x,1/2.4)-.055));
}
int main(int argc,char**argv){
 if(argc<9)return 2;
 ifstream file(argv[1]);Tri t;while(file>>t.mat){for(auto&v:t.v)file>>v.x>>v.y>>v.z;for(auto&z:t.z)file>>z;tr.push_back(t);}
 if(tr.empty())return 3;prepare();
 int W=atoi(argv[3]),H=atoi(argv[4]),samples=atoi(argv[5]);
 double az=atof(argv[6])*pi/180,el=atof(argv[7])*pi/180,fill=atof(argv[8]),dist=argc>9?atof(argv[9]):970;
 if(argc>10&&atoi(argv[10])==1)mat[4]=mat[3];
 if(argc>10&&atoi(argv[10])==2)mat[4]={.06,.089,.119};
 if(argc>11)shadowScale=atof(argv[11]);
 V eye={sin(az)*cos(el),-cos(az)*cos(el),sin(el)},R={cos(az),sin(az),0},U=cross(eye,R);
 V center=(nodes[0].b.lo+nodes[0].b.hi)*.5,cam=center+eye*dist;
 floorZ=nodes[0].b.lo.z-.005;
 Box screen;for(auto&t:tr)for(auto&p:t.v){V a=p-center;double s=dist/(dist-dot(a,eye));screen.add({dot(a,R)*s,dot(a,U)*s,0});}
 V mid=(screen.lo+screen.hi)*.5,d=screen.hi-screen.lo;double scale=max(d.x/W,d.y/H)/fill;
 vector<unsigned char> rgb(W*H*3);atomic<int> row(0);
 auto worker=[&](){while(true){int j=row++;if(j>=H)return;for(int i=0;i<W;i++){
  seed=(i+j*W+1)*2654435761u;V color={};
  for(int s=0;s<samples;s++){
   double X=(i+rnd()-W*.5)*scale+mid.x,Y=(H*.49-j-rnd())*scale+mid.y;
   Ray ray(cam,unit(R*X+U*Y-eye*dist));Hit h{dist*3};
   if(trace(ray,h))color=color+shade(ray,h);
   else color=color+ground(cam+ray.d*((floorZ-cam.z)/ray.d.z),double(i)/W,double(j)/H);
  }
  color=color/double(samples);for(int c=0;c<3;c++)rgb[(j*W+i)*3+c]=encode(color[c]);
 }}};
 vector<thread> workers;for(int i=0;i<12;i++)workers.emplace_back(worker);for(auto&th:workers)th.join();
 ofstream out(argv[2],ios::binary);out.write((char*)rgb.data(),rgb.size());
}
