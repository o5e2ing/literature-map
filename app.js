// [학생 수정 영역] 수업용 가상 자료 6건입니다. 실제 장소·작가·작품이 아닙니다.
// checkedAt: 실제 정보를 직접 확인한 날짜. 확인하지 않았으므로 모두 빈 문자열입니다.
const initialPlaces=[
  {"id":"hall-01","name":"가상 향토문학관","lat":35.102,"lng":129.001,"type":"hall","author":"가상 소설가 한바다","work":"『모래섬 일기』(가상 작품)","desc":"지역 작가의 원고와 초판본을 소개한다는 설정의 가상 문학관","source":"수업용 가상 자료","checkedAt":""},
  {"id":"hall-02","name":"가상 바다시인문학관","lat":35.098,"lng":129.004,"type":"hall","author":"가상 시인 윤솔","work":"「파도의 문법」(가상 시)","desc":"시 낭독 체험실이 있다는 설정의 가상 문학관","source":"수업용 가상 자료","checkedAt":""},
  {"id":"stone-01","name":"가상 바닷가 시비","lat":35.099,"lng":129.003,"type":"stone","author":"가상 시인 윤솔","work":"「파도의 문법」(가상 시)","desc":"해안 산책로에 시구를 새긴 가상 시비","source":"수업용 가상 자료","checkedAt":""},
  {"id":"stone-02","name":"가상 산복도로 한시비","lat":35.1,"lng":128.997,"type":"stone","author":"가상 문인 김마루","work":"「登山腹路」(가상 한시)","desc":"1주차 고전문학 주제와 이어지는 가상 한시비","source":"수업용 가상 자료","checkedAt":""},
  {"id":"mon-01","name":"가상 골목 문학비","lat":35.103,"lng":128.998,"type":"mon","author":"가상 소설가 이도담","work":"『골목의 계절』(가상 소설)","desc":"소설의 배경 골목에 세웠다는 설정의 가상 문학비","source":"수업용 가상 자료","checkedAt":""},
  {"id":"mon-02","name":"가상 향가 문학비","lat":35.097,"lng":129.001,"type":"mon","author":"작자 미상(가상)","work":"「바다노래」(가상 향가)","desc":"고전 시가 풀이를 함께 새겼다는 설정의 가상 문학비","source":"수업용 가상 자료","checkedAt":""}
];

// 저장 버튼을 눌러야 브라우저에 남습니다. 저장 자료가 있으면 시작할 때 검사 후 불러옵니다.
let places = structuredClone(initialPlaces);
const types = new Map([['hall','문학관'],['stone','시비'],['mon','문학비']]);
const $ = id => document.getElementById(id);
const home = {lat:35.100,lng:129.000,zoom:16};
let selectedId = null, filterType = 'all', query = '', sequence = 0;
let markerElements = new Map();
const textOr = (value,fallback) => typeof value === 'string' && value.trim() ? value.trim() : fallback;
// 검색 정리: 유니코드 정규화(NFC) · 앞뒤 공백 제거 · 연속 공백 하나로 · 영문 소문자
const normalize = value => String(value ?? '').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
const typeName = p => types.get(p.type) || '기타';
const markClass = p => p.type === 'hall' ? 'hall' : p.type === 'mon' ? 'mon' : 'stone';
const numberMark = (p,i) => `<span class="num ${markClass(p)}">${i+1}</span>`;
function validPlace(p) {
  return p && typeof p.id === 'string' && p.id.trim() && typeof p.name === 'string' && p.name.trim()
    && Number.isFinite(p.lat) && Number.isFinite(p.lng) && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180;
}
// 검색(이름·작가·작품·설명 부분 일치) AND 분류
function visiblePlaces() {
  return places.filter(p => {
    if (!validPlace(p)) return false;
    const typeMatch = filterType === 'all' || p.type === filterType;
    const textMatch = normalize([p.name,p.author,p.work,p.desc].join(' ')).includes(normalize(query));
    return typeMatch && textMatch;
  });
}

