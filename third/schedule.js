/* جدول فتح غرف ثالث متوسط. القيم: 'open' مفتوحة دائمًا، أو وقت فتح بتوقيت الرياض مثل '2026-12-20T07:00:00+03:00'، أو null مقفلة حتى يُحدَّد الموعد. */
window.ROOM_SCHEDULE = {
  equations:          { title:'الفصل الأول',  sub:'المعادلات الخطية',            city:'قلعة الميزان',      open:'open' },
  functions:          { title:'الفصل الثاني', sub:'العلاقات والدوال الخطية',     city:'متاهة الخرائط',     open:'open' },
  'linear-functions': { title:'الفصل الثالث', sub:'الدوال الخطية',               city:'برج المنحدرات',     open:'open' },
  inequalities:       { title:'الفصل الرابع', sub:'المتباينات الخطية',           city:'جسر الحدود',        open:'open' },
  systems:            { title:'الفصل الخامس', sub:'أنظمة المعادلات الخطية',      city:'مدينة التقاطعات',   open:'open' }
};
window.roomIsOpen = function(key){
  var s = window.ROOM_SCHEDULE[key]; if(!s) return true;
  if(/[?&]key=teacher/.test(location.search)) return true;
  if(s.open === 'open') return true;
  if(!s.open) return false;
  return Date.now() >= new Date(s.open).getTime();
};
window.roomGuard = function(key){
  if(!window.roomIsOpen(key)) location.replace('../third/?locked=' + key);
};
