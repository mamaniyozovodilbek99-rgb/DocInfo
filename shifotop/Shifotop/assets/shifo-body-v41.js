/* ShifoBody v46 anatomical-muscle skin — original procedural model using local Three.js.
 * Three.js 0.170.0 is loaded only on open. No scan, diagnosis, or body data upload.
 * Host integration: window.ShifoBody.open({onClose}); close(reason).
 * Cancel shifo-body:navigate to handle its {region, specialty, query, href} locally.
 */
(function () {
  'use strict';
  if (window.ShifoBody && window.ShifoBody.version === 41) return;
  const scriptURL = document.currentScript && document.currentScript.src || new URL('assets/shifo-body-v41.js', document.baseURI).href;
  const vendorURL = new URL('./vendor/three-0.170.0.module.min.mjs', scriptURL).href;
  const labels = {
    title: ['3D mushaklar anatomiyasi', 'Анатомия мышц 3D', '3D muscle anatomy'],
    subtitle: ['ShifoBody · mushak va paylar modeli', 'ShifoBody · модель мышц и сухожилий', 'ShifoBody · muscles and tendons'],
    close: ['Yopish', 'Закрыть', 'Close'], back: ['Orqaga', 'Назад', 'Back'],
    loading: ['3D model tayyorlanmoqda…', 'Подготовка 3D-модели…', 'Preparing the 3D model…'],
    fallback: ['3D model bu qurilmada ochilmadi. Quyidagi ro‘yxatdan tana qismini tanlang.', '3D-модель недоступна на этом устройстве. Выберите область в списке ниже.', 'The 3D model could not open on this device. Choose an area from the list below.'],
    gesture: ['3D mushaklarni aylantirish uchun suring · kattalashtirish uchun ikki barmoq', 'Проведите для поворота мышц · разведите пальцы для увеличения', 'Drag to rotate muscles · pinch to zoom'],
    canvas: ['Aylantiriladigan 3D tana modeli. Strelkalar bilan aylantiring, + yoki − bilan o‘lchamni o‘zgartiring. Tana qismlari quyida ham berilgan.', 'Вращаемая 3D-модель тела. Стрелки поворачивают, + и − меняют масштаб. Области также доступны в списке ниже.', 'Rotatable 3D body model. Arrow keys rotate; + and − zoom. Body areas are also available in the list below.'],
    left: ['Chapga aylantirish', 'Повернуть влево', 'Rotate left'], right: ['O‘ngga aylantirish', 'Повернуть вправо', 'Rotate right'],
    zoomIn: ['Kattalashtirish', 'Увеличить', 'Zoom in'], zoomOut: ['Kichraytirish', 'Уменьшить', 'Zoom out'],
    reset: ['Ko‘rinishni tiklash', 'Сбросить вид', 'Reset view'],
    choose: ['Tana qismini tanlang', 'Выберите область тела', 'Choose a body area'],
    intro: ['Modelga yoki quyidagi nomlardan biriga bosing.', 'Нажмите на модель или название области ниже.', 'Tap the model or choose an area below.'],
    selected: ['Tanlangan soha', 'Выбранная область', 'Selected area'],
    specialists: ['Mutaxassislar katalogi', 'Каталог специалистов', 'Specialist directory'],
    scope: ['Mushak va paylarning soddalashtirilgan 3D tasviri. Bu klinik anatomik atlas yoki tashxis emas; soha tanlovi mutaxassisni aniq belgilamaydi.', 'Упрощённая 3D-визуализация мышц и сухожилий. Это не клинический атлас и не диагноз.', 'Simplified 3D muscles and tendons. Not a clinical anatomy atlas or diagnosis; selecting an area does not establish the right specialist.'],
    front: ['Old tomoni', 'Спереди', 'Front view'],
    rear: ['Orqa tomoni', 'Сзади', 'Back view'],
    muscleLegend: ['Mushaklar', 'Мышцы', 'Muscles'],
    tendonLegend: ['Paylar', 'Сухожилия', 'Tendons'],
    general: ['Terapevt', 'Терапевт', 'General practitioner'],
    neurology: ['Nevrolog', 'Невролог', 'Neurologist'],
    cardiology: ['Kardiolog', 'Кардиолог', 'Cardiologist'],
    gastroenterology: ['Gastroenterolog', 'Гастроэнтеролог', 'Gastroenterologist'],
    orthopedics: ['Ortoped', 'Ортопед', 'Orthopedist']
  };
  const regions = [
    { id: 'head', name: ['Bosh', 'Голова', 'Head'], text: ['Bosh va yuz sohasi.', 'Область головы и лица.', 'The head and face area.'], specialties: ['general', 'neurology'] },
    { id: 'neck', name: ['Bo‘yin', 'Шея', 'Neck'], text: ['Bosh bilan gavda orasidagi soha.', 'Область между головой и туловищем.', 'The area between the head and torso.'], specialties: ['general', 'orthopedics'] },
    { id: 'chest', name: ['Ko‘krak', 'Грудь', 'Chest'], text: ['Gavdaning oldingi yuqori qismi.', 'Передняя верхняя часть туловища.', 'The upper front of the torso.'], specialties: ['general', 'cardiology'] },
    { id: 'abdomen', name: ['Qorin', 'Живот', 'Abdomen'], text: ['Ko‘krak bilan tos orasidagi oldingi soha.', 'Передняя область между грудью и тазом.', 'The front area between the chest and pelvis.'], specialties: ['general', 'gastroenterology'] },
    { id: 'back', name: ['Orqa', 'Спина', 'Back'], text: ['Gavdaning orqa tomoni va bel sohasi.', 'Задняя часть туловища и поясница.', 'The rear of the torso and lower back.'], specialties: ['orthopedics', 'neurology'] },
    { id: 'pelvis', name: ['Tos', 'Таз', 'Pelvis'], text: ['Gavdaning oyoqlar bilan tutashadigan pastki qismi.', 'Нижняя часть туловища, соединяющаяся с ногами.', 'The lower torso where it meets the legs.'], specialties: ['general'] },
    { id: 'arms', name: ['Qo‘llar', 'Руки', 'Arms'], text: ['Yelka, tirsak va bilak sohalari.', 'Области плеч, локтей и предплечий.', 'The shoulders, elbows and forearms.'], specialties: ['orthopedics', 'general'] },
    { id: 'hands', name: ['Kaft va barmoqlar', 'Кисти и пальцы', 'Hands and fingers'], text: ['Qo‘l panjasi, kaft va barmoqlar.', 'Кисти, ладони и пальцы рук.', 'The hands, palms and fingers.'], specialties: ['orthopedics', 'general'] },
    { id: 'legs', name: ['Oyoqlar', 'Ноги', 'Legs'], text: ['Son, tizza va boldir sohalari.', 'Области бёдер, коленей и голеней.', 'The thighs, knees and lower legs.'], specialties: ['orthopedics', 'general'] },
    { id: 'feet', name: ['Oyoq panjalari', 'Стопы', 'Feet'], text: ['To‘piq, tovon va oyoq barmoqlari sohasi.', 'Область лодыжек, пяток и пальцев ног.', 'The ankles, heels and toes.'], specialties: ['orthopedics', 'general'] }
  ];
  // Search aliases match the catalog's specialty vocabulary; UI labels stay short.
  const searchAliases = {
    neurology: ['Nevropatolog', 'Невропатолог', 'Neurologist'],
    orthopedics: ['Ortoped', 'Ортопед', 'Orthopedic']
  };

  let dialog, stage, viewport, stageStatus, gesture, partList, info, title, controls, perspectiveButtons = [];
  let threePromise, graphics = null, frame = 0, sequence = 0, resizeObserver = null;
  let selected = '', yaw = -0.14, pitch = 0, distance = 5.7;
  let opener = null, previousOverflow = '', onClose = null, closing = false;
  const pointers = new Map();
  let pinchStart = 0, pinchDistance = 0, pinchUsed = false;

  function language() { const code = (document.documentElement.lang || 'uz').slice(0, 2); return code === 'ru' || code === 'en' ? code : 'uz'; }
  function translated(value) { return value[language() === 'ru' ? 1 : language() === 'en' ? 2 : 0]; }
  function tr(key) { return translated(labels[key]); }
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function element(tag, className, text) { const item = document.createElement(tag); if (className) item.className = className; if (text !== undefined) item.textContent = text; return item; }
  function symbol(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
    const values = { back: 'M15 18l-6-6 6-6', close: 'M6 6l12 12M18 6 6 18', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', reset: 'M3 10a9 9 0 1 1 2 8M3 4v6h6', left: 'M9 7 4 12l5 5M4 12h16', right: 'm15 7 5 5-5 5M4 12h16', arrow: 'M5 12h14m-5-5 5 5-5 5' };
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', values[name] || values.arrow); svg.append(path); return svg;
  }
  function control(label, icon, action) { const item = element('button', 'sf-body-control'); item.type = 'button'; item.setAttribute('aria-label', tr(label)); item.title = tr(label); item.append(symbol(icon)); item.addEventListener('click', action); return item; }

  /* The mannequin is built from original elliptical lofts and rounded limbs.
   * Each visible triangle belongs to a named pick region. No image planes or
   * downloaded human model are used. Regions share edges for a smooth surface. */
  function buildMannequin(T) {
    const group = new T.Group(), pickMeshes = [], geometries = new Set(), materials = new Set(), regionMaterials = {};
    const sphere = new T.SphereGeometry(1, 24, 16); geometries.add(sphere);
    regions.forEach(function (part) { const material = new T.MeshStandardMaterial({ color: 0x9b2833, roughness: 0.72, metalness: 0.02 }); materials.add(material); regionMaterials[part.id] = material; });
    const faceMaterial = new T.MeshStandardMaterial({ color: 0x4a2025, roughness: 0.82 }); materials.add(faceMaterial);
    function mesh(geometry, region, material) {
      geometries.add(geometry);
      const result = new T.Mesh(geometry, material || regionMaterials[region]);
      result.userData.region = region;
      result.name = 'body-' + region;
      group.add(result); pickMeshes.push(result); return result;
    }
    function oval(region, position, scale, material) { const item = mesh(sphere, region, material); item.position.set(...position); item.scale.set(...scale); return item; }
    function loft(rings, start, end, segments) {
      const positions = [], indices = [];
      for (let r = 0; r < rings.length; r++) {
        const ring = rings[r];
        for (let j = 0; j <= segments; j++) { const angle = start + (end - start) * j / segments; positions.push(Math.cos(angle) * ring[1], ring[0], Math.sin(angle) * ring[2] + (ring[3] || 0)); }
      }
      const stride = segments + 1;
      for (let r = 0; r < rings.length - 1; r++) for (let j = 0; j < segments; j++) { const a = r * stride + j, b = a + stride; indices.push(a, b, a + 1, b, b + 1, a + 1); }
      // Close the ends with independent vertices so cap normals remain flat.
      [0, rings.length - 1].forEach(function (r) {
        const ring = rings[r], center = positions.length / 3;
        positions.push(0, ring[0], ring[3] || 0);
        for (let j = 0; j <= segments; j++) { const angle = start + (end - start) * j / segments; positions.push(Math.cos(angle) * ring[1], ring[0], Math.sin(angle) * ring[2] + (ring[3] || 0)); }
        for (let j = 0; j < segments; j++) r === 0 ? indices.push(center, center + j + 1, center + j + 2) : indices.push(center, center + j + 2, center + j + 1);
      });
      const geometry = new T.BufferGeometry(); geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3)); geometry.setIndex(indices); geometry.computeVertexNormals(); return geometry;
    }
    function torso(region, rings) { mesh(loft(rings, 0, Math.PI, 24), region); mesh(loft(rings, Math.PI, Math.PI * 2, 24), 'back'); }
    function limb(region, start, end, radii, depth) {
      const from = new T.Vector3(...start), to = new T.Vector3(...end), direction = to.clone().sub(from), length = direction.length();
      const rings = radii.map(function (ring) { return [ring[0] * length, ring[1], ring[1] * (depth || 1)]; });
      const item = mesh(loft(rings, 0, Math.PI * 2, 20), region); item.position.copy(from); item.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize()); return item;
    }
    torso('pelvis', [[-0.45, 0.24, 0.20], [-0.34, 0.34, 0.25], [-0.16, 0.37, 0.25], [-0.06, 0.34, 0.23]]);
    torso('abdomen', [[-0.06, 0.34, 0.23], [0.08, 0.32, 0.225], [0.23, 0.325, 0.205], [0.38, 0.36, 0.21]]);
    torso('chest', [[0.38, 0.36, 0.21], [0.58, 0.425, 0.245], [0.82, 0.47, 0.25], [0.96, 0.47, 0.205], [1.05, 0.30, 0.165], [1.11, 0.115, 0.11]]);
    limb('neck', [0, 1.06, 0], [0, 1.32, 0], [[0, 0.115], [0.5, 0.10], [1, 0.115]], 0.94);
    oval('head', [0, 1.53, 0], [0.225, 0.31, 0.215]);
    oval('head', [0, 1.33, 0.055], [0.16, 0.12, 0.165]);
    oval('head', [0, 1.49, 0.213], [0.035, 0.065, 0.052]);
    [-1, 1].forEach(function (side) {
      oval('head', [side * 0.225, 1.51, -0.006], [0.035, 0.072, 0.042]);
      oval('head', [side * 0.083, 1.56, 0.203], [0.026, 0.009, 0.009], faceMaterial);
      oval('arms', [side * 0.465, 0.91, 0], [0.155, 0.185, 0.18]);
      limb('arms', [side * 0.49, 0.91, 0], [side * 0.665, 0.28, 0.015], [[0, 0.13], [0.22, 0.145], [0.62, 0.115], [1, 0.092]], 0.94);
      oval('arms', [side * 0.665, 0.28, 0.015], [0.094, 0.10, 0.092]);
      limb('arms', [side * 0.665, 0.27, 0.015], [side * 0.77, -0.31, 0.035], [[0, 0.09], [0.25, 0.11], [0.7, 0.078], [1, 0.061]], 0.85);
      oval('hands', [side * 0.785, -0.425, 0.045], [0.084, 0.125, 0.046]);
      for (let finger = 0; finger < 4; finger++) {
        const offset = (finger - 1.5) * 0.036, length = [0.105, 0.14, 0.135, 0.10][finger];
        oval('hands', [side * (0.785 + offset), -0.545 - length / 2, 0.05], [0.018, length / 2 + 0.026, 0.022]);
      }
      const thumb = oval('hands', [side * 0.70, -0.46, 0.065], [0.027, 0.085, 0.028]); thumb.rotation.z = -side * 0.48;
      limb('legs', [side * 0.185, -0.33, 0], [side * 0.22, -1.085, 0.015], [[0, 0.18], [0.18, 0.185], [0.62, 0.145], [1, 0.112]], 1.08);
      oval('legs', [side * 0.22, -1.08, 0.018], [0.114, 0.12, 0.12]);
      limb('legs', [side * 0.22, -1.10, 0.005], [side * 0.245, -1.78, -0.015], [[0, 0.11], [0.27, 0.13], [0.65, 0.095], [1, 0.065]], 1.04);
      oval('feet', [side * 0.245, -1.79, -0.01], [0.07, 0.105, 0.085]);
      oval('feet', [side * 0.245, -1.875, 0.105], [0.105, 0.082, 0.225]);
    });

    // Original 3D sculptural anatomy inspired by a muscle-and-tendon teaching chart.
    // Decorative overlays are excluded from raycasting: taps still select the underlying
    // 10 body regions and never infer a diagnosis or reveal private health data.
    const anatomyOverlays = [];
    const anatomySphere = new T.SphereGeometry(1, 12, 10);
    const anatomyRod = new T.CylinderGeometry(1, 1, 1, 6, 1);
    geometries.add(anatomySphere); geometries.add(anatomyRod);
    const muscleTone = {}, tissue = {};
    function material(name, color, roughness) {
      const m = new T.MeshStandardMaterial({ color: color, roughness: roughness || 0.74, metalness: 0 });
      materials.add(m); tissue[name] = m; return m;
    }
    material('tendon', 0xf3e8d8, 0.84);
    material('fascia', 0xd9b5a9, 0.82);
    material('groove', 0x651c25, 0.87);
    material('fiber', 0xe0756f, 0.81);
    regions.forEach(function (part) {
      muscleTone[part.id] = material('muscle-' + part.id, 0xc33f47, 0.73);
    });
    function anatomyMesh(geometry, material, region, feature) {
      const object = new T.Mesh(geometry, material);
      object.userData.anatomy = feature;
      object.userData.bodyRegion = region;
      group.add(object); anatomyOverlays.push(object); return object;
    }
    function belly(region, pos, scale, tilt, shade) {
      const m = anatomyMesh(anatomySphere, tissue[shade] || muscleTone[region], region, 'muscle');
      m.position.set(...pos); m.scale.set(...scale); m.rotation.z = tilt || 0; return m;
    }
    function strand(region, start, end, width, shade) {
      const a = new T.Vector3(...start), b = new T.Vector3(...end);
      const diff = b.clone().sub(a), length = diff.length();
      const m = anatomyMesh(anatomyRod, tissue[shade || 'fiber'], region, shade === 'tendon' ? 'tendon' : 'muscle-fiber');
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), diff.normalize());
      m.scale.set(width || 0.006, length, width || 0.006);
      return m;
    }

    // The face uses bilateral temporalis, masseter, brow and cheek groups.
    belly('head', [0, 1.725, 0.105], [0.155, 0.065, 0.085], 0);
    [-1, 1].forEach(function (side) {
      belly('head', [side * 0.175, 1.595, 0.108], [0.057, 0.115, 0.052], side * 0.15);
      belly('head', [side * 0.106, 1.445, 0.195], [0.072, 0.091, 0.036], side * 0.24);
      belly('head', [side * 0.14, 1.345, 0.147], [0.064, 0.065, 0.034], -side * 0.29);
      strand('head', [side * 0.035, 1.616, 0.213], [side * 0.145, 1.634, 0.18], 0.009, 'groove');
      for (let j = 0; j < 3; j++)
        strand('head', [side * (0.083 + j * 0.014), 1.44 - j * 0.022, 0.232],
          [side * (0.15 + j * 0.013), 1.48 - j * 0.02, 0.178], 0.004, 'fiber');
      belly('neck', [side * 0.071, 1.18, 0.103], [0.045, 0.133, 0.03], -side * 0.26);
      strand('neck', [side * 0.053, 1.28, 0.127], [side * 0.097, 1.08, 0.111], 0.011, 'tendon');
    });

    // Central bone/tendon landmarks: clavicles, sternum and rectus linea alba.
    strand('chest', [-0.365, 0.96, 0.174], [-0.025, 1.012, 0.175], 0.014, 'tendon');
    strand('chest', [0.365, 0.96, 0.174], [0.025, 1.012, 0.175], 0.014, 'tendon');
    strand('chest', [0, 0.978, 0.183], [0, 0.407, 0.255], 0.012, 'tendon');
    strand('abdomen', [0, 0.385, 0.259], [0, -0.063, 0.257], 0.01, 'tendon');
    [-1, 1].forEach(function (side) {
      belly('chest', [side * 0.225, 0.771, 0.227], [0.179, 0.148, 0.061], -side * 0.19);
      belly('chest', [side * 0.364, 0.95, 0.12], [0.079, 0.102, 0.05], side * 0.26);
      for (let j = 0; j < 5; j++) {
        const y = 0.84 - j * 0.064;
        strand('chest', [side * 0.038, y + 0.014, 0.285],
          [side * (0.22 + j * 0.017), y - 0.025, 0.25 - j * 0.003], 0.005, j === 4 ? 'fascia' : 'fiber');
      }
      // Serratus anterior and the external obliques.
      for (let j = 0; j < 4; j++) {
        const y = 0.47 - j * 0.075;
        belly('abdomen', [side * (0.28 + j * 0.008), y, 0.165], [0.056, 0.040, 0.025], side * 0.6);
        strand('abdomen', [side * 0.28, y + 0.033, 0.19],
          [side * 0.329, y - 0.03, 0.17], 0.0045, 'fascia');
      }
      for (let row = 0; row < 3; row++) {
        const y = 0.284 - row * 0.13;
        belly('abdomen', [side * 0.095, y, 0.217], [0.077, 0.054, 0.035], side * 0.08);
        strand('abdomen', [side * 0.022, y - 0.067, 0.248], [side * 0.169, y - 0.07, 0.216], 0.008, 'fascia');
      }
      // Hip / pelvic fascia and proximal adductor muscles.
      belly('pelvis', [side * 0.207, -0.213, 0.197], [0.102, 0.146, 0.047], side * 0.24);
      strand('pelvis', [side * 0.066, -0.12, 0.238], [side * 0.319, -0.34, 0.143], 0.016, 'tendon');

      // Deltoids, biceps, forearm flexors and long white finger tendons.
      belly('arms', [side * 0.495, 0.847, 0.119], [0.112, 0.142, 0.075], -side * 0.25);
      belly('arms', [side * 0.565, 0.599, 0.112], [0.081, 0.214, 0.044], -side * 0.26);
      belly('arms', [side * 0.689, 0.053, 0.112], [0.073, 0.206, 0.043], -side * 0.17);
      strand('arms', [side * 0.477, 0.94, 0.193], [side * 0.622, 0.40, 0.129], 0.0055, 'fiber');
      for (let j = 0; j < 3; j++) {
        strand('arms', [side * (0.651 + j * 0.017), 0.24, 0.107],
          [side * (0.729 + j * 0.012), -0.23, 0.093], 0.004, j === 1 ? 'tendon' : 'fiber');
      }
      for (let finger = 0; finger < 4; finger++) {
        const x = side * (0.785 + (finger - 1.5) * 0.036);
        strand('hands', [x, -0.404, 0.102], [x, -0.56, 0.078], 0.0035, 'tendon');
      }

      // Quadriceps split into rectus femoris, vastus lateralis/medialis; knees
      // contain narrow tendons and tibialis anterior/calf runs along the shin.
      belly('legs', [side * 0.178, -0.692, 0.157], [0.094, 0.290, 0.059], side * 0.065);
      belly('legs', [side * 0.309, -0.749, 0.102], [0.056, 0.251, 0.051], -side * 0.095);
      belly('legs', [side * 0.117, -0.93, 0.151], [0.064, 0.128, 0.035], side * 0.3);
      for (let j = 0; j < 3; j++) {
        const x = side * (0.13 + j * 0.071);
        strand('legs', [x, -0.51, 0.191 - j * 0.035],
          [x + side * 0.016, -0.98, 0.17 - j * 0.021], 0.006, j === 1 ? 'fiber' : 'groove');
      }
      strand('legs', [side * 0.225, -0.979, 0.171], [side * 0.22, -1.205, 0.144], 0.018, 'tendon');
      belly('legs', [side * 0.246, -1.421, 0.113], [0.078, 0.25, 0.054], side * 0.06);
      belly('legs', [side * 0.305, -1.344, -0.067], [0.056, 0.181, 0.05], side * 0.20);
      strand('legs', [side * 0.199, -1.225, 0.143], [side * 0.21, -1.77, 0.093], 0.014, 'tendon');
      strand('legs', [side * 0.296, -1.49, 0.138], [side * 0.265, -1.765, 0.099], 0.006, 'fascia');
      belly('feet', [side * 0.246, -1.873, 0.199], [0.074, 0.032, 0.073], 0);
      strand('feet', [side * 0.243, -1.83, 0.19], [side * 0.244, -1.902, 0.302], 0.006, 'tendon');
    });

    // Posterior anatomy is genuinely three-dimensional: rotate to view trapezius,
    // paired spinal erectors, latissimus, gluteals, hamstrings and gastrocnemius.
    belly('back', [0, 0.869, -0.229], [0.151, 0.159, 0.042], 0);
    [-1, 1].forEach(function (side) {
      belly('back', [side * 0.215, 0.755, -0.240], [0.195, 0.185, 0.049], side * 0.15);
      belly('back', [side * 0.262, 0.470, -0.227], [0.140, 0.215, 0.048], -side * 0.26);
      belly('back', [side * 0.110, 0.215, -0.207], [0.078, 0.255, 0.04], 0);
      belly('pelvis', [side * 0.202, -0.267, -0.181], [0.137, 0.147, 0.051], 0);
      belly('legs', [side * 0.199, -0.800, -0.155], [0.111, 0.244, 0.053], side * 0.10);
      belly('legs', [side * 0.251, -1.439, -0.135], [0.096, 0.227, 0.048], side * 0.10);
      for (let j = 0; j < 4; j++) {
        strand('back', [side * (0.10 + j * 0.047), 0.92, -0.270],
          [side * (0.075 + j * 0.063), 0.49, -0.267], 0.005, 'fiber');
      }
      strand('back', [side * 0.050, 0.49, -0.263], [side * 0.049, -0.03, -0.232], 0.010, 'tendon');
    });
    function highlight(region) {
      Object.keys(regionMaterials).forEach(function (key) {
        const active = key === region;
        regionMaterials[key].color.setHex(active ? 0xf99380 : 0x9b2833);
        regionMaterials[key].emissive.setHex(active ? 0x8e2931 : 0x000000);
        regionMaterials[key].emissiveIntensity = active ? 0.18 : 0;
        muscleTone[key].color.setHex(active ? 0xffad89 : 0xc33f47);
      });
    }
    return { group: group, pickMeshes: pickMeshes, anatomyOverlays: anatomyOverlays, geometries: geometries, materials: materials, highlight: highlight };
  }

  function selectRegion(id, fromList) {
    if (!regions.some(function (part) { return part.id === id; })) return;
    selected = id;
    if (fromList && id === 'back') yaw = Math.PI;
    else if (fromList && ['chest', 'abdomen', 'pelvis'].includes(id)) yaw = 0;
    if (graphics) graphics.human.highlight(id);
    renderSelection(); schedule();
  }

  function navigationFor(region, specialty) {
    const part = regions.find(function (item) { return item.id === region; });
    if (!part || !part.specialties.includes(specialty)) return null;
    const query = searchAliases[specialty] ? translated(searchAliases[specialty]) : tr(specialty);
    const url = new URL('../index.html', scriptURL);
    url.searchParams.set('tab', 'doctors'); url.searchParams.set('lang', language()); url.searchParams.set('q', query);
    return { target: 'doctors', region: region, specialty: specialty, query: query, lang: language(), href: url.href };
  }

  function renderSelection() {
    if (!partList || !info) return;
    partList.querySelectorAll('button').forEach(function (button) { button.setAttribute('aria-pressed', String(button.dataset.region === selected)); });
    info.replaceChildren();
    const part = regions.find(function (item) { return item.id === selected; });
    if (!part) { info.append(element('h3', '', tr('choose')), element('p', '', tr('intro'))); return; }
    info.append(element('span', 'sf-body-eyebrow', tr('selected')), element('h3', '', translated(part.name)), element('p', '', translated(part.text)));
    const links = element('div', 'sf-body-links'); links.setAttribute('aria-label', tr('specialists'));
    info.append(element('p', 'sf-body-directory-label', tr('specialists')));
    part.specialties.forEach(function (specialty) {
      const navigation = navigationFor(part.id, specialty), link = element('a', 'sf-body-specialty', tr(specialty));
      link.href = navigation.href; link.append(symbol('arrow'));
      link.addEventListener('click', function (event) {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault(); close('navigation');
        const unhandled = window.dispatchEvent(new CustomEvent('shifo-body:navigate', { cancelable: true, detail: navigation }));
        if (unhandled) window.location.assign(navigation.href);
      });
      links.append(link);
    });
    info.append(links);
  }

  function chooseView(direction) {
    yaw = direction === 'rear' ? Math.PI : 0;
    pitch = 0;
    updatePerspectiveButtons(); schedule();
  }
  function updatePerspectiveButtons() {
    const frontal = Math.cos(yaw) > 0.71, posterior = Math.cos(yaw) < -0.71;
    perspectiveButtons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.side === 'front' ? frontal : posterior));
    });
  }
  function resetView() { yaw = -0.14; pitch = 0; distance = 5.7; updatePerspectiveButtons(); schedule(); }
  function zoom(amount) { distance = clamp(distance * amount, 3.6, 8.8); schedule(); }
  function schedule() { if (graphics && dialog && dialog.open && !frame) frame = window.requestAnimationFrame(draw); }
  function draw() {
    frame = 0;
    if (!graphics || !dialog.open) return;
    const width = viewport.clientWidth, height = viewport.clientHeight;
    if (width < 1 || height < 1) return;
    const g = graphics;
    if (g.width !== width || g.height !== height) { g.width = width; g.height = height; g.renderer.setSize(width, height, false); g.camera.aspect = width / height; g.camera.updateProjectionMatrix(); }
    g.human.group.rotation.set(pitch, yaw, 0);
    updatePerspectiveButtons();
    g.camera.position.set(0, 0, distance); g.camera.lookAt(0, -0.035, 0);
    try { g.renderer.render(g.scene, g.camera); }
    catch (_) { fallback(); return; }
    g.canvas.dataset.yaw = yaw.toFixed(4); g.canvas.dataset.distance = distance.toFixed(3);
  }

  function pick(clientX, clientY) {
    if (!graphics) return;
    const rect = graphics.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const point = new graphics.T.Vector2((clientX - rect.left) / rect.width * 2 - 1, -(clientY - rect.top) / rect.height * 2 + 1);
    graphics.human.group.rotation.set(pitch, yaw, 0); graphics.scene.updateMatrixWorld(true); graphics.camera.updateMatrixWorld(true);
    graphics.raycaster.setFromCamera(point, graphics.camera);
    const hits = graphics.raycaster.intersectObjects(graphics.human.pickMeshes, false);
    if (hits.length && hits[0].object.userData.region) selectRegion(hits[0].object.userData.region, false);
  }

  function wireCanvas(canvas, signal) {
    canvas.addEventListener('pointerdown', function (event) {
      if (event.button !== 0 && event.pointerType !== 'touch') return;
      const point = { x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, moved: false };
      pointers.set(event.pointerId, point);
      try { canvas.setPointerCapture(event.pointerId); } catch (_) {}
      if (pointers.size >= 2) { const pair = Array.from(pointers.values()); pinchStart = Math.hypot(pair[0].x - pair[1].x, pair[0].y - pair[1].y); pinchDistance = distance; pinchUsed = true; }
      else pinchUsed = false;
      canvas.classList.add('is-dragging');
    }, { signal: signal });
    canvas.addEventListener('pointermove', function (event) {
      const point = pointers.get(event.pointerId); if (!point) return;
      const dx = event.clientX - point.x, dy = event.clientY - point.y;
      point.x = event.clientX; point.y = event.clientY;
      if (Math.hypot(point.x - point.startX, point.y - point.startY) > 5) point.moved = true;
      if (pointers.size >= 2) {
        const pair = Array.from(pointers.values()), span = Math.hypot(pair[0].x - pair[1].x, pair[0].y - pair[1].y);
        if (span > 8 && pinchStart > 8) distance = clamp(pinchDistance * pinchStart / span, 3.6, 8.8);
      } else if (!pinchUsed && point.moved) { yaw += dx * 0.010; pitch = clamp(pitch + dy * 0.007, -0.36, 0.36); }
      schedule();
    }, { signal: signal });
    function finishPointer(event, cancelled) {
      const point = pointers.get(event.pointerId); if (!point) return;
      if (!cancelled && !point.moved && !pinchUsed && pointers.size === 1) pick(event.clientX, event.clientY);
      pointers.delete(event.pointerId);
      try { if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId); } catch (_) {}
      if (!pointers.size) { pinchUsed = false; canvas.classList.remove('is-dragging'); }
    }
    canvas.addEventListener('pointerup', function (event) { finishPointer(event, false); }, { signal: signal });
    canvas.addEventListener('pointercancel', function (event) { finishPointer(event, true); }, { signal: signal });
    canvas.addEventListener('lostpointercapture', function (event) { finishPointer(event, true); }, { signal: signal });
    canvas.addEventListener('wheel', function (event) { event.preventDefault(); zoom(Math.exp(clamp(event.deltaY, -100, 100) * 0.002)); }, { passive: false, signal: signal });
    canvas.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') yaw -= 0.16;
      else if (event.key === 'ArrowRight') yaw += 0.16;
      else if (event.key === 'ArrowUp') pitch = clamp(pitch - 0.10, -0.36, 0.36);
      else if (event.key === 'ArrowDown') pitch = clamp(pitch + 0.10, -0.36, 0.36);
      else if (event.key === '+' || event.key === '=') zoom(0.88);
      else if (event.key === '-' || event.key === '_') zoom(1.12);
      else if (event.key === 'Home') resetView();
      else return;
      event.preventDefault(); schedule();
    }, { signal: signal });
    canvas.addEventListener('webglcontextlost', function (event) { event.preventDefault(); if (!closing && dialog.open) fallback(); }, { signal: signal });
  }

  async function initialize(ticket) {
    try {
      if (!threePromise) threePromise = import(vendorURL).catch(function (error) { threePromise = null; throw error; });
      const T = await threePromise;
      if (!dialog.open || ticket !== sequence) return;
      const canvas = element('canvas', 'sf-body-canvas'); canvas.tabIndex = 0; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', tr('canvas'));
      const renderer = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
      const scene = new T.Scene(), camera = new T.PerspectiveCamera(42, 1, 0.1, 30), human = buildMannequin(T);
      scene.add(human.group);
      scene.add(new T.HemisphereLight(0xfff3ec, 0x617487, 1.85));
      const key = new T.DirectionalLight(0xfffbf6, 2.75); key.position.set(-3, 4, 5); scene.add(key);
      const fill = new T.DirectionalLight(0xffd5bd, 1.35); fill.position.set(3, 1.5, -3); scene.add(fill);
      const floorGeometry = new T.CylinderGeometry(0.91, 0.95, 0.035, 48), floorMaterial = new T.MeshBasicMaterial({ color: 0x69add3, transparent: true, opacity: 0.14 });
      human.geometries.add(floorGeometry); human.materials.add(floorMaterial);
      const floor = new T.Mesh(floorGeometry, floorMaterial); floor.position.y = -1.995; scene.add(floor);
      const ringGeometry = new T.TorusGeometry(0.89, 0.009, 6, 64), ringMaterial = new T.MeshBasicMaterial({ color: 0x5cafd6, transparent: true, opacity: 0.35 });
      human.geometries.add(ringGeometry); human.materials.add(ringMaterial);
      const ring = new T.Mesh(ringGeometry, ringMaterial); ring.rotation.x = Math.PI / 2; ring.position.y = -1.97; scene.add(ring);
      const abort = new AbortController();
      graphics = { T: T, renderer: renderer, scene: scene, camera: camera, human: human, canvas: canvas, raycaster: new T.Raycaster(), abort: abort, width: 0, height: 0 };
      wireCanvas(canvas, abort.signal);
      viewport.replaceChildren(canvas); stage.dataset.state = 'ready'; stageStatus.hidden = true; gesture.hidden = false;
      controls.querySelectorAll('button').forEach(function (button) { button.disabled = false; });
      if (selected) human.highlight(selected);
      if (window.ResizeObserver) { resizeObserver = new ResizeObserver(schedule); resizeObserver.observe(viewport); }
      window.addEventListener('resize', schedule, { signal: abort.signal });
      schedule();
    } catch (_) { if (dialog.open && ticket === sequence) fallback(); }
  }

  function release() {
    if (frame) { window.cancelAnimationFrame(frame); frame = 0; }
    if (resizeObserver) { resizeObserver.disconnect(); resizeObserver = null; }
    pointers.clear(); pinchUsed = false;
    const old = graphics; graphics = null;
    if (old) {
      old.abort.abort();
      old.human.geometries.forEach(function (geometry) { geometry.dispose(); });
      old.human.materials.forEach(function (material) { material.dispose(); });
      old.renderer.dispose(); old.renderer.forceContextLoss(); old.canvas.remove();
    }
  }
  function fallback() { release(); stage.dataset.state = 'fallback'; stageStatus.textContent = tr('fallback'); stageStatus.hidden = false; gesture.hidden = true; controls.querySelectorAll('button').forEach(function (button) { button.disabled = true; }); }

  function build() {
    if (dialog) return;
    dialog = element('dialog', 'sf-body-dialog'); dialog.id = 'sfBodyDialog'; dialog.setAttribute('aria-labelledby', 'sfBody-title');
    const top = element('div', 'sf-body-top');
    const copy = element('div', 'sf-body-top-copy'); title = element('h2', '', tr('title')); title.id = 'sfBody-title'; title.tabIndex = -1;
    copy.append(title, element('p', '', tr('subtitle')));
    top.append(copy, control('close', 'close', function () { close('close-button'); }));
    stage = element('div', 'sf-body-stage'); stage.dataset.state = 'loading';
    viewport = element('div', 'sf-body-viewport');
    stageStatus = element('p', 'sf-body-stage-status', tr('loading')); stageStatus.setAttribute('role', 'status');
    gesture = element('p', 'sf-body-gesture', tr('gesture')); gesture.hidden = true;
    // A quick anterior/posterior switch is easier to use than drag alone on phones.
    const perspective = element('div', 'sf-body-perspectives');
    perspective.setAttribute('role','group');
    perspective.setAttribute('aria-label', tr('canvas'));
    perspectiveButtons = ['front', 'rear'].map(function (side) {
      const button = element('button', 'sf-body-perspective', tr(side));
      button.type = 'button'; button.dataset.side = side;
      button.setAttribute('aria-pressed', String(side === 'front'));
      button.addEventListener('click', function () { chooseView(side); });
      perspective.append(button); return button;
    });
    const legend = element('div', 'sf-body-muscle-legend');
    ['muscleLegend', 'tendonLegend'].forEach(function (kind) {
      const label = element('span', 'sf-body-legend-item');
      const dot = element('i', kind === 'muscleLegend' ? 'sf-body-muscle-dot' : 'sf-body-tendon-dot');
      dot.setAttribute('aria-hidden','true');
      label.append(dot, element('span', '', tr(kind)));
      legend.append(label);
    });
    stage.append(viewport, stageStatus, gesture, perspective, legend);
    controls = element('div', 'sf-body-controls');
    controls.append(control('left', 'left', function () { yaw -= 0.24; schedule(); }), control('zoomOut', 'minus', function () { zoom(1.13); }), control('reset', 'reset', resetView), control('zoomIn', 'plus', function () { zoom(0.87); }), control('right', 'right', function () { yaw += 0.24; schedule(); }));
    controls.querySelectorAll('button').forEach(function (button) { button.disabled = true; });
    const content = element('div', 'sf-body-content'), heading = element('h3', 'sf-body-list-title', tr('choose'));
    heading.id = 'sfBody-list-title'; partList = element('div', 'sf-body-parts'); partList.setAttribute('role', 'group'); partList.setAttribute('aria-labelledby', heading.id);
    regions.forEach(function (part) { const button = element('button', 'sf-body-part', translated(part.name)); button.type = 'button'; button.dataset.region = part.id; button.setAttribute('aria-pressed', 'false'); button.addEventListener('click', function () { selectRegion(part.id, true); }); partList.append(button); });
    info = element('div', 'sf-body-info'); info.setAttribute('aria-live', 'polite'); info.setAttribute('aria-atomic', 'true');
    content.append(heading, partList, info, element('p', 'sf-body-scope', tr('scope')));
    dialog.append(top, stage, controls, content); document.body.append(dialog);
    dialog.addEventListener('cancel', function (event) { event.preventDefault(); close('escape'); });
    dialog.addEventListener('keydown', function (event) {
      if (event.key !== 'Tab') return;
      const focusable = Array.from(dialog.querySelectorAll('button:not([disabled]),a[href],canvas[tabindex]')).filter(function (item) { return item.getClientRects().length; });
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === title)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
  }

  function open(options) {
    if (!document.body) return;
    if (dialog && dialog.open) { title.focus({ preventScroll: true }); return; }
    // Rebuild localized controls at each opening; the Three.js module remains cached.
    if (dialog) { dialog.remove(); dialog = null; }
    build(); selected = ''; resetView(); renderSelection();
    onClose = options && typeof options.onClose === 'function' ? options.onClose : null;
    opener = document.activeElement; previousOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    dialog.showModal(); title.focus({ preventScroll: true });
    initialize(++sequence);
  }

  function close(reason) {
    if (!dialog || !dialog.open) return;
    reason = typeof reason === 'string' ? reason : 'api'; sequence += 1; closing = true; release(); dialog.close(); closing = false;
    if (document.body.style.overflow === 'hidden') document.body.style.overflow = previousOverflow;
    const target = opener, callback = onClose; opener = null; onClose = null;
    if (reason !== 'navigation') window.requestAnimationFrame(function () { if (!dialog.open && target && target.isConnected && typeof target.focus === 'function') target.focus({ preventScroll: true }); });
    window.dispatchEvent(new CustomEvent('shifo-body:close', { detail: { reason: reason } }));
    if (callback) callback(reason);
  }

  window.addEventListener('keydown', function (event) { if (event.key === 'Escape' && dialog && dialog.open) { event.preventDefault(); event.stopPropagation(); close('escape'); } }, true);
  window.addEventListener('popstate', function () { if (dialog && dialog.open) close('back'); });
  window.ShifoBody = Object.freeze({ version: 41, open: open, close: close });
})();