// 장소 선택 → 작가·작품·출처 + 정보 확인일 (2주차 핵심 동작 유지)
function selectPlace(id, shown) {
  const list = shown || visiblePlaces();
  const place = list.find(p => p.id === id);           // 지금 결과에 없으면 선택 해제
  selectedId = place ? id : null;
  const detail = $('detailBody');
  detail.replaceChildren();
  if (place) {
    const h = document.createElement('h3'); h.textContent = place.name;
    const dl = document.createElement('dl');
    [['분류',typeName(place)],['관련 작가',textOr(place.author,'정보 없음')],['대표 작품',textOr(place.work,'정보 없음')],
     ['설명',textOr(place.desc,'설명 없음')],['출처',textOr(place.source,'출처 확인 필요')]].forEach(([k,v]) => {
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      dl.append(dt,dd);
    });
    detail.append(h,dl);
  } else {
    detail.textContent = '장소를 골라 주세요.';
  }
  const checked = place ? textOr(place.checkedAt,'') : '';
  $('checkedAt').textContent = '정보 확인일: ' + (place ? (checked || '확인 필요') : '장소를 골라 주세요.');
  $('checkedAt').classList.toggle('need', !!place && !checked);
  document.querySelectorAll('#list button').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.id === selectedId)));
  for (const [id,el] of markerElements) el.setAttribute('aria-pressed',String(id === selectedId));
}

function renderList(shown) {
  $('list').replaceChildren();
  shown.forEach((place,i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.id = place.id;
    button.innerHTML = numberMark(place,i);            // 번호 표시(고정 형식)만 HTML, 자료 값은 textContent
    const text = document.createElement('span');
    text.textContent = place.name;
    const tag = document.createElement('span'); tag.className = 'tag';
    tag.textContent = `${typeName(place)} · ${textOr(place.author,'작가 정보 없음')}`;
    text.append(tag); button.append(text);
    button.addEventListener('click',() => selectPlace(place.id));
    const li = document.createElement('li'); li.append(button); $('list').append(li);
  });
  $('empty').hidden = shown.length > 0;
}
function setStatus(shown) {
  const bad = places.filter(p => !validPlace(p)).length;
  $('status').textContent = `전체 ${places.length}건 · 결과 ${shown.length}건` + (bad ? ` · 자료 오류로 제외 ${bad}건` : '');
  $('conditions').textContent = `적용한 검색어: ${query.trim() ? query.trim() : '(없음)'} / 분류: ${types.get(filterType) || '전체'}`;
  document.querySelectorAll('.chips button').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.cat === filterType)));
}
function say(text) { $('message').textContent = text; }
function notice(html) { $('noticeText').innerHTML = html; }
function clearConditions() { query = ''; filterType = 'all'; $('q').value = ''; renderPlaces(); }

