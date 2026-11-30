// Three offline sound miniatures. The PCM generator and compositions are original.
(() => {
  const sampleRate=16000;
  const cache=new Map();
  function make(track,seconds) {
    if(cache.has(track)) return cache.get(track);
    const sampleCount=sampleRate*seconds, buffer=new ArrayBuffer(44+sampleCount*2);
    const head=new DataView(buffer);
    function tag(at,value){for(let i=0;i<value.length;i++)head.setUint8(at+i,value.charCodeAt(i));}
    tag(0,'RIFF');head.setUint32(4,36+sampleCount*2,true);tag(8,'WAVE');tag(12,'fmt ');head.setUint32(16,16,true);head.setUint16(20,1,true);head.setUint16(22,1,true);head.setUint32(24,sampleRate,true);head.setUint32(28,sampleRate*2,true);head.setUint16(32,2,true);head.setUint16(34,16,true);tag(36,'data');head.setUint32(40,sampleCount*2,true);
    const scales=[[196,246.94,293.66,220,329.63],[277.18,349.23,415.3,329.63,261.63],[174.61,220,261.63,349.23,293.66]];
    let seed=137+track, low=0; const tau=2*Math.PI,beat=[2.7,.85,1.7][track];
    for(let i=0;i<sampleCount;i++) {
      const t=i/sampleRate,idx=Math.floor(t/beat),f=scales[track][idx%5],phase=t%beat;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      low=.965*low+.035*(seed/2147483648-1);
      const envelope=(1-Math.exp(-phase*18))*Math.exp(-phase*[1.2,4.4,2.1][track]);
      const tint=Math.sin(tau*f*phase)+.25*Math.sin(tau*(track===1?2.71:2)*f*phase);
      const drone=.035*Math.sin(tau*scales[track][0]*.5*t + .18*Math.sin(t*.7));
      const mix=(.29*envelope*tint+low*(.4+.2*Math.cos(.8*t))+drone)*Math.min(1,t/.4,(seconds-t)/1.1);
      head.setInt16(44+2*i,Math.round(32767*mix),true);
    }
    const url=URL.createObjectURL(new Blob([buffer],{type:'audio/wav'}));cache.set(track,url);return url;
  }
  window.sceneSound={make};
})();
