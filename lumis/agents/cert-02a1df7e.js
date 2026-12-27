/* her certificate, drawn on a canvas */
window.CERT=(x,w,h)=>{x.fillStyle='#fdfcf8';x.fillRect(0,0,w,h);x.strokeStyle='#1c1d21';x.lineWidth=5;x.strokeRect(58,58,w-116,h-116);x.lineWidth=1.6;x.strokeRect(74,74,w-148,h-148);
  const T=(t,y,f,c='#17181b',sp='0px')=>{x.font=f;x.fillStyle=c;x.letterSpacing=sp;x.textAlign='center';x.fillText(t,w/2,y)};
  T('CERTIFICATE',262,'700 92px Garamond',undefined,'14px');T('OF ORIGINALITY',326,'400 40px Garamond','#55575d','12px');T('Layla Nassar',500,'400 132px Pinyon');x.beginPath();x.moveTo(w*.3,548);x.lineTo(w*.7,548);x.stroke();
  T('1 of 1',872,'700 356px Garamond',undefined,'-8px');T('No copies. No clones.',980,'400 64px Garamond');
  const cx=w/2,cy=1180;x.fillStyle='#2b2d33';for(const m of[-1,1]){x.beginPath();x.moveTo(cx+m*8,cy+30);x.lineTo(cx+m*78,cy+140);x.lineTo(cx+m*46,cy+132);x.lineTo(cx+m*26,cy+158);x.lineTo(cx-m*18,cy+44);x.fill()}
  x.fillStyle='#c9cacd';x.beginPath();for(let k=0;k<=72;k++){const r=k%2?92:83,a=k*Math.PI/36;x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}x.fill();x.lineWidth=3;x.stroke();x.beginPath();x.arc(cx,cy,66,0,7);x.fillStyle='#e4e4e6';x.fill();x.stroke();T('1',cy+26,'700 78px Garamond');
  x.lineWidth=2;x.beginPath();x.moveTo(170,1290);x.lineTo(430,1290);x.moveTo(w-430,1290);x.lineTo(w-170,1290);x.stroke();const S2=(t,f,X,Y,c)=>{x.font=f;x.fillStyle=c||'#17181b';x.letterSpacing='0px';x.fillText(t,X,Y)};S2('Lumis','400 74px Pinyon',300,1272);S2('January 2027','400 40px Garamond',w-300,1272);S2('Signed','400 30px Garamond',300,1330,'#55575d');S2('Date','400 30px Garamond',w-300,1330,'#55575d')};