// ── [3주차 직접 수정한 동작] 장소 입력 검증
// ① 빈칸·공백을 먼저 확인 → ② 십진수 형식 → ③ 유한값 → ④ 범위 → ⑤ 전체 자료 기준 중복
function validation(raw) {
  const errors = {};
  const name = raw.name.trim(), author = raw.author.trim(), work = raw.work.trim(), desc = raw.desc.trim();
  if (!name || name.length > 40) errors.name = '이름을 1~40자로 입력하세요. 공백만 입력할 수 없습니다.';
  if (!types.has(raw.type)) errors.type = '문학관·시비·문학비 중 하나를 선택하세요.';
  for (const [key,limit,label] of [['lat',90,'위도'],['lng',180,'경도']]) {
    const s = raw[key].trim();
    if (!s) { errors[key] = `${label}를 입력하세요. 빈칸은 0으로 바꾸지 않습니다.`; continue; }
    if (!/^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(s) || !Number.isFinite(Number(s)) || Math.abs(Number(s)) > limit)
      errors[key] = `${label}를 -${limit}~${limit} 범위의 십진수로 입력하세요.`;
  }
  if (author.length > 40) errors.author = '관련 작가는 40자 이내로 입력하세요.';
  if (work.length > 60) errors.work = '대표 작품은 60자 이내로 입력하세요.';
  if (desc.length > 120) errors.desc = '설명은 120자 이내로 입력하세요.';
  // 화면에 보이는 결과가 아니라 전체 places와 비교합니다(분류로 숨은 장소도 중복으로 거절).
  if (!Object.keys(errors).length && places.some(p => normalize(p.name) === normalize(name) && p.lat === Number(raw.lat) && p.lng === Number(raw.lng)))
    errors.name = '같은 이름과 좌표의 장소가 이미 있습니다. 분류 때문에 안 보이는 장소도 확인했습니다.';
  return {errors,name,author,work,desc,type:raw.type,lat:Number(raw.lat),lng:Number(raw.lng)};
}
const FIELDS = ['name','type','lat','lng','author','work','desc'];
function clearErrors() {
  for (const id of FIELDS) { $(id).removeAttribute('aria-invalid'); $(id+'Error').textContent = ''; }
  $('formErrors').textContent = '';
}
function draftCoordinates(lat,lng) {
  $('lat').value = lat.toFixed(6); $('lng').value = lng.toFixed(6);
  say('좌표를 입력 초안에 채웠습니다. 아직 장소를 추가하지 않았습니다. 이름·분류를 넣고 [장소 추가]를 누르세요.');
}

function bindCommon() {
  document.querySelectorAll('.chips button').forEach(b => b.addEventListener('click',() => {
    filterType = b.dataset.cat; renderPlaces();
    say('분류를 바꾸었습니다. 적용한 검색어는 그대로 유지됩니다.');
  }));
  $('search').addEventListener('submit',e => {
    e.preventDefault(); query = $('q').value; renderPlaces();
    say(normalize(query) ? '입력한 검색어를 적용했습니다.' : '검색어가 비어 있어 검색 조건을 풀었습니다. 분류는 유지됩니다.');
  });
  $('clear').onclick = () => { clearConditions(); say('검색어와 분류만 초기화했습니다. 장소 자료는 그대로입니다.'); };
  $('close').onclick = () => {
    const id = selectedId; selectPlace(null);
    const button = [...document.querySelectorAll('#list button')].find(b => b.dataset.id === id);
    if (button) button.focus();
  };
  $('sample').onclick = () => draftCoordinates(35.1015,129.0025);
  $('cancel').onclick = () => { $('addForm').reset(); clearErrors(); say('입력 초안을 지웠습니다. 전체 장소 수는 그대로입니다.'); $('name').focus(); };
  $('addForm').addEventListener('submit',e => {
    e.preventDefault(); clearErrors();
    const raw = Object.fromEntries(FIELDS.map(id => [id,$(id).value]));
    const result = validation(raw);
    const keys = Object.keys(result.errors);
    if (keys.length) {
      for (const key of keys) { $(key).setAttribute('aria-invalid','true'); $(key+'Error').textContent = result.errors[key]; }
      $('formErrors').textContent = `입력 오류 ${keys.length}개를 수정해 주세요. 장소는 추가되지 않았습니다.`;
      $(keys[0]).focus(); return;
    }
    if (places.length >= 200) { $('formErrors').textContent = '최대 200곳까지 추가할 수 있습니다.'; return; }
    const p = {id:makeId(),name:result.name,type:result.type,lat:result.lat,lng:result.lng,
      author:result.author,work:result.work,desc:result.desc,source:'수업 중 입력한 가상 자료',checkedAt:''};
    places = [...places,p];
    query = ''; filterType = 'all'; $('q').value = ''; selectedId = p.id;
    renderPlaces(); afterAdd(p);
    $('addForm').reset();
    say(`${p.name}을(를) 추가했습니다. 조건을 초기화해 전체 ${places.length}건을 보여 줍니다. 남기려면 [브라우저 저장] 또는 [JSON 백업 내려받기]를 누르세요.`);
    $('name').focus();
  });
}

