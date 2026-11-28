// Procedural tiny pixel-art textures. Nearest-filtered, warm PS1 palette.
const PALETTES = {
  strawberry: { base:'#d8443f', shade:'#9d282d', light:'#f0746a', dark:'#2b1a12', leaf:'#6a9c3c', seed:'#f4dc62' },
  orange:     { base:'#f6a63c', shade:'#c96f1e', light:'#ffd07a', dark:'#2b1a12', leaf:'#6a9c3c' },
  watermelon: { base:'#6a9c3c', shade:'#3f6b28', light:'#a2c96a', dark:'#2b1a12', flesh:'#e85a63', rind:'#e9e0a8', seed:'#2b1a12' },
  grape:      { base:'#8b5fbf', shade:'#5e3a8c', light:'#b78ee0', dark:'#2b1a12', leaf:'#6a9c3c' },
  banana:     { base:'#f4dc62', shade:'#c9a832', light:'#fff2a0', dark:'#2b1a12' },
  pineapple:  { base:'#e8b433', shade:'#b47c1c', light:'#ffd86b', dark:'#2b1a12', leaf:'#6a9c3c' },
  bomb:       { base:'#3a3232', shade:'#1b1010', light:'#6b5c5c', dark:'#120b0b', spark:'#ffd86b' },
};

function makeCanvas(n=32){ const c=document.createElement('canvas'); c.width=c.height=n; return c; }
function px(ctx,x,y,color,n=32,s=1){ ctx.fillStyle=color; ctx.fillRect(Math.floor(x*n/16),Math.floor(y*n/16),Math.ceil(n/16*s),Math.ceil(n/16*s)); }
function rect(ctx,x,y,w,h,color,n=32){ ctx.fillStyle=color; ctx.fillRect(Math.floor(x*n/16),Math.floor(y*n/16),Math.ceil(w*n/16),Math.ceil(h*n/16)); }

function fruitTexture(kind, n=32){
  const c=makeCanvas(n), x=c.getContext('2d'), p=PALETTES[kind];
  const P=(a,b,col)=>px(x,a,b,col,n);
  const R=(a,b,w,h,col)=>rect(x,a,b,w,h,col,n);
  if(kind==='strawberry'){
    R(4,5,8,9,p.base); R(4,5,8,2,p.light); R(4,12,8,2,p.shade);
    R(3,7,1,5,p.base); R(12,7,1,5,p.shade);
    P(4,5,p.dark);P(5,5,p.dark);P(6,4,p.dark);P(7,5,p.dark);P(8,4,p.dark);P(9,5,p.dark);P(10,5,p.dark);P(11,6,p.dark);
    R(5,4,6,1,p.leaf); P(6,3,p.leaf);P(8,3,p.leaf);P(9,4,p.leaf);
    [[5,8],[8,7],[11,9],[6,11],[9,12]].forEach(([a,b])=>P(a,b,p.seed));
    P(3,10,p.dark);P(12,11,p.dark);
  } else if(kind==='orange'){
    R(4,4,8,8,p.base); R(4,4,8,2,p.light); R(4,10,8,2,p.shade);
    R(3,6,1,4,p.base); R(12,6,1,4,p.shade);
    R(4,3,8,1,p.dark);R(3,4,1,8,p.dark);R(12,4,1,8,p.dark);R(4,12,8,1,p.dark);
    P(6,6,p.light);P(7,6,p.light);P(10,8,p.shade);P(5,9,p.shade);
    P(8,2,p.leaf);P(9,3,p.leaf);P(7,2,p.leaf);
    R(8,2,1,2,p.dark);
  } else if(kind==='watermelon'){
    R(3,4,10,8,p.base); R(3,4,10,1,p.light); R(3,11,10,1,p.shade);
    R(4,5,8,6,p.rind); R(5,6,6,4,p.flesh);
    [[6,7],[9,7],[7,9],[10,9]].forEach(([a,b])=>P(a,b,p.seed));
    R(3,4,1,8,p.dark);R(12,4,1,8,p.dark);R(3,12,10,1,p.dark);
    P(6,3,p.light);P(9,3,p.shade);
  } else if(kind==='grape'){
    [[5,5],[9,5],[7,8],[4,9],[10,9],[7,12]].forEach(([a,b],i)=>{
      R(a,b,3,3,i%2?p.shade:p.base); P(a,b,p.light); P(a+2,b+2,p.dark);
    });
    R(7,2,2,2,p.dark); P(8,1,p.leaf);P(9,2,p.leaf);
  } else if(kind==='banana'){
    R(4,5,2,2,p.base); R(5,7,2,2,p.base); R(6,9,2,2,p.base); R(8,10,2,2,p.base);
    R(10,9,2,2,p.shade); R(11,7,2,2,p.shade);
    R(4,5,2,1,p.light);R(5,7,2,1,p.light);R(6,9,2,1,p.light);
    P(3,5,p.dark);P(4,7,p.dark);P(5,9,p.dark);P(7,11,p.dark);P(9,12,p.dark);P(11,11,p.dark);P(12,9,p.dark);
    P(13,7,p.dark);
  } else if(kind==='pineapple'){
    R(5,5,6,7,p.base);
    for(let a=5;a<11;a++) for(let b=5;b<12;b++) if((a+b)%2===0) P(a,b,p.shade);
    P(6,6,p.light);P(9,7,p.light);P(7,10,p.light);
    R(4,4,8,1,p.dark);R(4,12,8,1,p.dark);R(4,5,1,7,p.dark);R(11,5,1,7,p.dark);
    [[6,4],[8,3],[9,4],[7,3]].forEach(([a,b])=>R(a,b-2,1,3,p.leaf));
  } else if(kind==='bomb'){
    R(5,6,6,6,p.base); R(5,6,6,2,p.light); R(5,10,6,2,p.shade);
    R(4,7,1,4,p.base);R(11,7,1,4,p.shade);
    R(5,5,6,1,p.dark);R(4,6,1,6,p.dark);R(11,6,1,6,p.dark);R(5,12,6,1,p.dark);
    P(7,8,p.light);P(8,8,p.light);
    R(7,3,2,2,p.dark); P(8,2,p.spark);P(9,1,p.spark);P(10,1,p.light);P(7,1,p.spark);
  }
  return c;
}

function halfTexture(kind,n=32){
  const c=fruitTexture(kind,n), x=c.getContext('2d');
  const img=x.getImageData(0,0,n,n);
  for(let y=0;y<n;y++) for(let X=0;X<n;X++){
    if(X<n/2){ const i=(y*n+X)*4; img.data[i+3]=0; }
  }
  x.putImageData(img,0,0);
  return c;
}

function boardTexture(n=128){
  const c=makeCanvas(n), x=c.getContext('2d');
  x.fillStyle='#c8793a'; x.fillRect(0,0,n,n);
  for(let i=0;i<n;i+=16){
    x.fillStyle=i%32===0?'#d98a48':'#b6652e';
    x.fillRect(i,0,16,n);
  }
  x.fillStyle='rgba(43,26,18,.22)';
  for(let y=0;y<n;y+=16) x.fillRect(0,y,n,2);
  for(let i=0;i<90;i++){
    x.fillStyle=i%2?'rgba(255,230,170,.18)':'rgba(80,40,15,.16)';
    x.fillRect((i*37)%n,(i*61)%n,2,2);
  }
  return c;
}

export { fruitTexture, halfTexture, boardTexture, PALETTES };
