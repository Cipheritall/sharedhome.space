const rest=[.42,.62,-.12];
export default {
 'living-room':{room:'home',cam:[.55,.85,.5,7.8,.12,.24],people:[{who:'a',at:[1.05,1.75],ry:.8,pose:{toast:1}},{who:'b',at:[1.95,1.85],ry:-.65,pose:{toast:1,t:1}}]},
 kitchen:{room:'kitchen',cam:[.1,1.15,0,5.9,-.1,.24],people:[{who:'a',at:[-.45,-1.3],ry:.5,pose:{toast:1}},{who:'b',at:[.75,-1.35],ry:-.45,pose:{toast:1,t:1}}]},
 fireside:{room:'camp',cam:[0,.85,0,5.9,0,.24],lamp:[0,2.4,3.2,.55],people:[{who:'a',at:[-1.5,.55],y:-.4,ry:1.2,pose:{sit:1,L:rest,R:[.5,.7,-.1]}},{who:'b',at:[1.5,.55],y:-.4,ry:-1.2,pose:{sit:1,R:rest,L:[.55,1.1,-.1]}}]},
 'entrance-hall':{room:'post',cam:[-.1,1.15,-.6,6.1,.1,.24],people:[{who:'a',at:[-1.0,-.5],ry:1.0,look:{top:'coat',topColor:'#6a2430',extra:'briefcase'},pose:{walk:.7,t:.25}},{who:'b',at:[.75,-.7],ry:-.8,pose:{R:[.55,1,-.1]}}]},
 terrace:{room:'light',cam:[.2,.8,-1.4,7,.1,.22],lamp:[.1,2.3,-1.4,.8],people:[{who:'a',at:[-.25,-2.9],ry:.7,look:{top:'dress',topColor:'#6a2430'},pose:{toast:1}},{who:'b',at:[.75,-2.9],ry:-.7,pose:{toast:1,t:1}}]},
 library:{room:'treasure',cam:[.85,1.1,-.6,5.7,-.08,.24],people:[{who:'a',at:[-.35,-.45],ry:.95,pose:{L:[.35,1.2,-.3]}},{who:'b',at:[2.6,-.55],ry:-.95,look:{extra:'book'},pose:{}}]},
 study:{room:'park',cam:[0,1.2,-.6,5.9,.08,.24],people:[{who:'a',at:[-1.7,-.45],ry:.9,pose:{L:[.3,1.3,-.3]}},{who:'b',at:[1.75,-.45],ry:-.9,look:{extra:'book'},pose:{}}]},
 pantry:{room:'market',cam:[0,1.05,0,6.2,.06,.24],lamp:[.1,2.5,1.2,1.25],people:[{who:'a',at:[-1.92,.45],ry:1.05,pose:{R:[.6,.8,.1],L:[.75,.8,.05]}},{who:'b',at:[1.95,.35],ry:-1.05,pose:{L:[.75,.8,.05]}}]},
};
