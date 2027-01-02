const $ = s => document.querySelector(s)
const $$ = s => [...document.querySelectorAll(s)]
const dialog = $('dialog')
$('#menu').onclick = e => e.target.setAttribute('aria-expanded', $('#nav').classList.toggle('open'))
$('#nav').onclick = () => {
  $('#nav').classList.remove('open')
  $('#menu').setAttribute('aria-expanded', false)
}
$$('[data-demo]').forEach(button => button.onclick = () => {
  $('#status').textContent = ''
  dialog.showModal()
})
$('#close').onclick = () => dialog.close()
$('form').onsubmit = event => {
  event.preventDefault()
  const data = new FormData(event.target)
  const body = `I'd like a Triple Whale AI demo for ${data.get('company')}.\nName: ${data.get('person')}\nReply to: ${data.get('email')}`
  $('#status').textContent = 'Send the draft in your email app. If it did not open, email hello@triplewhaleai.com directly.'
  location.href = 'mailto:hello@triplewhaleai.com?subject=Demo%20request&body=' + encodeURIComponent(body)
}

if ($('#explorer')) {
  const money = n => '$' + Math.round(n).toLocaleString('en-US')
  const channels = [
    ['Meta Ads',42500,4.82,32,158,'<path d="M2 16C2 9 6 3 10 8L16 17C21 23 25 14 19 7S9 20 5 19Q2 19 2 16" stroke="#0866ff" stroke-width="3" fill="none"/>'],
    ['Google Ads',31200,5.36,27,176,'<path stroke="#fbbc04" stroke-width="7" stroke-linecap="round" d="M4 19L12 5"/><path stroke="#4285f4" stroke-width="7" stroke-linecap="round" d="M12 5L20 19"/><circle cx="4" cy="19" r="3.6" fill="#34a853"/>'],
    ['TikTok',14800,3.21,39,126,'<path d="M14 2v13a5 5 0 1 1-5-5M14 2q1 7 8 7" fill="none" stroke="#171717" stroke-width="4"/>'],
    ['Email',6400,7.64,18,190,'<rect x="1" y="4" width="22" height="16" rx="3" fill="#7858cb"/><path d="m3 7 9 6 9-6" fill="none" stroke="white" stroke-width="2"/>'],
    ['Pinterest',5100,2.96,44,114,'<circle cx="12" cy="12" r="11" fill="#df0022"/><path d="M7 14C3 4 21 3 17 14Q14 19 11 14M12 10L9 21" stroke="white" stroke-width="2.4" fill="none"/>']
  ]
  function spark(seed,down=false,metric=false) {
    const color = metric ? '#217cc9' : down ? '#df4444' : '#129764'
    const points = Array.from({length:21},(_,i)=> [i*5,25+(down?1:-1)*(i-10)*1.25+6*Math.sin(i*2.1+seed)+4*Math.cos(i*.83+seed)+3*Math.sin(i*4.78)])
    return `<svg aria-hidden="true" width="62" height="${metric?46:24}" viewBox="0 0 100 50" preserveAspectRatio="none"><polygon points="0,50 ${points.join(' ')} 100,50" fill="${color}" opacity=".09"/><polyline fill="none" stroke="${color}" stroke-width="${metric?1.8:2.6}" points="${points.join(' ')}"/></svg>`
  }
  $('#ranking').innerHTML = channels.map(([name,spend,roas,,,icon],i)=>`<tr><td><a href="#explorer" data-channel="${i+1}"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>${name}</a></td><td>${money(spend)}</td><td>${roas}x</td><td>${spark(i*2,i===2||i===4)}</td></tr>`).join('')
  const spend = channels.reduce((s,c)=>s+c[1],0)
  const average = f => channels.reduce((s,c)=>s+c[1]*f(c),0)/spend
  const all = [['All channels',spend,average(c=>c[2]),1/average(c=>1/c[3]),average(c=>c[4]/c[3])/average(c=>1/c[3])],...channels]
  let active = 0
  $('#tabs').innerHTML = all.map(c=>`<button>${c[0]}</button>`).join('')
  const tabs = $$('#tabs button')
  tabs.forEach((b,i)=>b.onclick=()=>{active=i;render()})
  $$('[data-channel]').forEach(link => link.onclick = () => {
    $('#period').value = '30'
    tabs[+link.dataset.channel].click()
  })
  $('#period').onchange = render
  function render(){
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===active))
    const days = +$('#period').value
    const factor = days===30?1:days===7?1.08:.93
    const [,base,r,c,l] = all[active]
    const roas=r*factor, cac=c/factor, ltv=l*factor
    const seed=active+days/30
    $('#metrics').innerHTML = ['Return on ad spend (ROAS)','Acquisition cost (CAC)','Lifetime value (LTV)'].map((name,i)=>{
      const change=[12.4,-6.8,8.2][i]-active*1.6+(factor-1)*50
      return `<div>${name}<b>${[roas.toFixed(2)+'x','$'+cac.toFixed(2),money(ltv)][i]}<span class="${(change<0)!==(i===1)?'loss':''}">${change<0?'↓':'↑'} ${Math.abs(change).toFixed(1)}%</span></b>${spark(seed+i,i===1,true)}</div>`
    }).join('')
    $('#cohorts').innerHTML=['Jun 2026','Jul 2026','Aug 2026','Sep 2026'].map((month,i)=>`<tr><td>${month}</td><td>${Math.round(base/cac*(.85+i*.1)).toLocaleString('en-US')}</td><td>${money(ltv*(.91+i*.06))}</td></tr>`).join('')
    const width=Math.max(240,$('#chart').clientWidth), n=days===90?15:days
    const dx=(width-50)/n
    const series = scale => {
      const weights=Array.from({length:n},(_,i)=>.71+.62*i/n+.16*Math.sin(i*1.8+seed*scale)+.13*Math.cos(i*3.4+seed))
      const total=weights.reduce((a,b)=>a+b)
      return weights.map(w=>w*base*days/30*scale/total)
    }
    const rev=series(roas), cost=series(1)
    const max=Math.ceil(Math.max(...rev)/400)*400
    const y=v=>195-v/max*180
    const x=i=>46+(i+.5)*dx
    const grid=Array.from({length:5},(_,i)=>`<path d="M45 ${y(max*i/4)}H${width}" stroke="#e3e7ec"/><text x="0" y="${y(max*i/4)+4}">$${max*i/4>=1000?+(max*i/4000).toFixed(1)+'k':max*i/4}</text>`).join('')
    const bars=cost.map((v,i)=>`<rect x="${x(i)-dx*.32}" y="${y(v)}" width="${dx*.64}" height="${195-y(v)}" fill="#a7d6ff"><title>Revenue ${money(rev[i])} · Spend ${money(v)}</title></rect>${i%Math.ceil(n/(width<450?4:7))===0?`<text x="${x(i)}" y="217" text-anchor="middle">Day ${1+i*days/n}</text>`:''}`).join('')
    $('#chart').innerHTML=`<svg role="img" aria-label="Revenue ${money(base*days/30*roas)}, spend ${money(base*days/30)}" viewBox="0 0 ${width} 225" font-size="11" fill="#596570">${grid}${bars}<polyline points="${rev.map((v,i)=>[x(i),y(v)]).join(' ')}" fill="none" stroke="#197acc" stroke-width="2.6" stroke-linejoin="round"/></svg>`
  }
  render()
  window.addEventListener('resize',render)
  function calculate(){
    const [budget,returnRate,margin]=$$('#budget input').map(el=>+el.value)
    $$('output').forEach((el,i)=>el.value=[money(budget),returnRate+'x',margin+'%'][i])
    const net=budget*(returnRate*margin/100-1)
    $('#result').innerHTML=['Attributed revenue','Contribution after ads','Marketing ROI'].map((label,i)=>`<div>${label}<b>${[money(budget*returnRate),money(net),Math.round(net/budget*100)+'%'][i]}</b></div>`).join('')
  }
  $('#budget').oninput=calculate
  calculate()
  const billing=$$('.switch button')
  billing.forEach((button,i)=>button.onclick=()=>{
    billing.forEach(b=>b.setAttribute('aria-pressed',b===button))
    $$('[data-price]').forEach(el=>{
      const price=+el.dataset.price
      el.textContent=money(i?price*10:price)
      el.nextElementSibling.textContent=i?'Per year · Two months free':'Per month · Billed monthly'
    })
  })
  billing[0].click()
}
