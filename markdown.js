/* A deliberately small Markdown subset. Every emitted node is constructed
   using the DOM API, never HTML injection. No fetch, embed, or implicit URL. */
(() => {
  'use strict';
  const create=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
  function render(dest,src,notes,follow) {
    const lines=String(src).replace(/\r\n?/g,'\n').split('\n');
    function inline(host,source) {
      const tok=/\x60[^\x60\n]+\x60|\[\[[^\]\n]+\]\]|\[[^\]\n]{1,300}\]\(https?:\/\/[^()\s]{1,2048}\)|\*\*[^*\n]+\*\*|__[^_\n]+__|\*[^*\n]+\*|(?:^|(?<=\s))_[^_\n]+_(?=\s|[.,，。！？]|$)/giu;
      let pos=0;
      for(const hit of source.matchAll(tok)){
        const v=hit[0];
        if(hit.index>pos)host.append(source.slice(pos,hit.index));
        if(v[0]==='\x60')host.append(create('code',v.slice(1,-1)));
        else if(v.startsWith('[[')){
          const [key,...label]=v.slice(2,-2).split('|');
          const target=notes.get(key.trim()),caption=label.join('|').trim()||target?.cn||target?.title||key.trim();
          if(target) {
            const link=create('a',caption);link.href='#'+encodeURIComponent(target.id);
            link.addEventListener('click',e=>{
              if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
              e.preventDefault();follow(target);
            });host.append(link);
          }else host.append(caption);
        }else if(v[0]==='['){
          const i=v.indexOf('](');const link=create('a',v.slice(1,i));
          try{
            const url=new URL(v.slice(i+2,-1));
            if(!['https:','http:'].includes(url.protocol))throw Error();
            link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';host.append(link);
          }catch{host.append(link.textContent)}
        }else{
          const strong=v[1]===v[0],k=strong?2:1;
          host.append(create(strong?'strong':'em',v.slice(k,-k)));
        }
        pos=hit.index+v.length;
      }
      if(pos<source.length)host.append(source.slice(pos));
    }
    const head=/^ {0,3}(#{1,6})\s+(.+)$/,quote=/^ {0,3}>\s?(.*)$/,item=/^\s*([-+*]|\d+[.)])\s+(.+)$/,fence=/^ {0,3}(\x60{3,}|~{3,})/;
    const block=s=>head.test(s)||quote.test(s)||item.test(s)||fence.test(s)||/^\s*---+\s*$/.test(s);
    let i=0;
    while(i<lines.length){
      const line=lines[i++];if(!line.trim())continue;
      let m;
      if((m=fence.exec(line))){
        const body=[];while(i<lines.length&&!lines[i].trimStart().startsWith(m[1]))body.push(lines[i++]);
        i++;const pre=create('pre');pre.append(create('code',body.join('\n')));dest.append(pre);
      }else if((m=head.exec(line))){
        const h=create('h'+Math.min(6,Math.max(2,m[1].length)));inline(h,m[2]);dest.append(h);
      }else if((m=quote.exec(line))){
        const q=create('blockquote');inline(q,m[1]);while(i<lines.length&&(m=quote.exec(lines[i]))){q.append(create('br'));inline(q,m[1]);i++}dest.append(q);
      }else if((m=item.exec(line))){
        const ord=/^\d/.test(m[1]),list=create(ord?'ol':'ul');
        if(ord)list.start=parseInt(m[1],10);
        i--;while(i<lines.length&&(m=item.exec(lines[i]))&&ord===/^\d/.test(m[1])){
          const li=create('li');inline(li,m[2]);list.append(li);i++;
        }dest.append(list);
      }else if(/^\s*---+\s*$/.test(line))dest.append(create('hr'));
      else{
        const para=create('p');inline(para,line);
        while(i<lines.length&&lines[i].trim()&&!block(lines[i])){para.append(create('br'));inline(para,lines[i++])}
        dest.append(para);
      }
    }
  }
  window.GardenMarkdown={render};
})();
