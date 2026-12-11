const $ = id => document.getElementById(id);
const $$ = selector => [...document.querySelectorAll(selector)];
const load = key => { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; } };
const add = (key, value) => { try { localStorage.setItem(key, JSON.stringify([...load(key), value])); return true; } catch { return false; } };

/* One-time review reset: clears reviews saved by the previous version.
   New reviews submitted after this reset will continue to work normally. */
try {
  if (localStorage.getItem('emberReviewsReset2026') !== 'done') {
    localStorage.removeItem('emberReviews');
    localStorage.setItem('emberReviewsReset2026', 'done');
  }
} catch {}
const note = (form, message, success=false) => {
  const banner = form.querySelector('.form-banner');
  if (!banner) return;
  banner.textContent = `${success ? '✓' : 'Please note:'} ${message}`;
  banner.className = `form-banner show${success ? ' success' : ''}`;
};
const setErr = (id, message) => {
  const field = $(id), error = $('err-' + id);
  if (field) field.classList.toggle('invalid', !!message);
  if (error) { error.textContent = message; error.classList.toggle('show', !!message); }
};
const validate = (form, errors, failMessage) => {
  let first = null;
  Object.entries(errors).forEach(([id, message]) => { setErr(id, message); if (message && !first) first = id; });
  if (first) {
    note(form, failMessage);
    const field = $(first);
    field?.scrollIntoView({block:'center', behavior:'smooth'});
    field?.focus();
    return false;
  }
  return true;
};
document.addEventListener('input', event => {
  const form = event.target.closest('form');
  if (!form) return;
  setErr(event.target.id, '');
  form.querySelector('.form-banner')?.classList.remove('show');
});
document.addEventListener('change', event => {
  if (event.target.closest('form')) setErr(event.target.id, '');
});
document.addEventListener('error', event => {
  if (event.target.tagName === 'IMG') event.target.classList.add('broken');
}, true);