let map, layer;
function renderPlaces() {
  const shown = visiblePlaces();
  markerElements = new Map();
  if (layer) {
    layer.clearLayers();
    shown.forEach((place,i) => {
      const marker = L.marker([place.lat,place.lng],{
        icon:L.divIcon({className:'pin',html:numberMark(place,i),iconSize:[30,30],iconAnchor:[15,15]}),
        title:place.name,alt:place.name,keyboard:true,bubblingMouseEvents:false
      }).addTo(layer);
      marker.on('click',() => selectPlace(place.id));
      const el = marker.getElement();
      if (el) { el.setAttribute('aria-label',`${i+1}. ${typeName(place)} ${place.name}`); markerElements.set(place.id,el); }
    });
  }
  renderList(shown);
  selectPlace(selectedId, shown);
  setStatus(shown);
}
function afterAdd(p) { if (map) map.panTo([p.lat,p.lng]); }
function updateView() {
  if (!map) { $('view').textContent = '지도 없이 목록·검색·분류·입력만 사용 중입니다.'; return; }
  const c = map.getCenter();
  $('view').textContent = `중심: ${c.lat.toFixed(3)}, ${c.lng.toFixed(3)} · 확대 수준: ${map.getZoom()}`;
}
bindCommon();
if (location.protocol === 'file:') {
  notice('파일을 직접 열었습니다. 바탕 지도와 브라우저 저장은 웹 주소로 열 때만 됩니다(공개 주소, 또는 실행 ZIP의 <b>node server.mjs</b> 후 <b>http://127.0.0.1:8080/literature-map/</b>). 지금은 목록·검색·분류·입력과 JSON 백업·복구만 쓸 수 있습니다.');
  document.querySelectorAll('#mapbar button').forEach(b => b.disabled = true);
  $('map').innerHTML = '<p style="padding:20px">바탕 지도는 웹 주소로 열었을 때 표시됩니다.</p>';
} else if (!window.L) {
  notice('지도 도구를 읽지 못했습니다. vendor 폴더가 같은 위치에 있는지 확인하세요. 목록·검색·분류·입력은 그대로 쓸 수 있습니다.');
  document.querySelectorAll('#mapbar button').forEach(b => b.disabled = true);
} else {
  map = L.map('map').setView([home.lat,home.lng],home.zoom);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
    maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).on('tileerror',() => notice('바탕 지도 연결에 실패했습니다. 인터넷 연결을 확인하세요. 목록·검색·분류·입력은 그대로 쓸 수 있습니다.')).addTo(map);
  layer = L.layerGroup().addTo(map);
  map.on('moveend zoomend',updateView);
  map.on('click',e => draftCoordinates(e.latlng.lat,e.latlng.lng));   // 좌표 초안만 채움(바로 추가하지 않음)
  $('west').onclick = () => { const c=map.getCenter(); map.panTo([c.lat,c.lng-0.003]); };
  $('east').onclick = () => { const c=map.getCenter(); map.panTo([c.lat,c.lng+0.003]); };
  $('plus').onclick = () => map.zoomIn();
  $('minus').onclick = () => map.zoomOut();
  $('reset').onclick = () => { map.setView([home.lat,home.lng],home.zoom); say('처음 보는 위치로 돌아갑니다. 검색·분류 조건은 유지됩니다.'); };
}
renderPlaces();
updateView();
// ── [4주차 직접 수정한 동작] 브라우저 저장·JSON 백업·검사·미리보기·복구
const KEY = 'literature-field-map:places:v1', APP = 'literature-field-map', VERSION = 1, MAX_BYTES = 102400, MAX_PLACES = 200;
const fileMode = location.protocol === 'file:';
let baselineRaw = null, persistedSnapshot = null, hasSaved = false, blocked = false;
let importCandidate = null, importGeneration = 0, undoPlaces = null, lastAppliedSnapshot = null, previewBase = null;
const clone = x => structuredClone(x), snapshot = x => JSON.stringify(x);
function makeId() { let id; do { id = 'added-' + (++sequence); } while (places.some(p => p.id === id)); return id; }
function envelope() { return {app:APP, schemaVersion:VERSION, savedAt:new Date().toISOString(), places:clone(places)}; }
function cleanEnvelope(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.app !== APP) throw Error('문학 답사 지도의 백업 형식이 아닙니다.');
  if (value.schemaVersion !== VERSION) throw Error('지원하지 않는 형식 버전입니다. 버전 1 파일을 사용하세요.');
  if (typeof value.savedAt !== 'string' || !Number.isFinite(Date.parse(value.savedAt))) throw Error('백업 시각 형식을 확인하세요.');
  if (!Array.isArray(value.places) || value.places.length > MAX_PLACES) throw Error('장소 배열이 필요하며 최대 200곳까지 허용합니다.');
  const ids = new Set(), dupes = new Set();
  const rows = value.places.map((p,i) => {
    const fail = m => { throw Error((i+1) + '행: ' + m); };
    const text = (v,max) => typeof v === 'string' && v.length <= max;
    if (!p || typeof p !== 'object' || Array.isArray(p)) fail('장소 객체가 아닙니다.');
    if (typeof p.id !== 'string' || !/^[-a-zA-Z0-9_]{1,80}$/.test(p.id) || ids.has(p.id)) fail('ID 형식 또는 중복 ID를 확인하세요.'); ids.add(p.id);
    if (typeof p.name !== 'string' || !p.name.trim() || p.name.trim().length > 40) fail('이름은 1~40자입니다.');
    if (!types.has(p.type)) fail('분류는 hall/stone/mon(문학관·시비·문학비) 중 하나여야 합니다.');
    if (typeof p.lat !== 'number' || !Number.isFinite(p.lat) || Math.abs(p.lat) > 90 || typeof p.lng !== 'number' || !Number.isFinite(p.lng) || Math.abs(p.lng) > 180) fail('위도·경도는 범위 안의 숫자여야 합니다.');
    if (!text(p.author,40)) fail('관련 작가는 40자 이내 문자열이어야 합니다.');
    if (!text(p.work,60)) fail('대표 작품은 60자 이내 문자열이어야 합니다.');
    if (!text(p.desc,120) || !text(p.source,120)) fail('설명·출처는 120자 이내 문자열이어야 합니다.');
    if (typeof p.checkedAt !== 'string' || (p.checkedAt && !/^\\d{4}-\\d{2}-\\d{2}$/.test(p.checkedAt))) fail('확인일은 빈 값 또는 YYYY-MM-DD 형식이어야 합니다.');
    const name = p.name.trim(), dup = JSON.stringify([normalize(name),p.lat,p.lng]);
    if (dupes.has(dup)) fail('같은 이름과 좌표의 장소가 중복됩니다.'); dupes.add(dup);
    return {id:p.id,name,type:p.type,lat:p.lat,lng:p.lng,author:p.author,work:p.work,desc:p.desc,source:p.source,checkedAt:p.checkedAt};
  });
  return {app:APP,schemaVersion:VERSION,savedAt:value.savedAt,places:rows};
}
function parseRaw(raw) { if (new Blob([raw]).size > MAX_BYTES) throw Error('파일 크기는 100 KiB 이하여야 합니다.'); return cleanEnvelope(JSON.parse(raw)); }
function statusText() {
  if (fileMode) return '파일 백업 방식: 직접 연 파일이라 브라우저 저장을 쓰지 않습니다. [JSON 백업 내려받기]로 보관하세요. (현재 목록 ' + places.length + '곳)';
  if (blocked) return '저장 자료 확인 필요: 읽지 못한 저장 자료를 덮어쓰지 않도록 저장을 멈췄습니다.';
  if (hasSaved && snapshot(places) === persistedSnapshot) return '브라우저 저장 완료: 현재 목록 ' + places.length + '곳이 마지막 저장과 같습니다.';
  return hasSaved ? '저장하지 않은 변경이 있습니다. (현재 목록 ' + places.length + '곳)' : '아직 브라우저에 저장하지 않았습니다. (현재 목록 ' + places.length + '곳)';
}
function syncStorageStatus() { $('storageStatus').textContent = statusText(); $('save').disabled = fileMode || blocked; $('erase').disabled = fileMode; }
const renderBase = renderPlaces;
renderPlaces = function () { if (undoPlaces && snapshot(places) !== lastAppliedSnapshot) { undoPlaces = null; $('undo').disabled = true; } renderBase(); syncStorageStatus(); };
function loadBrowser() {
  if (fileMode) { syncStorageStatus(); return; }
  try {
    const raw = localStorage.getItem(KEY); baselineRaw = raw;
    if (raw === null) { hasSaved = false; syncStorageStatus(); return; }
    const data = parseRaw(raw); places = data.places; persistedSnapshot = snapshot(places); hasSaved = true; renderPlaces();
    say('검사를 통과한 브라우저 저장 자료 ' + places.length + '곳을 불러왔습니다.');
  } catch (e) { blocked = true; $('storageError').textContent = '불러오기 실패: ' + e.message + ' 기본 6곳을 임시로 보여 줍니다. 저장 자료 삭제 후 JSON 백업으로 복구할 수 있습니다.'; syncStorageStatus(); }
}
function saveBrowser() {
  $('storageError').textContent = ''; if (fileMode || blocked) return;
  try {
    if (localStorage.getItem(KEY) !== baselineRaw) throw Error('다른 탭에서 저장 자료가 바뀌었습니다. 현재 목록을 JSON으로 백업한 뒤 새로고침해 비교하세요.');
    const raw = JSON.stringify(cleanEnvelope(envelope()));
    if (new Blob([raw]).size > MAX_BYTES) throw Error('100 KiB 한도를 넘었습니다.');
    if (new URLSearchParams(location.search).has('failsave')) throw new DOMException('시험용으로 일부러 만든 저장 용량 오류입니다.','QuotaExceededError');
    localStorage.setItem(KEY, raw); baselineRaw = raw; persistedSnapshot = snapshot(places); hasSaved = true;
    say('브라우저 저장에 성공했습니다(' + places.length + '곳). 새로고침해서 다시 확인해 보세요.'); syncStorageStatus();
  } catch (e) { $('storageError').textContent = '저장 실패: ' + e.name + ' · ' + e.message + ' 현재 목록 ' + places.length + '곳은 그대로입니다. [JSON 백업 내려받기]로 보관할 수 있습니다.'; syncStorageStatus(); }
}
function downloadText(text, name) { const url = URL.createObjectURL(new Blob([text],{type:'application/json'})); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000); }
$('save').onclick = saveBrowser;
$('export').onclick = () => {
  try { const raw = JSON.stringify(cleanEnvelope(envelope()), null, 2); if (new Blob([raw]).size > MAX_BYTES) throw Error('100 KiB 한도를 넘었습니다.');
    downloadText(raw, '문학답사지도_백업.json'); say('현재 목록 ' + places.length + '곳(검색 결과가 아닌 전체)의 JSON 내려받기를 요청했습니다. 다운로드 폴더를 확인하세요. 브라우저 저장 상태는 바뀌지 않았습니다.');
  } catch (e) { $('storageError').textContent = '백업 생성 실패: ' + e.message; }
};
function clearPreview() { importCandidate = null; $('preview').hidden = true; $('replaceAgree').checked = false; $('apply').disabled = true; }
$('backupFile').onchange = async () => {
  const generation = ++importGeneration; clearPreview(); $('importError').textContent = ''; $('importStatus').textContent = '';
  const f = $('backupFile').files[0]; if (!f) return;
  try {
    if (f.size > MAX_BYTES) throw Error('파일 크기는 100 KiB 이하여야 합니다.');
    const raw = await f.text(); if (generation !== importGeneration) return;
    const data = parseRaw(raw); importCandidate = data; previewBase = snapshot(places);
    $('previewSummary').textContent = '현재 ' + places.length + '곳 → 파일 ' + data.places.length + '곳으로 전체 교체합니다. 백업 시각: ' + data.savedAt;
    $('previewList').replaceChildren();
    for (const p of data.places.slice(0,8)) { const li = document.createElement('li'); li.textContent = p.name + ' · ' + types.get(p.type) + ' · ' + textOr(p.author,'작가 정보 없음'); $('previewList').append(li); }
    $('preview').hidden = false; $('importStatus').textContent = '검사 통과: 아직 적용하지 않았습니다. 파일은 합치지 않고 전체 교체합니다.';
  } catch (e) { if (generation !== importGeneration) return; clearPreview(); $('importError').textContent = '복구 거절: ' + e.message + ' 현재 목록과 브라우저 저장 자료는 바꾸지 않았습니다.'; }
};
$('replaceAgree').onchange = () => { $('apply').disabled = !$('replaceAgree').checked || !importCandidate; };
$('apply').onclick = () => {
  if (!importCandidate || !$('replaceAgree').checked) return;
  if (snapshot(places) !== previewBase) { clearPreview(); $('importError').textContent = '미리보기 이후 현재 목록이 바뀌었습니다. 파일을 다시 선택해 비교하세요.'; return; }
  undoPlaces = clone(places); places = clone(importCandidate.places); lastAppliedSnapshot = snapshot(places);
  selectedId = null; query = ''; filterType = 'all'; $('q').value = ''; clearPreview(); $('undo').disabled = false; renderPlaces();
  $('importStatus').textContent = '미리보기를 현재 목록에 적용했습니다(' + places.length + '곳). 브라우저 저장은 따로 누르세요. 다른 변경을 하면 되돌리기는 해제됩니다.';
  $('backupFile').value = ''; $('undo').focus();
};
$('cancelImport').onclick = () => { ++importGeneration; clearPreview(); $('backupFile').value = ''; $('importStatus').textContent = '미리보기를 취소했습니다. 현재 목록 ' + places.length + '곳은 그대로입니다.'; $('backupFile').focus(); };
$('undo').onclick = () => { if (!undoPlaces) return; places = undoPlaces; undoPlaces = null; selectedId = null; clearConditions(); $('undo').disabled = true; $('importStatus').textContent = '직전 복원 전의 목록으로 돌아왔습니다. 저장 여부를 다시 확인하세요.'; $('backupFile').focus(); };
$('erase').onclick = () => $('eraseDialog').showModal();
$('cancelErase').onclick = () => $('eraseDialog').close();
$('eraseDialog').addEventListener('close', () => $('erase').focus());
$('confirmErase').onclick = () => {
  try { localStorage.removeItem(KEY); baselineRaw = null; hasSaved = false; persistedSnapshot = null; blocked = false; $('storageError').textContent = '';
    say('이 홈페이지의 저장 자료만 삭제했습니다. 현재 목록과 내려받은 파일은 그대로입니다.'); syncStorageStatus(); }
  catch (e) { $('storageError').textContent = '삭제 실패: ' + e.message; }
  $('eraseDialog').close();
};
window.addEventListener('storage', e => { if (e.storageArea === localStorage && (e.key === KEY || e.key === null)) $('storageError').textContent = '다른 탭에서 저장 자료가 바뀌었습니다. 현재 목록은 유지합니다. 백업 후 새로고침해 비교하세요.'; });
$('modeNotice').textContent = fileMode ? '직접 연 파일에서는 브라우저 저장을 보장할 수 없어 JSON 백업·복구 방식을 씁니다.' : '저장 버튼을 누를 때만 이 브라우저에 저장합니다(자동 저장 아님).';
$('keyText').textContent = '주소: ' + (fileMode ? '직접 연 파일(브라우저 저장 사용 안 함)' : location.origin) + ' / 저장 키: ' + KEY;
loadBrowser(); syncStorageStatus();
