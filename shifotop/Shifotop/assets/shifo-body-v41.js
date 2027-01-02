/* ShifoBody v48 layered anatomical explorer — original procedural model using local Three.js.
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
    title: ['ShifoBody', 'ShifoBody', 'ShifoBody'],
    subtitle: ['3D tana anatomiyasi', 'Анатомия тела в 3D', '3D body anatomy'],
    layers: ['Qatlamlar', 'Слои', 'Layers'],
    muscle: ['Mushaklar','Мышцы','Muscles'],
    bone: ['Suyaklar','Кости','Bones'],
    tendon: ['Paylar','Сухожилия','Tendons'],
    nerve: ['Nervlar','Нервы','Nerves'],
    all: ['Birgalikda','Вместе','Combined'],
    spin: ['Avtomatik aylantirish','Автовращение','Auto-rotate'],
    pause: ['To‘xtatish','Пауза','Pause rotation'],
    close: ['Yopish', 'Закрыть', 'Close'], back: ['Orqaga', 'Назад', 'Back'],
    loading: ['3D model tayyorlanmoqda…', 'Подготовка 3D-модели…', 'Preparing the 3D model…'],
    fallback: ['3D model bu qurilmada ochilmadi. Quyidagi ro‘yxatdan tana qismini tanlang.', '3D-модель недоступна на этом устройстве. Выберите область в списке ниже.', 'The 3D model could not open on this device. Choose an area from the list below.'],
    gesture: ['Aylantirish uchun suring · Ikki barmoq bilan kattalashtiring', 'Поворот свайпом · Масштаб двумя пальцами', 'Drag to rotate · Pinch to zoom'],
    canvas: ['Aylantiriladigan 3D tana modeli. Strelkalar bilan aylantiring, + yoki − bilan o‘lchamni o‘zgartiring. Tana qismlari quyida ham berilgan.', 'Вращаемая 3D-модель тела. Стрелки поворачивают, + и − меняют масштаб. Области также доступны в списке ниже.', 'Rotatable 3D body model. Arrow keys rotate; + and − zoom. Body areas are also available in the list below.'],
    left: ['Chapga aylantirish', 'Повернуть влево', 'Rotate left'], right: ['O‘ngga aylantirish', 'Повернуть вправо', 'Rotate right'],
    zoomIn: ['Kattalashtirish', 'Увеличить', 'Zoom in'], zoomOut: ['Kichraytirish', 'Уменьшить', 'Zoom out'],
    reset: ['Ko‘rinishni tiklash', 'Сбросить вид', 'Reset view'],
    choose: ['Tana qismini tanlang', 'Выберите область тела', 'Choose a body area'],
    intro: ['Modelga yoki quyidagi nomlardan biriga bosing.', 'Нажмите на модель или название области ниже.', 'Tap the model or choose an area below.'],
    selected: ['Tanlangan soha', 'Выбранная область', 'Selected area'],
    specialists: ['Mutaxassislar katalogi', 'Каталог специалистов', 'Specialist directory'],
    scope: ['Model o‘quv maqsadida soddalashtirilgan. Tashxis qo‘yish uchun mo‘ljallanmagan.','Упрощённая учебная модель. Не предназначена для диагностики.','Simplified educational model. Not for diagnosis.'],
    front: ['Old', 'Спереди', 'Front'],
    rear: ['Orqa', 'Сзади', 'Back'],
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
  let layer='all', layerButtons=[], rotationButton, readout, spinning=false, previousTime=0, panY=0, panX=0, tween=null;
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
    const values = { spin:'M8 4l12 8-12 8z', pause:'M8 5v14M16 5v14', back: 'M15 18l-6-6 6-6', close: 'M6 6l12 12M18 6 6 18', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', reset: 'M3 10a9 9 0 1 1 2 8M3 4v6h6', left: 'M9 7 4 12l5 5M4 12h16', right: 'm15 7 5 5-5 5M4 12h16', arrow: 'M5 12h14m-5-5 5 5-5 5' };
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', values[name] || values.arrow); svg.append(path); return svg;
  }
  function control(label, icon, action) { const item = element('button', 'sf-body-control'); item.type = 'button'; item.setAttribute('aria-label', tr(label)); item.title = tr(label); item.dataset.action=label; item.append(symbol(icon)); item.addEventListener('click', action); return item; }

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

    // v47. Original educational illustration. Units follow the picking shell.
    // The shell remains available for touches in gaps between ribs and nerves.
    pickMeshes.forEach(o => { o.visible = false; });
    const anatomyOverlays = [], batches = new Map(), textures = new Set();
    const palette = {
      muscle:0xb43234, deep:0x8f1d2b, light:0xd4564c, base:0x73222b,
      'muscle-fiber':0xc66a58, tendon:0xf6ebd5, fascia:0xdbc2aa, bone:0xffedcd,
      cartilage:0xbfa68a, cavity:0x382629, nerve:0xffbd22, brain:0xffac76,
      iris:0x402729, eye:0xf3dbc2
    };
    const layerOf = kind => ['bone','cartilage','cavity'].includes(kind) ? 'bone' :
      ['nerve','brain'].includes(kind) ? 'nerve' : kind==='tendon' ? 'tendon' : 'muscle';
    // Mipmapped longitudinal striations follow the curved muscle surface.
    const pixels = new Uint8Array(256*64*4);
    for(let y=0;y<64;y++) for(let x=0;x<256;x++){
      const i=(256*y+x)*4, t=y/63, a=x*Math.PI/128;
      const wave = Math.sin(a*39+Math.sin(t*5+a*3))*.08 + Math.cos(67*a-t*4)*.05 + Math.sin(13*a)*.055;
      const val = Math.min(255, 216*(1+wave)*(1-.28*Math.pow(2*t-1,4)));
      pixels.set([val,val,val,255],i);
    }
    const fiberMap = new T.DataTexture(pixels,256,64);
    fiberMap.generateMipmaps=true; fiberMap.minFilter=T.LinearMipmapLinearFilter;
    fiberMap.magFilter=T.LinearFilter; fiberMap.wrapS=T.RepeatWrapping; fiberMap.needsUpdate=true; textures.add(fiberMap);
    // Batch adjacent structures by region, tissue and side for inexpensive cutaway views.
    let side=0;
    function add(geometry,region,kind,transform){
      if(!side && layerOf(kind)==='muscle'){
        // Build the common outer shell as two halves for the cutaway.
        // Subdivide crossing triangles at the midline by clamping a copy of
        // each half, keeping the centre closed in the standard view.
        for(side of [-1,1]){
          const half=geometry.clone(), pos=half.attributes.position;
          if(transform)half.applyMatrix4(transform);
          const indices=[],idx=half.index.array;
          for(let i=0;i<idx.length;i+=3){
            if(pos.getX(idx[i])*side>0||pos.getX(idx[i+1])*side>0||pos.getX(idx[i+2])*side>0)
              indices.push(idx[i],idx[i+1],idx[i+2]);
          }
          
          for(let i=0;i<pos.count;i++)if(pos.getX(i)*side<0)pos.setX(i,0);
          half.setIndex(indices);
          add(half,region,kind);
        }
        side=0;geometry.dispose();return;
      }
      const key = [region,kind,side].join('/');
      if(!batches.has(key)) batches.set(key,{region,kind,side,positions:[],normals:[],uv:[],indices:[]});
      const b=batches.get(key), offset=b.positions.length/3;
      if(transform) geometry.applyMatrix4(transform);
      for(const i of geometry.index.array)b.indices.push(offset+i);
      for(const [dest,attr] of [['positions','position'],['normals','normal'],['uv','uv']])
        for(const n of geometry.attributes[attr].array)b[dest].push(n);
      geometry.dispose();
    }
    // Sweep an elliptical cross section through an anatomical path. Parallel
    // transport keeps the profile aligned even around joints and curved ribs.
    function sweep(region,kind,path,n=10,steps=2){
      const centers=path.map(p=>new T.Vector3(p[0]*(side||1),p[1],p[2]));
      const curve=new T.CatmullRomCurve3(centers);
      const count=(path.length-1)*steps;
      const p=[],uv=[],idx=[];
      let axis=new T.Vector3(1,0,0);
      for(let i=0;i<=count;i++){
        const t=i/count, center=curve.getPoint(t), tangent=curve.getTangent(t);
        if(Math.abs(axis.dot(tangent))>.994)axis.set(0,1,0);
        axis.addScaledVector(tangent,-axis.dot(tangent)).normalize();
        const other=new T.Vector3().crossVectors(tangent,axis);
        const j=Math.min(path.length-2,Math.floor(i/steps)), f=i/steps-j;
        const a=path[j], b=path[j+1], w=a[3]*(1-f)+b[3]*f, d=(a[4]||a[3])*(1-f)+(b[4]||b[3])*f;
        for(let k=0;k<=n;k++){
          const theta=2*Math.PI*k/n;
          const point=center.clone().addScaledVector(axis,w*Math.cos(theta)).addScaledVector(other,d*Math.sin(theta));
          p.push(point.x,point.y,point.z); uv.push(k/n,t);
          if(i>0 && k<n){ const v=(i-1)*(n+1)+k; idx.push(v,v+1,v+n+1,v+1,v+n+2,v+n+1); }
        }
      }
      for(let k=1;k<n-1;k++){const end=count*(n+1);idx.push(0,k+1,k,end,end+k,end+k+1);}
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2)); geo.setIndex(idx);geo.computeVertexNormals();
      const normals=geo.attributes.normal, v=new T.Vector3(), tmp=new T.Vector3();
      for(let i=0;i<=count;i++){
        const j=i*(n+1);v.fromBufferAttribute(normals,j).add(tmp.fromBufferAttribute(normals,j+n)).normalize();
        normals.setXYZ(j,v.x,v.y,v.z); normals.setXYZ(j+n,v.x,v.y,v.z);
      }
      add(geo,region,kind);
    }
    function ovalAt(r,k,x,y,z,w,h,d,angle=0,segments=12){
      const mat=new T.Matrix4().makeRotationZ(angle*(side||1)).scale(new T.Vector3(w,h,d));
      mat.setPosition(x*(side||1),y,z);
      add(new T.SphereGeometry(1,segments,Math.max(6,segments/2)),r,k,mat);
    }
    const line=(r,k,radius,...points)=>sweep(r,k,points.map(p=>[...p,radius]),7,3);
    const bone=(region,...points)=>sweep(region,'bone',points,12,3);
    const nerve=(region,r,...path)=>line(region,'nerve',r,...path);
    const tendon=(region,r,...path)=>line(region,'tendon',r,...path);
    const muscle=(region,...points)=>sweep(region,'muscle',points,16,3);
    const joint=(r,x,y,z,w,h=w,d=w)=>ovalAt(r,'bone',x,y,z,w,h,d);
    // Axial skeleton, sacrum and spinal cord. Axial curves are shared with the roots.
    const spinalZ=y=>-.115-.051*Math.sin((y-.25)*4.6);
    bone('head',[0,1.36,-.04,.069],[0,1.46,-.035,.157,.166],[0,1.59,-.025,.182,.196],
      [0,1.71,-.023,.17,.182],[0,1.79,-.025,.116,.133],[0,1.825,-.03,.035,.04],[0,1.827,-.03,.002]);
    bone('head',[0,1.415,.095,.092,.061],[0,1.49,.095,.129,.079],[0,1.62,.07,.136,.101]);
    ovalAt('head','cavity',0,1.49,.176,.023,.038,.012);
    bone('chest',[0,1.015,.143,.048,.023],[0,.936,.165,.032,.015],[0,.657,.196,.026,.014],[0,.594,.193,.008]);
    bone('pelvis',[0,.065,-.12,.094,.05],[0,-.067,-.133,.08,.046],[0,-.21,-.085,.014]);
    const levels=[];
    for(let i=0;i<24;i++){
      const y=i<7 ? 1.37-i*.043 : i<19 ? 1.054-(i-7)*.057 : .357-(i-19)*.069;
      const r=i<7?'neck':'back',w=i<7?.036:i<19?.046:.065, z=spinalZ(y);
      levels.push([y,z]);
      joint(r,0,y,z,w,w*.58,w*.85);
      bone(r,[0,y,z,.023],[0,y-.012,z-.046,.029],[0,y-.031,z-.084,.009]);
      line(r,'bone',.011,[-w*1.58,y,z-.044],[0,y,z-.032],[w*1.58,y,z-.044]);
    }
    for(let i=0;i<levels.length-1;i++){
      const [y,z]=levels[i], [ny,nz]=levels[i+1];
      line(i<7?'neck':'back','cartilage',i<7?.027:i<19?.035:.046,[0,y,z],[0,ny,nz]);
    }
    nerve('back',.017,[0,1.43,-.06],...levels.slice(0,21).map(([y,z])=>[0,y,z-.035]));
    for(let i=-3;i<=3;i++)nerve('pelvis',.004,[0,.31,spinalZ(.31)-.035],[i*.007,.065,-.151],[i*.02,-.105,-.103]);
    // Facial planes, scalp, anterior midline and deep musculature.
    sweep('head','fascia',[[0,1.324,.122,.052,.073],[0,1.351,.091,.104,.116],[0,1.414,.031,.151,.168],
      [0,1.529,0,.174,.197],[0,1.624,-.007,.188,.211],[0,1.715,-.012,.179,.194],
      [0,1.785,-.018,.136,.154],[0,1.835,-.017,.072,.082],[0,1.844,-.015,.004]],28,3);
    sweep('head','fascia',[[0,1.58,.184,.014],[0,1.502,.213,.019,.022],[0,1.478,.227,.029,.024],[0,1.464,.212,.02]],12);
    ovalAt('head','deep',0,1.408,.196,.064,.019,.013);
    ovalAt('head','iris',0,1.408,.208,.054,.003,.004);
    ovalAt('head','light',0,1.359,.188,.049,.026,.015);
    sweep('neck','deep',[[0,1.405,-.025,.127,.124],[0,1.25,-.034,.104,.111],[0,1.076,-.023,.139,.131],[0,1.01,-.012,.202,.133]],22);
    sweep('chest','base',[[0,1.085,-.023,.229,.14],[0,1.024,-.008,.435,.175],[0,.91,-.01,.462,.214],[0,.7,0,.43,.229],[0,.52,0,.377,.206]],28);
    sweep('abdomen','base',[[0,.53,0,.377,.206],[0,.27,0,.311,.194],[0,.16,0,.294,.19],[0,-.08,0,.326,.198]],24);
    sweep('pelvis','fascia',[[0,.082,-.005,.316,.2],[0,-.048,-.015,.352,.207],[0,-.195,-.016,.349,.186],[0,-.309,-.012,.11,.104]],24);
    line('abdomen','fascia',.009,[0,.615,.246],[0,.345,.236],[0,.17,.22],[0,-.14,.191]);
    for(side of [-1,1]){
      // Cranium, orbit and mandible.
      ovalAt('head','cavity',.077,1.554,.163,.057,.046,.022,-.11);
      bone('head',[.141,1.51,.016,.018],[.137,1.391,.053,.024],[.088,1.348,.129,.022],[.005,1.34,.167,.024]);
      bone('head',[.17,1.535,.05,.016],[.131,1.5,.126,.022],[.05,1.48,.156,.02]);
      for(let i=0;i<6;i++)joint('head',.009+i*.016,1.401,.172-i*i*.0014,.0085,.024,.011);
      // Thoracic cage: 7 direct, 3 indirect, 2 floating ribs per side.
      for(let i=0;i<12;i++){
        const [y,z]=levels[i+7], x=[.178,.238,.278,.32,.349,.368,.37,.363,.352,.34,.312,.26][i];
        const end=i<7?.99-i*.054:.626-(i-6)*.028;
        const path=[[.027,y,z-.022],[x*.47,y+.018,-.183],[x*.89,y-.041,-.122],[x,y-.106,-.028]];
        if(i<10)path.push([x*.86,y-.163,.085],[x*.61,y-.185,.145],[i<7?.026:.056+(i-7)*.038,end,i<3?.152+i*.014:.191]);
        line('chest','bone',.013,...path);
        nerve('chest',.005,...path.map(([x,y,z])=>[x,y-.024,z]));
      }
      line('chest','bone',.021,[.025,1.014,.14],[.18,1.022,.145],[.36,1.065,.068],[.464,1.05,-.012]);
      bone('back',[.261,.67,-.154,.008],[.283,.904,-.156,.109,.02],[.315,1.025,-.129,.128,.021],[.44,1.045,-.057,.027]);
      // Pelvic wings, pubic arch, sockets.
      bone('pelvis',[.046,.016,-.125,.029],[.18,.055,-.087,.119,.084],[.223,.039,-.017,.114,.092],[.215,-.094,.008,.076,.079],[.168,-.182,0,.046]);
      line('pelvis','bone',.026,[.19,-.124,.002],[.101,-.174,.117],[.014,-.2,.123],[.097,-.283,.012],[.151,-.217,-.045],[.19,-.124,.002]);
      // Paired long bones taper between the articulating ends.
      joint('arms',.479,.992,0,.064);
      bone('arms',[.478,1.013,0,.044],[.504,.954,0,.052],[.541,.829,0,.032],[.611,.496,0,.028],[.642,.327,-.01,.058],[.642,.304,-.01,.047]);
      for(const s of [-1,1]) {
        joint('arms',.642+s*.031,.304,0,.032);
        bone('arms',[.642+s*.033,.305,0,s<0?.032:.022],[.667+s*.046,.173,.006,.021],[.724+s*.036,-.092,.018,.015],[.77+s*.026,-.276,.032,s<0?.018:.033]);
        joint('legs',.211+s*.039,-.978,.027,.049,.048,.061);
      }
      joint('legs',.169,-.147,0,.054);
      bone('legs',[.167,-.14,0,.033],[.267,-.209,-.008,.056],[.265,-.299,-.014,.041],[.228,-.68,.002,.035],[.21,-.91,.018,.053],[.21,-.972,.022,.081,.047]);
      joint('legs',.211,-1.012,.096,.044,.055,.023);
      bone('legs',[.207,-1.031,.017,.078,.064],[.206,-1.119,.027,.052],[.215,-1.438,.019,.033],[.224,-1.743,-.01,.031],[.222,-1.793,-.01,.05]);
      joint('legs',.28,-1.075,-.011,.029,.033,.032);
      bone('legs',[.292,-1.083,-.012,.024],[.31,-1.183,-.024,.016],[.293,-1.562,-.02,.011],[.286,-1.815,-.018,.022]);
      line('feet','bone',.026,[.284,-1.785,-.016],[.26,-1.84,-.02]);
      joint('feet',.24,-1.842,-.024,.066,.064,.087);
      joint('feet',.24,-1.859,.055,.071,.043,.085);
      // Brain hemispheres and curved gyri. Peripheral paths are indicative.
      ovalAt('head','brain',.081,1.649,-.026,.089,.144,.165,0,24);
      for(let i=0;i<8;i++){
        const a=i*.73;
        const path=[];
        for(let j=0;j<=12;j++){
          const t=.18+j*.226, theta=a+.17*Math.cos(t*7+i);
          path.push([.083+.084*Math.cos(theta)*Math.sin(t),1.649+.132*Math.cos(t),-.026+.155*Math.sin(theta)*Math.sin(t)]);
        }
        line('head','brain',.017,...path);
      }
      ovalAt('head','brain',.054,1.482,-.096,.062,.044,.062);
      nerve('head',.014,[.068,1.57,-.028],[.02,1.477,-.077],[0,1.429,-.06]);
      for(let j=0;j<5;j++)nerve('head',.005,[.034,1.523,-.064],[.13,1.49,.027],[.136,1.5+(j-2)*.05,.112],[.044,1.497+(j-2)*.075,.173]);
      for(let i=0;i<7;i++){
        const [y,z]=levels[i];
        nerve('neck',.006,[0,y,z-.034],[.078,y-.012,z],[.15,y-.026,-.051],i<3?[.139,1.394,-.012]:[.397,.978,.008]);
      }
      for(let i=-1;i<=1;i++){
        nerve('arms',.009,[.179,1.062+i*.013,-.044],[.388,.982,.012],[.461,.914,.044*i],[.522+i*.029,.727,.044*i],
          [.639+i*.057,.312,-.009],[.697+i*.046,.065,.052],[.765+i*.036,-.285,.053]);
        nerve('arms',.005,[.45,.925,.02],[.539,.873,.079],[.594+i*.032,.676,.075]);
        nerve('arms',.004,[.682,.106,.05],[.703+i*.076,.018,.039],[.745+i*.067,-.179,.018]);
        nerve('abdomen',.006,[0,.385+i*.061,-.18],[.184,.252+i*.067,-.127],[.293,.149+i*.109,-.012],[.194,.074+i*.108,.142],[.062,.048+i*.094,.188]);
        nerve('pelvis',.008,[0,.212+i*.061,-.136],[.114,.032,-.075],[.146+i*.025,-.137,-.104],[.211,-.269,-.122]);
      }
      nerve('arms',.006,[.135,1.13,-.037],[.215,1.05,-.039],[.388,.982,.012]);
      nerve('hands',.009,[.729,-.285,.053],[.765,-.285,.053],[.801,-.285,.053]);
      nerve('feet',.008,[.19,-1.77,-.013],[.205,-1.829,.036],[.236,-1.875,.241]);
      nerve('legs',.015,[.211,-.269,-.122],[.225,-.558,-.127],[.209,-.933,-.064],[.221,-1.278,-.057],[.19,-1.77,-.013]);
      nerve('legs',.009,[.211,-.861,-.09],[.295,-1.035,-.029],[.286,-1.219,.039],[.263,-1.779,.043]);
      nerve('legs',.009,[.104,.048,-.054],[.154,-.178,.119],[.163,-.489,.128],[.12,-.886,.058],[.14,-1.067,.015],[.187,-1.682,.026]);
      for(let i=-1;i<=1;i++){
        nerve('legs',.005,[.16,-.274,.115],[.204+i*.076,-.413,.144],[.226+i*.071,-.685,.11],[.226+i*.046,-.915,.083]);
        nerve('legs',.005,[.209,-.966,-.064],[.223+i*.075,-1.204,-.088],[.228+i*.051,-1.584,-.045]);
      }
      // Facial muscles follow the contour of the skull.
      ovalAt('head','deep',.175,1.577,-.025,.02,.103,.102);
      ovalAt('head','fascia',.184,1.508,-.025,.021,.061,.037);
      ovalAt('head','light',.076,1.675,.163,.076,.092,.025,.14);
      ovalAt('head','deep',.075,1.56,.181,.067,.038,.021,-.06);
      ovalAt('head','eye',.075,1.557,.197,.041,.014,.009);
      ovalAt('head','iris',.074,1.557,.205,.012,.012,.005);
      muscle('head',[.017,1.59,.198,.008],[.075,1.611,.184,.019],[.152,1.596,.106,.009]);
      muscle('head',[.146,1.524,.107,.013],[.109,1.461,.156,.024,.018],[.052,1.413,.19,.009]);
      muscle('head',[.145,1.5,.087,.034],[.134,1.433,.087,.032],[.094,1.363,.13,.015]);
      muscle('head',[.039,1.473,.195,.01],[.052,1.448,.193,.013],[.072,1.408,.181,.007]);
      muscle('neck',[.132,1.417,-.043,.009],[.102,1.263,.052,.032],[.047,1.09,.128,.023],[.017,1.028,.162,.006]);
      tendon('neck',.009,[.105,1.29,.058],[.046,1.092,.149],[.024,1.036,.165]);
      // Fan-shaped pectorals, abdominal wall and serratus slips.
      muscle('chest',[.22,1.012,.129,.118,.039],[.217,.923,.186,.195,.067],[.206,.787,.213,.192,.074],[.18,.674,.211,.164,.056],[.121,.65,.207,.078,.018]);
      // Narrow fascicles embedded in the pectoral surface.
      for(let j=0;j<6;j++){
        const y=.714+j*.039, depth=.269+.015*Math.sin(j*.73);
        line('chest','muscle-fiber',.0016,[.055,y,.237],[.161,y+.006,depth],[.233,y+.018,depth],[.344,y+.042,.214]);
      }
      line('chest','fascia',.012,[.016,1.012,.161],[.209,1.031,.156],[.417,1.065,.092]);
      tendon('chest',.016,[.337,.903,.216],[.422,.889,.165],[.482,.805,.125]);
      for(let j=0;j<4;j++){
        const y=.569-j*.162, z=.203-.011*j;
        muscle('abdomen',[.092,y+.078,z,.071,.016],[.098,y+.024,z+.005,.085,.047],[.092,y-.056,z,.081,.043],[.088,y-(j===3?.216:.079),z-.013,j===3?.025:.066,.011]);
        if(j<3)line('abdomen','fascia',.005,[.015,y-.079,z+.026],[.084,y-.072,z+.028],[.17,y-.084,z+.009]);
        muscle('abdomen',[.365-j*.014,.635-j*.074,.103,.009],[.308-j*.011,.571-j*.076,.147,.035,.023],[.237,.502-j*.075,.172,.009]);
      }
      muscle('abdomen',[.296,.46,.127,.022],[.254,.285,.134,.07,.054],[.239,.108,.126,.074,.061],[.18,-.082,.166,.044,.018]);
      muscle('pelvis',[.306,.007,.077,.018],[.215,-.097,.148,.041,.031],[.042,-.254,.153,.013]);
      // Scapular muscles, trapezius, erector spinae and gluteals.
      muscle('back',[.066,1.381,-.116,.038],[.099,1.185,-.14,.081,.026],[.213,1.044,-.157,.202,.04],[.147,.892,-.204,.142,.047],[.04,.615,-.232,.028]);
      muscle('back',[.303,1.004,-.129,.086],[.295,.883,-.186,.137,.052],[.255,.696,-.197,.112,.046],[.17,.589,-.185,.051]);
      muscle('back',[.43,.85,-.093,.029],[.292,.586,-.154,.119,.077],[.214,.376,-.158,.119,.063],[.108,.124,-.194,.079,.029],[.045,.068,-.194,.013]);
      muscle('back',[.061,.786,-.215,.023],[.063,.412,-.202,.051,.05],[.074,.081,-.194,.052,.033],[.101,-.083,-.211,.012]);
      line('back','fascia',.009,[.009,1.232,-.158],[.011,.804,-.236],[.01,.138,-.203],[.064,-.094,-.216]);
      ovalAt('pelvis','muscle',.182,-.169,-.156,.178,.196,.115,-.33,24);
      // Shoulder, upper arm and flexor/extensor compartments.
      muscle('arms',[.395,1.087,.009,.044,.083],[.466,1.032,.013,.129,.151],[.487,.925,.011,.15,.168],[.524,.804,.019,.126,.13],[.575,.687,.054,.056,.07]);
      muscle('arms',[.466,.869,-.04,.095,.105],[.546,.699,-.048,.125,.117],[.617,.435,-.048,.089,.082],[.647,.29,-.012,.059]);
      muscle('arms',[.472,.829,.083,.044],[.529,.685,.104,.103,.09],[.574,.526,.11,.094,.08],[.624,.356,.088,.034],[.653,.254,.065,.014]);
      tendon('arms',.019,[.596,.435,.131],[.631,.341,.101],[.662,.206,.061]);
      tendon('arms',.02,[.596,.551,-.139],[.632,.377,-.107],[.651,.303,-.079]);
      sweep('arms','deep',[[.634,.381,.014,.075],[.663,.256,.01,.102,.095],[.69,.103,.012,.104,.097],[.747,-.146,.026,.071],[.768,-.314,.032,.052,.044]],16);
      for(let j=-1;j<=1;j++){
        muscle('arms',[.648+.04*j,.34,.061,.018],[.678+j*.058,.182,.08,.044,.047],[.708+j*.046,.023,.076,.036],[.754+j*.026,-.182,.082,.009]);
        tendon('arms',.007,[.718+j*.045,.009,.104],[.757+j*.025,-.189,.088],[.77+j*.024,-.322,.078]);
        muscle('arms',[.644+j*.032,.29,-.04,.012],[.688+j*.049,.095,-.061,.041,.035],[.75+j*.038,-.15,-.021,.009]);
      }
      // Anterior and posterior thigh compartments, patellar and Achilles tendons.
      sweep('legs','deep',[[.192,-.116,0,.16,.164],[.207,-.316,-.009,.177,.178],[.224,-.621,.004,.144,.151],[.212,-.91,.028,.105,.103],[.212,-1.074,.008,.096,.101]],18);
      ovalAt('legs','deep',.211,-.989,.006,.107,.127,.107);
      muscle('legs',[.287,-.096,.057,.043],[.309,-.352,.065,.092,.113],[.321,-.569,.055,.075,.105],[.287,-.839,.049,.063,.083],[.234,-.968,.101,.019]);
      muscle('legs',[.222,-.155,.123,.042],[.226,-.415,.151,.101,.081],[.226,-.614,.146,.085,.061],[.198,-.881,.138,.043,.024],[.21,-.941,.118,.02]);
      muscle('legs',[.101,-.268,.061,.035],[.097,-.483,.101,.064,.079],[.138,-.801,.104,.067,.066],[.159,-.912,.093,.028]);
      muscle('legs',[.308,-.077,.139,.016],[.181,-.388,.209,.023,.012],[.097,-.724,.123,.017],[.13,-1,.066,.009]);
      for(const j of [-1,1]){
        muscle('legs',[.179,-.238,-.154,.044],[.207+j*.073,-.475,-.137,.082,.071],[.227+j*.062,-.723,-.105,.057,.056],[.219+j*.081,-.992,-.049,.012]);
        tendon('legs',.011,[.226+j*.063,-.775,-.121],[.22+j*.083,-.982,-.069],[.223+j*.062,-1.121,-.039]);
        muscle('legs',[.21+j*.067,-1.014,-.044,.023],[.223+j*.061,-1.219,-.089,.078,.096],[.234+j*.051,-1.379,-.073,.065,.069],[.242,-1.653,-.074,.017]);
      }
      sweep('legs','tendon',[[.214,-.772,.179,.021,.009],[.214,-.933,.135,.048,.019],[.211,-1.013,.124,.052,.021],[.215,-1.157,.096,.023,.007]]);
      sweep('legs','fascia',[[.217,-1.012,.01,.096],[.23,-1.223,.002,.104,.102],[.246,-1.521,-.011,.075],[.248,-1.805,-.01,.068]],16);
      muscle('legs',[.293,-1.057,.033,.032],[.289,-1.223,.068,.066,.079],[.271,-1.492,.048,.044,.053],[.246,-1.764,.05,.012]);
      tendon('legs',.013,[.292,-1.382,.127],[.269,-1.591,.088],[.241,-1.777,.069],[.2,-1.867,.192]);
      tendon('legs',.021,[.23,-1.412,-.133],[.242,-1.663,-.09],[.244,-1.853,-.092]);
      // Five digits per limb, with segmented bones and dorsal tendons.
      ovalAt('hands','light',.783,-.388,.042,.078,.114,.046,.12);
      ovalAt('hands','fascia',.786,-.402,.045,.083,.139,.041,.12);
      ovalAt('hands','muscle',.835,-.413,.065,.042,.092,.028,.23);
      ovalAt('feet','fascia',.245,-1.864,.064,.091,.081,.176);
      ovalAt('feet','muscle',.238,-1.89,.176,.111,.059,.112);
      for(let j=0;j<5;j++){
        const x=.785+(j-1.5)*.04, tip=[-.623,-.669,-.687,-.66,-.541][j], root=j===4?-.427:-.515, dx=j===4?.048:(j-1.5)*.008;
        joint('hands',.774+(j-1.8)*.026,-.321,.039,.019,.031,.022);
        line('hands','bone',.012,[.77+(j-1.8)*.023,-.323,.04],[x,root,.05]);
        line('hands','fascia',.0195,[j===4?.836:x,root+.036,.052],[x,root,.052],[x+dx,tip,.063]);
        ovalAt('hands','fascia',x+dx,tip,.063,.019,.019,.019);
        tendon('hands',.005,[.77+(j-1.8)*.018,-.281,.002],[x,root,.021],[x+dx,tip,.043]);
        nerve('hands',.0048,[.766+(j-2)*.015,-.284,.05],[x,root,.072],[x+dx,tip,.069]);
        const toe=.156+j*.044, length=.334-.012*j;
        line('feet','bone',.015,[.241+(j-2)*.03,-1.852,.062],[toe,-1.898,.229]);
        ovalAt('feet','fascia',toe,-1.91,length,j===0?.03:.02,.022,.024);
        line('feet','fascia',j===0?.03:.021,[toe,-1.898,.22],[toe,-1.91,length]);
        tendon('feet',.006,[.243+(j-2)*.015,-1.775,.056],[toe,-1.833,.189],[toe,-1.883,length]);
        nerve('feet',.005,[.263,-1.768,.04],[toe,-1.866,.166],[toe,-1.897,length]);
        for(const limb of ['hands','feet']){
          const count=limb==='hands'?(j===4?2:3):(j===0?2:3);
          for(let k=0;k<count;k++){
            const pt=u=>limb==='hands'?[x+dx*u,root+(tip-root)*u,.056]:[toe,-1.905,.229+(length-.229)*u];
            const p=pt(k/count),q=pt((k+.97)/count);
            joint(limb,...p,.014);
            line(limb,'bone',.009,p,q);
          }
        }
      }
    }
    for(const b of batches.values()){
      const geo=new T.BufferGeometry();
      for(const [key,data] of [['position',b.positions],['normal',b.normals],['uv',b.uv]])
        geo.setAttribute(key,new T.Float32BufferAttribute(data,key==='uv'?2:3));
      geo.setIndex(b.indices);geometries.add(geo);
      const material=new T.MeshStandardMaterial({color:palette[b.kind],roughness:.62,
        map:['muscle','light','deep'].includes(b.kind)?fiberMap:null});
      materials.add(material);
      const obj=new T.Mesh(geo,material);
      obj.userData={anatomy:b.kind,bodyRegion:b.region,side:b.side,layer:layerOf(b.kind)};
      group.add(obj);anatomyOverlays.push(obj);
    }
    batches.clear();
    let current='';
    function highlight(region){
      current=region;
      for(const [id,mat] of Object.entries(regionMaterials))mat.color.setHex(id===region?0xf99380:0x9b2833);
      for(const obj of anatomyOverlays){
        const {bodyRegion,anatomy,layer}=obj.userData, active=region===bodyRegion;
        const m=obj.material;
        m.color.setHex(active?(layer==='muscle'?0xffad89:0x66ebff):palette[anatomy]);
        m.emissive.setHex(active?0x26404f:layer==='nerve'?0x844309:0);
      }
    }
    function setLayer(next){
      const mode=next;
      for(const obj of anatomyOverlays){
        const {layer,side}=obj.userData;
        const outer=layer==='muscle'||layer==='tendon';
        const solid=mode==='all'?(outer?side===1:side!==1):
          mode===layer || (mode==='muscle' && layer==='tendon');
        const ghost=!solid && ((mode==='tendon' && layer==='muscle') ||
          (mode==='nerve' && layer==='bone'));
        obj.visible=solid||ghost;
        const m=obj.material;
        m.opacity=ghost?(mode==='nerve' ? .085 : .125):1;
        m.transparent=ghost; m.depthWrite=!ghost;
        obj.renderOrder=ghost?2:0;
        if(mode==='all'&&layer==='nerve'){
          m.depthTest=false;obj.renderOrder=1;
        }else m.depthTest=true;
      }
      highlight(current);
    }
    setLayer('muscle');
    return {group,pickMeshes,anatomyOverlays,geometries,materials,textures,highlight,setLayer};
  }

  const handFocusX = .73;
  function selectRegion(id, fromList) {
    if (!regions.some(function (part) { return part.id === id; })) return;
    selected = id;
    setSpin(false);
    tween=null;
    if(fromList && graphics){
      pitch=0;
      distance=['head','hands','feet','neck'].includes(id)?2.15:3.42;
      const center={head:1.56,neck:1.23,chest:.79,abdomen:.24,back:.52,pelvis:-.16,arms:.45,hands:-.48,legs:-.98,feet:-1.83};
      panY=center[id];panX=0;
      if(['arms','hands'].includes(id)){yaw=0;panX=id==='arms' ? .56 : handFocusX;}
      if(!['arms','hands','chest','abdomen','back','pelvis'].includes(id))yaw=0;
      dialog.scrollTop=0;
    }
    if (fromList && id === 'back') yaw = Math.PI;
    else if (fromList && ['chest', 'abdomen', 'pelvis'].includes(id)) yaw = 0;
    if (graphics) graphics.human.highlight(id);
    if(!graphics && fromList)info.scrollIntoView({block:'nearest'});
    readout.textContent=translated(regions.find(part=>part.id===id).name);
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
    if (!part) return;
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

  function setSpin(on){
    spinning=on;previousTime=0;tween=null;
    if(rotationButton){
      rotationButton.setAttribute('aria-pressed',String(on));
      const label=on?'pause':'spin';
      rotationButton.title=tr(label);rotationButton.setAttribute('aria-label',tr(label));
      rotationButton.replaceChildren(symbol(label));
    }
    if(on){panX=0;schedule();}
  }
  function chooseLayer(name){
    layer=name;
    for(const button of layerButtons)button.setAttribute('aria-pressed',String(name===button.dataset.layer));
    if(graphics)graphics.human.setLayer(name);
    schedule();
  }
  function chooseView(direction){
    setSpin(false);
    // Keep the focused palm in frame as it crosses to the other side of the screen.
    const focusX = selected === 'hands' && distance < 5.7 ? handFocusX : 0;
    const target=direction==='rear'?Math.PI:0;
    const delta=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw));
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      yaw=target; pitch=0; panX=focusX*Math.cos(yaw);
    } else tween={start:performance.now(),from:yaw,pitch,delta,focusX};
    updatePerspectiveButtons();schedule();
  }
  function updatePerspectiveButtons() {
    const frontal = Math.cos(yaw) > 0.71, posterior = Math.cos(yaw) < -0.71;
    perspectiveButtons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.side === 'front' ? frontal : posterior));
    });
  }
  function resetView(){
    setSpin(false);yaw=0;pitch=0;distance=5.7;panX=0;panY=-.045;
    updatePerspectiveButtons();schedule();
  }
  function zoom(amount) {
    distance=clamp(distance*amount,1.55,7.7);
    if(distance>=5.7){panX=0;panY=-.045;}
    schedule();
  }
  function schedule() { if (graphics && dialog && dialog.open && !frame) frame = window.requestAnimationFrame(draw); }
  function draw(now) {
    frame = 0;
    if (!graphics || !dialog.open) return;
    const width = viewport.clientWidth, height = viewport.clientHeight;
    if (width < 1 || height < 1) return;
    const g = graphics;
    if(tween){
      const t=clamp((now-tween.start)/510,0,1), eased=t*t*(3-2*t);
      yaw=tween.from+tween.delta*eased; pitch=tween.pitch*(1-eased);
      panX=tween.focusX*Math.cos(yaw);
      if(t===1)tween=null;
    }
    if(spinning){
      if(previousTime)yaw+=(Math.min(now-previousTime,64)*.00065);
      previousTime=now;
    }
    if(spinning||tween)schedule();
    if (g.width !== width || g.height !== height) { g.width = width; g.height = height; g.renderer.setSize(width, height, false); g.camera.aspect = width / height; g.camera.updateProjectionMatrix(); }
    g.human.group.rotation.set(pitch, yaw, 0);
    updatePerspectiveButtons();
    const z=distance*Math.max(1,.52/g.camera.aspect);
    const limitY=Math.max(0,1.93-.33*z), limitX=Math.max(0,.99-.29*z*g.camera.aspect);
    panX=clamp(panX,-limitX,limitX);
    panY=clamp(panY,-limitY-.045,limitY-.045);
    g.camera.position.set(panX,panY,z);g.camera.lookAt(panX,panY,0);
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
    const visible=graphics.human.anatomyOverlays.filter(o=>o.visible && !o.material.transparent);
    const closest=graphics.raycaster.intersectObjects(visible,false)[0];
    if(closest){selectRegion(closest.object.userData.bodyRegion,false);return;}
    const hits = graphics.raycaster.intersectObjects(graphics.human.pickMeshes, false);
    if (hits.length && hits[0].object.userData.region) selectRegion(hits[0].object.userData.region, false);
  }

  function wireCanvas(canvas, signal) {
    canvas.addEventListener('pointerdown', function (event) {
      if (event.button !== 0 && event.pointerType !== 'touch') return;
      setSpin(false);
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
        if (span > 8 && pinchStart > 8) zoom((pinchDistance * pinchStart / span)/distance);
        panX-=dx*distance*.38/canvas.clientHeight; panY+=dy*distance*.38/canvas.clientHeight;
      } else if (!pinchUsed && point.moved) { yaw += dx * 0.010;
        if(distance<5.4)panY+=dy*distance*.77/canvas.clientHeight;
        else pitch=clamp(pitch+dy*.007,-.36,.36); }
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
      setSpin(false);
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

  // A bounded software rasterizer for browsers that cannot start WebGL2.
  // It uses the same 3D geometry, projection, touch handlers and picking rays.
  function softwareRenderer(T,canvas){
    const ctx=canvas.getContext('2d');
    if(!ctx)throw Error('Canvas unavailable');
    let frameData,depth,scale=1,verts=new Float32Array(0);
    const mvp=new T.Matrix4(), view=new T.Matrix4(), normal=new T.Matrix3(), color=new T.Color();
    function setSize(width,height){
      const ratio=Math.min(scale,Math.sqrt(490000/(width*height)));
      canvas.width=Math.max(1,Math.round(width*ratio));canvas.height=Math.max(1,Math.round(height*ratio));
      frameData=ctx.createImageData(canvas.width,canvas.height);
      depth=new Float32Array(canvas.width*canvas.height);
    }
    function render(scene,camera){
      const w=canvas.width,h=canvas.height,rgba=frameData.data;
      rgba.fill(0);depth.fill(-Infinity);
      scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
      view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      // The three passes separate opaque surfaces, cutaway nerves and context.
      for(let pass=0;pass<3;pass++)scene.traverseVisible(obj=>{
        if(!obj.isMesh || !obj.userData.layer || obj.renderOrder!==pass)return;
        const geo=obj.geometry,mat=obj.material;
        const p=geo.attributes.position.array,n=geo.attributes.normal.array,ix=geo.index.array;
        const a=mvp.multiplyMatrices(view,obj.matrixWorld).elements;
        const b=normal.getNormalMatrix(obj.matrixWorld).elements;
        if(verts.length<p.length*4/3)verts=new Float32Array(p.length/3*4);
        const v=verts;
        for(let i=0,j=0;i<p.length;i+=3,j+=4){
          const x=p[i],y=p[i+1],z=p[i+2],q=1/(a[3]*x+a[7]*y+a[11]*z+a[15]);
          v[j]=(1+(a[0]*x+a[4]*y+a[8]*z+a[12])*q)*w*.5;
          v[j+1]=(1-(a[1]*x+a[5]*y+a[9]*z+a[13])*q)*h*.5;
          v[j+2]=q;
          const nx=b[0]*n[i]+b[3]*n[i+1]+b[6]*n[i+2],ny=b[1]*n[i]+b[4]*n[i+1]+b[7]*n[i+2];
          const nz=b[2]*n[i]+b[5]*n[i+1]+b[8]*n[i+2];
          v[j+3]=.60+.47*Math.max(0,-.42*nx+.55*ny+.72*nz)+.11*nx;
        }
        color.copy(mat.color).convertLinearToSRGB();
        const r=color.r*255,g=color.g*255,blue=color.b*255;
        for(let i=0;i<ix.length;i+=3){
          const u=ix[i]*4,j=ix[i+1]*4,k=ix[i+2]*4;
          const x=v[u],y=v[u+1],x1=v[j],y1=v[j+1],x2=v[k],y2=v[k+1];
          const dx=x1-x,dy=y1-y,ex=x2-x,ey=y2-y,D=dx*ey-dy*ex;
          if(D>=-1e-7)continue;
          const x0=Math.max(0,Math.ceil(Math.min(x,x1,x2))),endX=Math.min(w-1,Math.floor(Math.max(x,x1,x2)));
          const y0=Math.max(0,Math.ceil(Math.min(y,y1,y2))),endY=Math.min(h-1,Math.floor(Math.max(y,y1,y2)));
          for(let row=y0;row<=endY;row++)for(let col=x0;col<=endX;col++){
            const f=((col-x)*ey-(row-y)*ex)/D,t=((row-y)*dx-(col-x)*dy)/D,l=1-f-t;
            if(f<0||t<0||l<0)continue;
            const q=v[u+2]*l+v[j+2]*f+v[k+2]*t,idx=row*w+col;
            if(pass!==1 && q<depth[idx])continue;
            const px=idx*4;
            if(pass===2 && rgba[px+3])continue;
            const shade=v[u+3]*l+v[j+3]*f+v[k+3]*t;
            depth[idx]=q;
            rgba[px]=r*shade;rgba[px+1]=g*shade;rgba[px+2]=blue*shade;
            rgba[px+3]=pass===2?Math.round(255*mat.opacity):255;
          }
        }
      });
      ctx.putImageData(frameData,0,0);
    }
    return {setPixelRatio(value){scale=Math.max(1.4,value);},setClearColor(){},setSize,render,
      dispose(){frameData=null;depth=null;verts=null;},forceContextLoss(){}};
  }

  async function initialize(ticket) {
    try {
      if (!threePromise) threePromise = import(vendorURL).catch(function (error) { threePromise = null; throw error; });
      const T = await threePromise;
      if (!dialog.open || ticket !== sequence) return;
      const canvas = element('canvas', 'sf-body-canvas'); canvas.tabIndex = 0; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', tr('canvas'));
      const options = {alpha:true,antialias:true,powerPreference:'low-power'};
      const gl = canvas.getContext('webgl2',options);
      const renderer = gl ? new T.WebGLRenderer({...options,canvas,context:gl}) : softwareRenderer(T,canvas);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .95;
      const scene = new T.Scene(), camera = new T.PerspectiveCamera(42, 1, 0.1, 30), human = buildMannequin(T);
      human.setLayer(layer);scene.add(human.group);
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
      dialog.querySelectorAll('.sf-body-controls button,.sf-body-stage button,.sf-body-layers button').forEach(button=>button.disabled=false);
      if (selected) human.highlight(selected);
      if (window.ResizeObserver) { resizeObserver = new ResizeObserver(schedule); resizeObserver.observe(viewport); }
      window.addEventListener('resize', schedule, { signal: abort.signal });
      schedule();
    } catch (_) { if (dialog.open && ticket === sequence) fallback(); }
  }

  function release() {
    setSpin(false);
    if (frame) { window.cancelAnimationFrame(frame); frame = 0; }
    if (resizeObserver) { resizeObserver.disconnect(); resizeObserver = null; }
    pointers.clear(); pinchUsed = false;
    const old = graphics; graphics = null;
    if (old) {
      old.abort.abort();
      old.human.geometries.forEach(function (geometry) { geometry.dispose(); });
      old.human.materials.forEach(function (material) { material.dispose(); });
      old.human.textures.forEach(texture=>texture.dispose());
      old.renderer.dispose(); old.renderer.forceContextLoss(); old.canvas.remove();
    }
  }
  function fallback() { release(); stage.dataset.state = 'fallback'; stageStatus.textContent = tr('fallback'); stageStatus.hidden = false; gesture.hidden = true; dialog.querySelectorAll('.sf-body-controls button,.sf-body-stage button,.sf-body-layers button').forEach(function (button) { button.disabled = true; }); }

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
    const legend = element('div', 'sf-body-layers sf-body-muscle-legend');
    legend.setAttribute('role','group'); legend.setAttribute('aria-label',tr('layers'));
    layerButtons=['all','muscle','tendon','nerve','bone'].map(name=>{
      const button=element('button','sf-body-layer',tr(name));
      button.type='button';button.dataset.layer=name;
      button.addEventListener('click',()=>chooseLayer(name));
      legend.append(button);return button;
    });
    readout=element('span','sf-body-readout');
    readout.setAttribute('aria-live','polite');
    rotationButton=control('spin','spin',()=>setSpin(!spinning));
    stage.append(viewport,stageStatus,perspective,readout,rotationButton);
    controls = element('div', 'sf-body-controls');
    function step(amount){setSpin(false);yaw+=amount;schedule();}
    controls.append(control('left','left',()=>step(-.24)),control('zoomOut','minus',()=>zoom(1.24)),
      control('reset','reset',resetView),control('zoomIn','plus',()=>zoom(.81)),control('right','right',()=>step(.24)));
    for(const section of [legend,stage,controls])section.querySelectorAll('button').forEach(button=>button.disabled=true);
    const content = element('div', 'sf-body-content'), heading = element('h3', 'sf-body-list-title', tr('choose'));
    heading.id = 'sfBody-list-title'; partList = element('div', 'sf-body-parts'); partList.setAttribute('role', 'group'); partList.setAttribute('aria-labelledby', heading.id);
    regions.forEach(function (part) { const button = element('button', 'sf-body-part', translated(part.name)); button.type = 'button'; button.dataset.region = part.id; button.setAttribute('aria-pressed', 'false'); button.addEventListener('click', function () { selectRegion(part.id, true); }); partList.append(button); });
    info = element('div', 'sf-body-info'); info.setAttribute('aria-live', 'polite'); info.setAttribute('aria-atomic', 'true');
    content.append(info, heading, partList, element('p', 'sf-body-scope', tr('scope')));
    dialog.append(top, legend, stage, gesture, controls, content); document.body.append(dialog);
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
    build(); selected = ''; chooseLayer('all'); resetView(); renderSelection();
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