const checkName = value => !value ? 'Please enter your full name.'
  : !/^[A-Za-zÀ-ÿ.'\- ]+$/.test(value) ? 'Please use letters for your name.'
  : value.trim().split(/\s+/).length < 2 ? 'Please enter your first and last name.' : '';
const checkEmail = value => {
  const parts = value.toLowerCase().split('@');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return 'Please enter a valid email address.';
  if (!/^[a-z0-9._%+-]+$/.test(parts[0]) || /^\.|\.$|\.\./.test(parts[0]) || !/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(parts[1])) return 'Please check your email address.';
  return '';
};
const checkPhone = value => {
  const digits = value.replace(/[\s\-()]/g, '');
  return /^09\d{9}$/.test(digits) || /^\+639\d{9}$/.test(digits) ? '' : 'Enter a valid Philippine mobile number, such as 09XXXXXXXXX.';
};
const starText = n => '★'.repeat(n) + '☆'.repeat(5-n);

/* Reservations: availability is saved in this browser for the website demonstration. */
if ($('reservationForm')) {
  const CAPACITY = 36, DAYS_AHEAD = 30;
  const times = [];
  for (let hour=11; hour<22; hour++) times.push(`${hour}:00`, `${hour}:30`);
  const pad = n => String(n).padStart(2,'0');
  const toISO = date => `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`;
  const minutes = time => Number(time.split(':')[0])*60 + Number(time.split(':')[1]);
  const formatTime = time => { const [h,m]=time.split(':').map(Number); return `${h%12||12}:${pad(m)} ${h>=12?'PM':'AM'}`; };
  const formatDate = value => new Date(value+'T00:00:00').toLocaleDateString('en-PH',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
  const guestCount = () => { const value=$('guests').value; return value ? (value.startsWith('7')?8:Number(value[0])) : 1; };
  const bookings = () => load('emberBookings');
  const seatsLeft = (date,time) => CAPACITY - bookings().filter(b=>b.date===date && b.time===time).reduce((sum,b)=>sum+Number(b.guests||1),0);
  const passed = (date,time) => { const now=new Date(); return date===toISO(now) && minutes(time)<=now.getHours()*60+now.getMinutes()+60; };
  const slotAvailable = (date,time,count) => !passed(date,time) && seatsLeft(date,time)>=count;
  const dayAvailable = (date,count) => times.some(time=>slotAvailable(date,time,count));
  function drawCalendar() {
    const start=new Date(); start.setHours(0,0,0,0);
    const end=new Date(start); end.setDate(end.getDate()+DAYS_AHEAD);
    $('calCaption').textContent=`${start.toLocaleDateString('en',{month:'long',day:'numeric'})} – ${end.toLocaleDateString('en',{month:'long',day:'numeric',year:'numeric'})}`;
    const offset=start.getDay();
    let html='<div class="day empty" aria-hidden="true"></div>'.repeat(offset);
    for(let i=0;i<=DAYS_AHEAD;i++) {
      const date=new Date(start); date.setDate(start.getDate()+i);
      const value=toISO(date), selected=value===$('date').value;
      if(!dayAvailable(value,guestCount())) html+=`<button type="button" class="day full" disabled aria-label="${formatDate(value)} fully booked" title="Fully booked">${date.getDate()}<small>Full</small></button>`;
      else html+=`<button type="button" class="day ${selected?'selected':'available'}" data-date="${value}" aria-pressed="${selected}">${date.getDate()}<small>${selected?'Selected':'Available'}</small></button>`;
    }
    $('calendar').innerHTML=html;
  }
  function drawSlots() {
    const date=$('date').value, selected=$('time').value, count=guestCount();
    if(!date) { $('slots').innerHTML='<p class="hint">Choose an available date to view reservation times.</p>'; return; }
    const html=times.map(time=>{
      if(passed(date,time)) return '';
      const remaining=seatsLeft(date,time), chosen=time===selected;
      if(remaining<count) return `<button type="button" class="slot full" disabled>${formatTime(time)}<small>Fully booked</small></button>`;
      return `<button type="button" class="slot ${chosen?'selected':'available'}" data-time="${time}" aria-pressed="${chosen}">${formatTime(time)}<small>${chosen?'Selected':'Available'}</small></button>`;
    }).join('');
    $('slots').innerHTML=`<div class="slot-grid">${html}</div>${selected?`<p class="summary">Selected: ${formatDate(date)} at ${formatTime(selected)}</p>`:''}`;
  }
  function refreshAvailability() {
    const date=$('date').value, time=$('time').value, count=guestCount();
    if(date && !dayAvailable(date,count)) { $('date').value=''; $('time').value=''; }
    else if(time && !slotAvailable(date,time,count)) $('time').value='';
    drawCalendar(); drawSlots();
  }
  document.addEventListener('click', event=>{
    const button=event.target.closest('[data-date],[data-time]');
    if(!button || !$('reservationForm')?.contains(button)) return;
    if(button.dataset.date) { $('date').value=button.dataset.date; $('time').value=''; }
    else $('time').value=button.dataset.time;
    setErr('date',''); setErr('time',''); refreshAvailability();
  });
  $('guests').addEventListener('change',refreshAvailability);
  const params=new URLSearchParams(location.search);
  if(params.get('occasion')) $('requests').value=`Occasion: ${params.get('occasion')}`;
  $('reservationForm').addEventListener('submit',event=>{
    event.preventDefault();
    const value=id=>$(id).value.trim(), date=value('date'), time=value('time'), count=guestCount();
    const errors={
      name:checkName(value('name')), email:checkEmail(value('email')), phone:checkPhone(value('phone')),
      guests:value('guests')?'':'Please select the number of guests.',
      date:!date?'Please choose an available date.':dayAvailable(date,count)?'':'That date is fully booked. Please choose another date.',
      time:!time?'Please choose an available time.':slotAvailable(date,time,count)?'':'That time is no longer available. Please choose another time.'
    };
    if(!validate(event.target,errors,'Please review the highlighted details and try again.')) return;
    const reservation={name:value('name'),email:value('email'),phone:value('phone'),date,time,guests:count,guestLabel:value('guests'),requests:value('requests'),createdAt:new Date().toISOString()};
    if(!add('emberBookings',reservation)) { note(event.target,'Your browser could not save this reservation. Please contact us by phone or email.',false); return; }
    note(event.target,`Thank you, ${reservation.name}! Your reservation details have been saved on this device for ${formatDate(date)} at ${formatTime(time)} for ${reservation.guestLabel}. To confirm directly with our team, call 09623209097 or email theemberroomdenniscie@gmail.com.`,true);
    event.target.reset(); $('date').value=''; $('time').value=''; refreshAvailability();
  });
  refreshAvailability();
}

/* Menu filters, search, and price sorting. */
if($('menuGrid')) {
  let category='all';
  const grid=$('menuGrid'), cards=$$('#menuGrid .card');
  cards.forEach(card=>card.dataset.price=card.querySelector('.price').textContent.replace(/\D/g,''));
  function drawMenu() {
    const query=$('menuSearch').value.trim().toLowerCase(), direction={low:1,high:-1}[$('menuSort').value]||0;
    let visible=0;
    [...cards].sort((a,b)=>direction*(Number(a.dataset.price)-Number(b.dataset.price))).forEach(card=>{
      grid.append(card);
      card.hidden=!((category==='all'||card.dataset.cat===category)&&card.textContent.toLowerCase().includes(query));
      if(!card.hidden) visible++;
    });
    $('menuEmpty').hidden=visible>0;
  }
  $('menuTabs').addEventListener('click',event=>{
    const button=event.target.closest('.tab'); if(!button)return;
    category=button.dataset.cat;
    $$('.tab').forEach(tab=>tab.classList.toggle('active',tab===button)); drawMenu();
  });
  $('menuSearch').addEventListener('input',drawMenu); $('menuSort').addEventListener('change',drawMenu);
}

/* Contact details and email inquiry form. */
if($('openStatus')) {
  const now=new Date(), minutesNow=now.getHours()*60+now.getMinutes(), open=minutesNow>=660&&minutesNow<1320;
  $('openStatus').textContent=open?'● Open now · closes at 10:00 PM':'● Closed now · opens at 11:00 AM';
  $('openStatus').classList.toggle('closed',!open);
}
if($('contactForm')) $('contactForm').addEventListener('submit',event=>{
  event.preventDefault();
  const name=$('cName').value.trim(), email=$('cEmail').value.trim(), message=$('cMessage').value.trim();
  if(!validate(event.target,{cName:checkName(name),cEmail:checkEmail(email),cMessage:message.length<10?'Please write at least 10 characters.':''},'Please review the highlighted details and try again.'))return;
  note(event.target,`Thank you, ${name}. Your email app will open with your message addressed to our team.`,true);
  location.href='mailto:theemberroomdenniscie@gmail.com?subject='+encodeURIComponent(`Website inquiry from ${name}`)+'&body='+encodeURIComponent(`${message}\n\nFrom: ${name}\nReply to: ${email}`);
});

/* Guest reviews. Reviews are stored in this browser. */
if($('reviewForm')) {
  const seed=[];
  const starButtons=$$('#rRatingBox button');
  const paint=(className,count)=>starButtons.forEach((button,index)=>button.classList.toggle(className,index<count));
  function drawReviews() {
    const all=[...load('emberReviews').reverse(),...seed], list=$('reviewList');
    list.replaceChildren(...all.map(review=>{
      const card=document.createElement('article'); card.className='card';
      const stars=document.createElement('h3'); stars.textContent=starText(review.rating);
      const quote=document.createElement('p'); quote.className='review-text'; quote.textContent=`“${review.text}”`;
      const name=document.createElement('h3'); name.className='review-name'; name.textContent=review.name;
      card.append(stars,quote,name);
      if(review.date){const date=document.createElement('div');date.className='review-meta';date.textContent=review.date;card.append(date);}
      return card;
    }));
    if (!all.length) { $('ratingSummary').textContent='No guest reviews yet. Be the first to share your experience.'; return; }
    const average=all.reduce((sum,review)=>sum+review.rating,0)/all.length;
    $('ratingSummary').innerHTML=`<span class="big">${average.toFixed(1)}</span><span class="stars-line">${starText(Math.round(average))}</span><br>Based on ${all.length} guest experiences`;
  }
  starButtons.forEach((button,index)=>{
    button.addEventListener('click',()=>{$('rRating').value=index+1;paint('on',index+1);setErr('rRating','');});
    button.addEventListener('mouseenter',()=>paint('hover',index+1));
    button.addEventListener('mouseleave',()=>paint('hover',0));
  });
  $('reviewForm').addEventListener('submit',event=>{
    event.preventDefault();
    const name=$('rName').value.trim(), comment=$('rComment').value.trim(), rating=Number($('rRating').value);
    if(!validate(event.target,{rName:!name?'Please enter your name.':'',rRating:rating?'':'Please choose a star rating.',rComment:comment.length<10?'Please write at least 10 characters.':''},'Please review the highlighted details and try again.'))return;
    const parts=name.split(/\s+/), displayName=parts.length>1?`${parts[0]} ${parts.at(-1)[0].toUpperCase()}.`:parts[0];
    if(!add('emberReviews',{name:displayName,rating,text:comment,date:new Date().toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'})})) {note(event.target,'Your browser could not save this review. Please try again.',false);return;}
    event.target.reset(); $('rRating').value=''; paint('on',0); drawReviews(); note(event.target,'Thank you for sharing your experience. Your review has been added on this device.',true);
  });
  drawReviews();
}
