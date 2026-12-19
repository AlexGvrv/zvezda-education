/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.106 */
'use strict';

const SectionStories = (() => {
 const stories = {
  home: ['Главное', 'home', [
   ['Начни с одного шага', 'Выбери свой класс и открой первую тему. В «Маршруте дня» можно поставить цель и решать в своём темпе.'],
   ['Продолжай с того места, где остановился', 'Вернись к уроку, тренировке или варианту с Главной. Незавершённый ответ сохранится на этом устройстве.'],
   ['Всё необходимое рядом', 'Изучай правила, решай варианты, открывай модели в Мастерской и проверяй свой прогресс.']
  ]],
  academy: ['Учёба', 'book', [
   ['Математика становится понятнее', 'Темы собраны по классам и разделам. Прокрути колесо классов или найди тему через поиск.'],
   ['От правила к пониманию', 'Прочитай объяснение, разбери пример и проверь условия применения формулы. Звёздочка может озвучить правило.'],
   ['Закрепи знания', 'Реши задание самостоятельно, затем открой ответ. Там, где доступен тренажёр, попытки учитываются в прогрессе.']
  ]],
  examHub: ['Экзамены', 'exam', [
   ['Готовься уверенно', 'Здесь собраны варианты ВПР, ОГЭ и ЕГЭ. Доступные экзамены зависят от выбранного класса.'],
   ['Проверь свои знания', 'Выбери вариант и реши его без таймера. Когда освоишь формат, попробуй пройти работу с отсчётом времени.'],
   ['Учись на своих ошибках', 'Открой результаты, сравни свой ход решения с разбором и выбери темы, которые стоит повторить.']
  ]],
  masterHub: ['Мастерская', 'geometry', [
   ['Математика оживает', 'Меняй параметры моделей, двигай точки и разбирай примеры по шагам. Проверь, как меняется результат.'],
   ['Исследуй своими руками', 'Построй график по своей формуле или фигуру по условию задачи. Разверни чертёж, чтобы увидеть детали.'],
   ['Учись играя', 'Потренируй устный счёт в «Играх» и проверь логику в головоломках. Начни с привычных действий.']
  ]],
  games: ['Игры', 'game', [
   ['Устный счёт в движении', 'В «Числовой змейке» веди змейку к ответу, а в «Числовых шариках» выбирай цель с нужным числом.'],
   ['Выбери сложность', 'Начни с привычных действий. В играх можно поставить раунд на паузу и вернуться к нему.'],
   ['Разомни логику', 'В «Территории мысли» есть головоломки с числами, переливаниями и маршрутами.']
  ]],
  progress: ['Мой прогресс', 'progress', [
   ['Каждый шаг имеет значение', 'По проверенным заданиям видно, сколько навыков освоено. Отметки о прочитанном помогают следить за правилами.'],
   ['Посмотри, чему ты научился', 'Изучи статистику и карту знаний. Если навык просел или пора повторить тему, загляни в «Следующий шаг».'],
   ['Твой прогресс всегда с тобой', 'Прогресс хранится на устройстве. Чтобы перенести его, скачай JSON в настройках и импортируй файл на другом устройстве.']
  ]],
  route: ['Маршрут', 'progress', [
   ['Поставь цель на день', 'Выбери число заданий, которое успеешь решить, и начни тренировку.'],
   ['Вернись к сложному', 'Обращай внимание на темы, которые уже пора повторить. Они появятся в рекомендациях.']
  ]],
  personal: ['Карта знаний', 'book', [
   ['Проследи связи', 'Выбери навык и посмотри, какие правила нужны для его изучения и что открывается дальше.'],
   ['Начни с основы', 'Если новая тема кажется трудной, открой предыдущее правило и проверь себя.']
  ]],
  lab: ['Графики и модели', 'graph', [
   ['Построй график', 'Выбери семейство функций или введи свою формулу. Измени коэффициент и посмотри, как меняется кривая.'],
   ['Исследуй функцию', 'Коснись графика или выбери точку стрелками. Разверни график для увеличения и открой таблицу значений.']
  ]],
  workshop: ['Геометрия', 'geometry', [
   ['Выбери фигуру', 'Колесо переключает семейства фигур. Открой свойства фигуры, связанные правила и построения.'],
   ['Проверь обоснование', 'В доказательстве опирайся на данные задачи и на свойства фигуры. На чертеже удобно искать связи.']
  ]],
  geometryHelper: ['Помощник по геометрии', 'geometry', [
   ['Введи то, что известно', 'Выбери фигуру и заполни данные из условия. Например, для треугольника можно начать со сторон или углов.'],
   ['Изучи результат', 'Посмотри, какие величины удалось найти, и раскрой шаги. В режиме доказательства выбери нужное утверждение.']
  ]],
  geometry24: ['Плоские фигуры', 'geometry', [
   ['Построй фигуру', 'Поставь точки или выбери готовую фигуру. Перемещай точки и смотри, что происходит с длинами и углами.'],
   ['Проверь закономерность', 'Сравни несколько положений. Когда подписи мешают друг другу, разверни чертёж.']
  ]],
  geometry25: ['Построения и 3D', 'geometry', [
   ['Поверни тело', 'Измени размеры и положение, чтобы рассмотреть рёбра, грани и сечения.'],
   ['Сложи развёртку', 'Перемещай ползунок и проследи, какие стороны становятся соседними после складывания.']
  ]],
  visuals: ['Наглядная математика', 'graph', [
   ['Проверь догадку', 'Выбери модель и предположи, как изменится результат. Затем передвинь ползунок и сравни.'],
   ['Загляни в правило', 'Раскрой список «Правила по теме», если хочешь прочитать объяснение или повторить формулу.']
  ]],
  steps: ['Решение по шагам', 'book', [
   ['Найди подходящий пример', 'Выбери класс на колесе и найди тему. На плитке может быть формула или короткое условие.'],
   ['Предскажи следующий шаг', 'Попробуй решить часть задачи, затем открой шаг и сравни с объяснением.']
  ]],
  mind: ['Территория мысли', 'game', [
   ['Выбери головоломку', 'Попробуй магический квадрат, переправу или задачу с мерными сосудами.'],
   ['Ищи закономерность', 'Если ход не сработал, сравни результат с целью и попробуй другой путь.']
  ]],
  rules: ['Библиотека правил', 'book', [
   ['Найди материал', 'Введи название темы. Результат можно открыть как учебную карточку с объяснением и примерами.'],
   ['Отметь прочитанное', 'Когда дочитаешь тему, отметь её под карточкой. Освоение навыка обновится по результатам тренировки.']
  ]],
  settings: ['Настройки', 'settings', [
   ['Настрой удобный вид', 'Здесь можно изменить свой школьный класс и выбрать светлую, тёмную или системную тему.'],
   ['Возьми уроки с собой', 'В офлайн-загрузках можно сохранить учебные и голосовые пакеты. Резервная копия поможет перенести прогресс в другой браузер.']
  ]],
  gradeProfile: ['Школьный класс', 'book', [
   ['Выбери свой класс', 'От класса зависит набор тем и экзаменов. Чтобы повторить материал младших классов, используй колесо в «Учёбе».'],
   ['Вернись к настройкам позже', 'Если нужно изменить школьный класс, кнопка «Изменить класс» есть на Главной и в настройках.']
  ]],
  track: ['Темы подготовки', 'exam', [
   ['Проверь отдельный навык', 'Выбери тему, в которой хочешь потренироваться. Прочитай правило и закрепи способ решения на нескольких заданиях.'],
   ['Собери знания вместе', 'После отдельных тем пройди смешанную тренировку или целый вариант.']
  ]],
  reference: ['Структура экзаменов', 'exam', [
   ['Узнай, как устроена работа', 'Здесь можно сверить типы заданий, число частей и требования к ответам.'],
   ['Открой первоисточник', 'Используй ссылки рядом с описанием варианта, чтобы уточнить актуальные условия экзамена.']
  ]],
  catalog: ['Каталог источников', 'book', [
   ['Уточни, откуда взята тема', 'В каталоге собраны ссылки и указатели к учебным материалам. Воспользуйся поиском по разделу.'],
   ['Вернись к объяснению', 'Правило, примеры и самостоятельная практика доступны в карточках «Учёбы».']
  ]],
  practice: ['Каталог практики', 'book', [
   ['Выбери навык', 'Найди тему, которую хочешь повторить. В упражнении можно сверить ответ и посмотреть разбор.'],
   ['Попробуй ещё раз', 'Реши похожее задание без подсказки, чтобы проверить, что способ запомнился.']
  ]],
  guide: ['Звёздочка', 'star', [
   ['Твой помощник в учёбе', 'Спроси Звёздочку о математике. Она учитывает тему открытого урока и помогает понять следующий шаг.'],
   ['Просто спроси', 'Напиши вопрос или нажми микрофон после настройки голоса. Можно попросить найти правило или объяснить пример.'],
   ['Слушай и разбирайся', 'Нажми «Озвучить» в карточке правила или используй динамик в чате. Голосовые пакеты можно скачать в настройках.']
  ]]
 };
 const icons = {
  home:'M3 10 12 3l9 7v11h-6v-7H9v7H3z', book:'M12 5C8 3 5 3 3 4v15c4-1 6-1 9 1 3-2 5-2 9-1V4c-2-1-5-1-9 1zM12 5v15',
  exam:'m2 9 10-5 10 5-10 5zM6 11v6c4 3 8 3 12 0v-6M22 9v7',
  geometry:'M3 21 12 3l9 18zM7 15l4 2m3-8-3 2',
  game:'M6 7h12l3 4 1 6-2 3-4-4H8l-4 4-2-3 1-6zM7 10v5m-2.5-2.5h5m5-1.5h1m2 3h1',
  progress:'M3 19h18M6 16v-3m6 3V9m6 7V5', graph:'M4 3v17h17M6 16c5 0 7-11 13-11',
  settings:'M4 7h16M4 17h16M9 4v6m6 4v6', star:'M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10z'
 };
 const scope = location.pathname.replace(/index\.html$/, '');
 const keyFor = id => 'zvezda-story:' + scope + ':' + id;
 const seenHere = new Set();
 let currentDialog = null;
 const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + icons[name] + '"/></svg>';

 function wasSeen(id) {
  try { return seenHere.has(id) || localStorage.getItem(keyFor(id)) === '1'; }
  catch { return seenHere.has(id); }
 }
 function update(button, id) {
  const name = stories[id][0];
  const seen = wasSeen(id);
  button.dataset.seen = String(seen);
  button.setAttribute('aria-label', seen ? 'Снова открыть историю «' + name + '»' : 'Открыть историю «' + name + '»');
  button.querySelector('.section-story-label').textContent = seen ? 'Повторить историю' : 'О разделе';
 }
 const palettes = {home:'lilac',book:'blue',exam:'gold',geometry:'mint',graph:'mint',
  game:'mint',progress:'rose',star:'violet',settings:'lilac'};
 const escape = value => value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 function show(id, button) {
  if (currentDialog?.open || document.querySelector('dialog[open]')) return;
  const [name, symbol, slides] = stories[id];
  const dialog = document.createElement('dialog');
  dialog.className = 'section-story-dialog';
  dialog.dataset.story = id;
  dialog.dataset.palette = palettes[symbol];
  dialog.setAttribute('aria-labelledby', 'sectionStoryName');
  dialog.innerHTML = `<div class="section-story-frame">
   <header class="section-story-header">
    <div class="section-story-segments" role="progressbar" aria-label="Прогресс истории" aria-valuemin="0" aria-valuemax="${slides.length}">
     ${slides.map(() => '<span></span>').join('')}
    </div>
    <div class="section-story-top"><span id="sectionStoryName" class="section-story-section">${escape(name)}</span>
     <button class="section-story-close" type="button" aria-label="Закрыть историю"><span aria-hidden="true">×</span></button></div>
   </header>
   <div class="section-story-scroll" role="region" aria-label="Содержание истории" tabindex="0">
    <div class="section-story-deck" aria-live="polite" aria-atomic="true">
     ${slides.map(([title,copy],slot)=>`<article class="section-story-slide" inert aria-hidden="true">
      <figure class="section-story-art">${StoryArt.illustration(id,slot)}</figure>
      <h2 tabindex="-1">${escape(title)}</h2><p class="section-story-copy">${escape(copy)}</p>
     </article>`).join('')}
    </div>
   </div>
   <footer class="section-story-actions"><button class="section-story-back" type="button" data-story-back hidden aria-label="Назад">←</button>
    <button class="section-story-next" type="button" data-story-next><span></span><span aria-hidden="true">→</span></button></footer>
  </div>`;
  const find = selector => dialog.querySelector(selector);
  const panels = [...dialog.querySelectorAll('.section-story-slide')];
  const progress = find('.section-story-segments');
  const scroll = find('.section-story-scroll');
  const back = find('[data-story-back]');
  const forward = find('[data-story-next]');
  let index = 0;
  let touch = null;
  let outside = false;
  let keepFocus = true;
  function draw(direction = 0) {
   const last = index === panels.length - 1;
   const focusedPanel = panels.some(panel => panel.contains(document.activeElement));
   const focusBack = document.activeElement === back;
   dialog.style.setProperty('--story-direction',String(direction));
   for (const [slot,panel] of panels.entries()) {
    const active = slot === index;
    panel.inert = !active;
    panel.setAttribute('aria-hidden',String(!active));
    progress.children[slot].dataset.state = active ? 'current' : slot < index ? 'visited' : 'next';
   }
   progress.setAttribute('aria-valuenow',String(index + 1));
   back.hidden = index === 0;
   forward.firstElementChild.textContent = last ? 'Готово' : 'Дальше';
   forward.lastElementChild.textContent = last ? '✓' : '→';
   scroll.scrollTop = 0;
   if (focusedPanel) panels[index].querySelector('h2').focus({preventScroll:true});
   else if (back.hidden && focusBack) forward.focus({preventScroll:true});
  }
  function next() {
   if (index < panels.length - 1) { index++; draw(1); return; }
   seenHere.add(id);
   try { localStorage.setItem(keyFor(id), '1'); } catch {}
   dialog.close();
  }
  function previous() {
   if (index > 0) { index--; draw(-1); }
  }
  forward.addEventListener('click',next);
  back.addEventListener('click',previous);
  find('.section-story-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('pointerdown',event=>{ outside = event.target === dialog; });
  dialog.addEventListener('click',event=>{
   if (outside && event.target === dialog) dialog.close();
   outside = false;
  });
  dialog.addEventListener('keydown',event=>{
   if (event.altKey || event.ctrlKey || event.metaKey) return;
   if (event.key === 'ArrowLeft') { event.preventDefault(); previous(); }
   if (event.key === 'ArrowRight' && index < panels.length - 1) { event.preventDefault(); next(); }
  });
  scroll.addEventListener('pointerdown',event=>{
   if (event.pointerType === 'touch' && event.isPrimary) touch = {id:event.pointerId,x:event.clientX,y:event.clientY};
  });
  scroll.addEventListener('pointercancel',()=>{touch = null;});
  scroll.addEventListener('pointerup',event=>{
   if (touch?.id !== event.pointerId) return;
   const dx = event.clientX - touch.x;
   const dy = event.clientY - touch.y;
   touch = null;
   if (Math.abs(dx) < 44 || Math.abs(dx) < 1.4 * Math.abs(dy)) return;
   if (dx > 0) previous();
   else if (index < panels.length - 1) next();
  });
  dialog.leaveSection = () => { keepFocus = false; dialog.close(); };
  dialog.addEventListener('close',()=>{
   dialog.remove();
   if (currentDialog === dialog) currentDialog = null;
   const anchor = button.isConnected ? button : document.querySelector('[data-section-story="' + id + '"]');
   if (keepFocus && anchor) { update(anchor,id); anchor.focus({preventScroll:true}); }
  });
  currentDialog = dialog;
  document.body.append(dialog);
  draw();
  dialog.showModal();
  panels[0].querySelector('h2').focus({preventScroll:true});
 }
 function mount(main, page) {
  if (currentDialog?.open && currentDialog.dataset.story !== page) currentDialog.leaveSection();
  if (!Object.hasOwn(stories, page)) return;
  const heading = page === 'settings' ? main.querySelector('.clean-settings > h1')
   : page === 'guide' ? main.querySelector('.chat-heading h2')
   : main.querySelector(':scope > .page-title') || main.querySelector(':scope > .pane-title, h1');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'section-story';
  button.dataset.sectionStory = page;
  button.dataset.palette = palettes[stories[page][1]];
  button.setAttribute('aria-haspopup', 'dialog');
  button.innerHTML = '<span class="section-story-ring">' + icon(stories[page][1]) + '</span><span class="section-story-label"></span>';
  update(button, page);
  button.addEventListener('click', () => show(page, button));
  if (heading && !['guide','settings'].includes(page)) {
   const row = document.createElement('div');
   row.className = 'section-story-heading';
   heading.before(row);
   row.append(heading, button);
  } else if (heading) {
   heading.after(button);
  } else {
   main.prepend(button);
  }
 }
 window.addEventListener('storage', event => {
  const button = document.querySelector('[data-section-story]');
  if (button && (!event.key || event.key === keyFor(button.dataset.sectionStory))) update(button, button.dataset.sectionStory);
 });
 return Object.freeze({mount});
})();
