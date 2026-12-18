/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.102 */
'use strict';

const SectionStories = (() => {
 const stories = {
  home: ['Главная', 'home', [
   ['Начни с одного шага', 'Открой темы своего класса или продолжи с того места, где остановился.'],
   ['Найди время для математики', '«Маршрут дня» подбирает задания. В настройках маршрута можно выбрать цель, которая подходит твоему темпу.'],
   ['Следи за результатом', 'Карточка «Мой прогресс» показывает освоенные навыки, а библиотека — сколько тем доступно для твоего класса.']
  ]],
  academy: ['Учёба', 'book', [
   ['Выбери класс и тему', 'Прокрути колесо классов или найди тему через поиск. Открой раздел, затем нажми «Правило» или «Практика».'],
   ['Начни с правила', 'Прочитай объяснение, затем проверь себя на примере. Звёздочка может озвучить карточку.'],
   ['Проверь себя', 'Попробуй решить задание самостоятельно, прежде чем раскрыть ответ. У некоторых тем есть тренажёр с учётом прогресса.']
  ]],
  examHub: ['Экзамены', 'exam', [
   ['Выбери формат', 'Здесь собраны варианты ВПР, ОГЭ и ЕГЭ. Набор экзаменов зависит от выбранного класса.'],
   ['Решай в своём темпе', 'Начни в режиме без таймера. Когда привыкнешь к заданиям, попробуй пройти вариант с отсчётом времени.'],
   ['Разбери ошибки', 'После завершения открой результаты, посмотри решения и выбери темы, которые нужно повторить.']
  ]],
  masterHub: ['Мастерская', 'geometry', [
   ['Проверь идею на модели', 'Меняй параметры графика, двигай точки на чертеже или смотри, как изменяются дроби и проценты.'],
   ['Разбери трудный шаг', 'В «Решении по шагам» выбери класс и тему. Продвигайся по решению в своём темпе.'],
   ['Рассмотри детали', 'Разверни график или чертёж, чтобы лучше видеть подписи и ключевые точки.']
  ]],
  games: ['Игры', 'game', [
   ['Устный счёт в движении', 'В «Числовой змейке» веди змейку к ответу, а в «Числовых шариках» выбирай цель с нужным числом.'],
   ['Выбери сложность', 'Начни с привычных действий. В играх можно поставить раунд на паузу и вернуться к нему.'],
   ['Разомни логику', 'В «Территории мысли» есть головоломки с числами, переливаниями и маршрутами.']
  ]],
  progress: ['Мой прогресс', 'progress', [
   ['Проверь, что уже получается', 'Освоение навыков считается по проверяемым заданиям. Под полосой можно увидеть число тем в библиотеке и сколько правил ты отметил прочитанными.'],
   ['Реши, что повторить', '«Следующий шаг» показывает подходящее действие. На карте знаний видно, какие темы связаны между собой.']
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
   ['Задай вопрос', 'Напиши, какой шаг непонятен, или спроси про правило. Звёздочка ориентируется на текущую тему.'],
   ['Включи голос по желанию', 'Микрофон служит для вопроса, динамик — для озвучивания. Состояние Vosk и Aurora можно посмотреть в голосовых настройках.']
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
 function show(id, button) {
  if (currentDialog?.open || document.querySelector('dialog[open]')) return;
  const [name, symbol, slides] = stories[id];
  const dialog = document.createElement('dialog');
  dialog.className = 'section-story-dialog';
  dialog.setAttribute('aria-labelledby', 'sectionStoryTitle');
  dialog.innerHTML = `<div class="section-story-frame">
   <div class="section-story-segments" aria-hidden="true"></div>
   <div class="section-story-top"><span class="section-story-section"></span>
    <button class="section-story-close btn" type="button" aria-label="Закрыть историю">×</button></div>
   <div class="section-story-slide" aria-live="polite" aria-atomic="true">
    <span class="section-story-symbol">${icon(symbol)}</span>
    <p class="section-story-step"></p><h2 id="sectionStoryTitle" tabindex="-1"></h2><p class="section-story-copy"></p>
   </div>
   <div class="section-story-actions"><button class="btn" type="button" data-story-back>Назад</button>
    <button class="btn primary" type="button" data-story-next></button></div>
  </div>`;
  dialog.dataset.story = id;
  const find = selector => dialog.querySelector(selector);
  find('.section-story-section').textContent = name;
  let index = 0;
  let touch = null;
  let keepFocus = true;
  const back = find('[data-story-back]');
  const forward = find('[data-story-next]');
  function draw() {
   find('.section-story-segments').replaceChildren(...slides.map((_, slot) => {
    const line = document.createElement('span');
    line.dataset.state = slot === index ? 'current' : slot < index ? 'visited' : 'next';
    return line;
   }));
   find('.section-story-step').textContent = (index + 1) + ' из ' + slides.length;
   find('#sectionStoryTitle').textContent = slides[index][0];
   find('.section-story-copy').textContent = slides[index][1];
   back.disabled = index === 0;
   forward.textContent = index === slides.length - 1 ? 'Готово' : 'Дальше';
  }
  function next() {
   if (index < slides.length - 1) { index++; draw(); return; }
   seenHere.add(id);
   try { localStorage.setItem(keyFor(id), '1'); } catch {}
   dialog.close();
  }
  function previous() {
   if (index > 0) { index--; draw(); if (back.disabled && document.activeElement === back) forward.focus(); }
  }
  forward.addEventListener('click', next);
  back.addEventListener('click', previous);
  find('.section-story-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', event => {
   if (event.key === 'ArrowLeft') { event.preventDefault(); previous(); }
   if (event.key === 'ArrowRight' && index < slides.length - 1) { event.preventDefault(); next(); }
  });
  const sheet = find('.section-story-slide');
  sheet.addEventListener('pointerdown', event => {
   if (event.pointerType === 'touch') touch = {x:event.clientX, y:event.clientY};
  });
  sheet.addEventListener('pointercancel', () => { touch = null; });
  sheet.addEventListener('pointerup', event => {
   if (!touch) return;
   const dx = event.clientX - touch.x;
   const dy = event.clientY - touch.y;
   touch = null;
   if (Math.abs(dx) < 52 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
   if (dx > 0) previous();
   else if (index < slides.length - 1) next();
  });
  dialog.leaveSection = () => { keepFocus = false; dialog.close(); };
  dialog.addEventListener('close', () => {
   dialog.remove();
   if (currentDialog === dialog) currentDialog = null;
   const anchor = button.isConnected ? button : document.querySelector('[data-section-story="' + id + '"]');
   if (!keepFocus || !anchor) return;
   update(anchor, id);
   anchor.focus({preventScroll:true});
  });
  currentDialog = dialog;
  document.body.append(dialog);
  draw();
  dialog.showModal();
  find('#sectionStoryTitle').focus({preventScroll:true});
 }
 function mount(main, page) {
  if (currentDialog?.open && currentDialog.dataset.story !== page) currentDialog.leaveSection();
  if (!Object.hasOwn(stories, page)) return;
  const heading = page === 'home' ? main.querySelector('.grade-hero h1')
   : page === 'settings' ? main.querySelector('.clean-settings > h1')
   : page === 'guide' ? main.querySelector('.chat-heading h2')
   : main.querySelector(':scope > .page-title') || main.querySelector(':scope > .pane-title, h1');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'section-story';
  button.dataset.sectionStory = page;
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
