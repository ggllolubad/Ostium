const {hy}=require('../r2kit'),Z=require('../parts_pv3');const C=hy.card('pv_break_the_circle',{}),c=Z.brickCellar(C);
for(const z of [1.6,1.8,2,2.2,2.4,2.7,3,3.4,3.8,4.2,4.6])console.log(z,c.P(0.72,0,z).map(Math.round),c.P(0.72,1.8,z).map(Math.round),c.P(1.72,0,z).map(Math.round));
