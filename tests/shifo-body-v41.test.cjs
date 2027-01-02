'use strict';
// Run: node tests/shifo-body-v41.test.cjs (Node built-ins + bundled Three.js only).
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '../shifotop/Shifotop');

(async () => {
  const THREE = await import(pathToFileURL(path.join(root, 'assets/vendor/three-0.170.0.module.min.mjs')).href);
  const source = fs.readFileSync(path.join(root, 'assets/shifo-body-v41.js'), 'utf8');
  const exportLine = 'window.ShifoBody = Object.freeze({ version: 41, open: open, close: close });';
  assert.ok(source.includes(exportLine), 'Test instrumentation must match the module export.');
  const testSource = source.replace(exportLine, `
    window.__test = {
      buildMannequin, regions, navigationFor, tr, softwareRenderer,
      selectRegion, chooseView, draw, resetView,
      attach(g, width, height) {
        graphics = g;
        viewport = {clientWidth: width, clientHeight: height};
        dialog = {open: true};
        readout = {};
      }
    };`);
  const sandbox = {
    URL,
    document: {
      currentScript: { src: 'https://shifotop.example/assets/shifo-body-v41.js' },
      baseURI: 'https://shifotop.example/', documentElement: { lang: 'uz' }
    },
    window: { addEventListener() {} }
  };
  vm.createContext(sandbox);
  vm.runInContext(testSource, sandbox);
  const { buildMannequin, regions, navigationFor, tr } = sandbox.window.__test;
  assert.equal(THREE.REVISION, '170');
  const human = buildMannequin(THREE);
  assert.ok(human.pickMeshes.length > 25);
  // Visible anatomy and broad fallback hit targets use separate geometry.
  assert.ok(human.anatomyOverlays.length > 100, 'Need rich skeletal muscle detail, not a painted mannequin');
  assert.ok(human.anatomyOverlays.length < 430, 'Keep overlay draw calls safe on phones');
  assert(human.anatomyOverlays.some(m=>m.userData.anatomy==='tendon'),'Missing ivory tendons');
  assert(human.anatomyOverlays.some(m=>m.userData.anatomy==='muscle-fiber'),'Missing anatomical striations');
  assert(human.anatomyOverlays.some(m=>m.userData.bodyRegion==='back'),'Missing genuine posterior view');
  for(const overlay of human.anatomyOverlays){
    assert(overlay.isMesh);
    assert(!human.pickMeshes.includes(overlay),'Keep fallback targets separate from the visible anatomy');
    assert(regions.some(r=>r.id===overlay.userData.bodyRegion),'Every overlay is mapped to a selectable body area');
    assert(human.geometries.has(overlay.geometry));
    assert(human.materials.has(overlay.material));
  }
  const bounds = new THREE.Box3().setFromObject(human.group);
  const size = bounds.getSize(new THREE.Vector3());
  assert.ok(size.y > 3.5 && size.y < 4.1);
  assert.ok(size.x > 1.5 && size.x < 2.0);
  assert.ok(size.z > 0.4 && size.z < 0.8);
  let triangles = 0;
  for (const mesh of human.pickMeshes) {
    assert.ok(mesh.isMesh);
    assert.ok(regions.some(region => region.id === mesh.userData.region));
    for (const attribute of ['position', 'normal']) {
      for (const value of mesh.geometry.getAttribute(attribute).array) assert.ok(Number.isFinite(value));
    }
    triangles += mesh.geometry.index.count / 3;
  }
  assert.ok(triangles < 65000, 'Keep geometry within the mobile budget.');
  const ray = new THREE.Raycaster();
  function hit(origin, direction) {
    human.group.updateMatrixWorld(true);
    ray.set(new THREE.Vector3(...origin), new THREE.Vector3(...direction));
    return ray.intersectObjects(human.pickMeshes, false)[0]?.object.userData.region;
  }
  const frontRegions = [
    ['head', 0, 1.55], ['neck', 0, 1.17], ['chest', 0, 0.75],
    ['abdomen', 0, 0.12], ['pelvis', 0, -0.25], ['arms', 0.665, 0.3],
    ['hands', 0.785, -0.45], ['legs', 0.22, -0.9], ['feet', 0.245, -1.85]
  ];
  for (const [region, x, y] of frontRegions) assert.equal(hit([x, y, 5], [0, 0, -1]), region);
  assert.equal(hit([0, 0.75, -5], [0, 0, 1]), 'back');
  human.group.rotation.y = Math.PI / 2;
  assert.equal(hit([5, 0.75, 0], [-1, 0, 0]), 'chest');
  human.highlight('chest');
  assert.equal(human.pickMeshes.find(mesh => mesh.userData.region === 'chest').material.color.getHex(), 0xf99380);
  assert.equal(human.anatomyOverlays.find(mesh => mesh.userData.bodyRegion === 'chest' && mesh.userData.anatomy === 'muscle').material.color.getHex(), 0xffad89);
  assert.equal(human.pickMeshes.find(mesh => mesh.userData.region === 'head').material.color.getHex(), 0x9b2833);
  assert(source.includes("perspectiveButtons = ['front', 'rear']"), 'Front/rear viewing must remain accessible');
  assert(source.includes("sf-body-muscle-legend"),'Anatomy palette requires a muscle/tendon key');
  assert(source.includes("chooseView(side)"),'Front and rear buttons must rotate the genuine 3D model');
  assert.equal(navigationFor('unknown', 'general'), null);
  assert.equal(navigationFor('head', 'orthopedics'), null);
  for (const lang of ['uz', 'ru', 'en']) {
    sandbox.document.documentElement.lang = lang;
    for (const region of regions) for (const specialty of region.specialties) {
      const entry = navigationFor(region.id, specialty);
      const url = new URL(entry.href);
      assert.equal(entry.region, region.id);
      assert.equal(entry.specialty, specialty);
      assert.equal(url.pathname, '/index.html');
      assert.equal(url.searchParams.get('tab'), 'doctors');
      assert.equal(url.searchParams.get('lang'), lang);
      assert.equal(url.searchParams.get('q'), entry.query);
      assert.ok(entry.query);
    }
  }
  // Actual catalog vocabulary: display labels alone previously returned no match.
  const existingSpecialties = [
    ['uz', 'head', 'neurology', 'Nevropatolog-Vertebrolog', 'Nevrolog'],
    ['ru', 'head', 'neurology', 'Невропатолог-Вертебролог', 'Невролог'],
    ['en', 'arms', 'orthopedics', 'Orthopedic Surgeon', 'Orthopedist']
  ];
  for (const [lang, region, specialty, catalogText, displayLabel] of existingSpecialties) {
    sandbox.document.documentElement.lang = lang;
    const entry = navigationFor(region, specialty);
    assert.ok(catalogText.toLowerCase().includes(entry.query.toLowerCase()), 'Route must match the existing catalog specialty.');
    assert.equal(tr(specialty), displayLabel, 'Keep the user-facing label unchanged.');
  }
  // The cutaway exposes the layers together and the selected region survives switches.
  const kinds = new Set();
  for(const mesh of human.anatomyOverlays){
    const {geometry, userData} = mesh;
    kinds.add(userData.layer);
    for(const name of ['position','normal','uv']){
      assert(geometry.attributes[name].array.every(Number.isFinite),name+' contains non-finite values');
    }
    assert(geometry.index.array.every(i=>i<geometry.attributes.position.count));
    geometry.computeBoundingSphere();
    assert(geometry.boundingSphere.radius>0);
  }
  assert.deepEqual([...kinds].sort(),['bone','muscle','nerve','tendon']);
  assert(human.anatomyOverlays.filter(m=>m.userData.anatomy==='bone' && m.userData.bodyRegion==='chest').length>=3);
  for(const mode of ['all','bone','nerve','tendon','muscle','all']){
    human.setLayer(mode);
    const visible=human.anatomyOverlays.filter(m=>m.visible);
    const solid=visible.filter(m=>m.material.opacity===1);
    assert(visible.length<=100);
    assert(visible.reduce((n,m)=>n+m.geometry.index.count/3,0)<85000);
    for(const obj of visible)assert.equal(obj.material.depthWrite,!obj.material.transparent);
    assert(solid.some(m=>m.userData.bodyRegion==='chest' &&
      [0xffad89,0x66ebff].includes(m.material.color.getHex())));
    if(mode==='all'){
      assert.deepEqual(new Set(solid.map(m=>m.userData.layer)),kinds);
      assert(!solid.some(m=>m.userData.layer==='bone' && m.userData.side===1));
      assert(!solid.some(m=>m.userData.layer==='muscle' && m.userData.side===-1));
    } else {
      assert(solid.every(m=>m.userData.layer===mode || (mode==='muscle' && m.userData.layer==='tendon')));
      assert(solid.some(m=>m.userData.layer===mode));
    }
  }
  for(const lang of ['uz','ru','en']){
    sandbox.document.documentElement.lang=lang;
    for(const key of ['all','bone','muscle','nerve','tendon','pause','spin'])assert(tr(key));
  }
  // WebGL-disabled browsers must still project the same geometry.
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,.78,.1,30);
  camera.position.z=5.7;
  scene.add(human.group);
  const frames=[];
  const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    putImageData:frame=>frames.push(frame.data.slice())};
  const renderer=sandbox.window.__test.softwareRenderer(THREE,{getContext:()=>ctx});
  renderer.setSize(234,300);
  for(const mode of ['bone','nerve','all']){
    human.setLayer(mode);
    human.group.rotation.y=mode==='all'?Math.PI:0;
    renderer.render(scene,camera);
    assert(frames.at(-1).filter((v,i)=>i%4===3 && v===255).length>400);
  }
  assert.notDeepEqual(frames[0],frames[1]);
  renderer.dispose();

  // ST-JS-001: project the same hand through the real view and camera code.
  const api = sandbox.window.__test;
  const hand = human.pickMeshes.find(mesh => mesh.userData.region === 'hands' && mesh.position.x > 0);
  const mockRenderer = {
    setSize() {},
    render(scene, camera) { scene.updateMatrixWorld(true); camera.updateMatrixWorld(true); }
  };
  sandbox.performance = { now: () => 0 };
  sandbox.window.requestAnimationFrame = () => 1;
  for (const [width, height] of [[372, 464], [422, 526], [302, 338]]) {
    for (const reduced of [false, true]) {
      sandbox.window.matchMedia = () => ({ matches: reduced });
      api.attach({ human, scene, camera, renderer: mockRenderer, canvas: { dataset: {} } }, width, height);
      api.selectRegion('hands', true);
      api.draw(0);
      for (const side of ['front', 'rear', 'front']) {
        api.chooseView(side);
        const palm = new THREE.Vector3();
        for (const ms of reduced ? [0] : [0, 125, 255, 385, 510]) {
          api.draw(ms);
          hand.getWorldPosition(palm).project(camera);
          assert.ok(Math.abs(palm.x) < 1 && Math.abs(palm.y) < 1 && Math.abs(palm.z) < 1,
            `ST-JS-001: ${width}x${height} ${side} ${ms}ms reduced=${reduced}, projected palm ${palm.toArray()}`);
        }
        assert.equal(Math.sign(palm.x), side === 'front' ? 1 : -1);
      }
      api.resetView();
      api.draw(600);
      assert.equal(camera.position.x, 0);
    }
  }
  const texture=[...human.textures][0];
  assert(texture.isDataTexture);
  texture.dispose();
  let disposed = 0;
  for (const geometry of human.geometries) {
    geometry.addEventListener('dispose', () => disposed++);
    geometry.dispose();
  }
  assert.equal(disposed, human.geometries.size);
  for (const material of human.materials) material.dispose();
  assert.equal(/\.innerHTML\s*=|insertAdjacentHTML|document\.write\s*\(/.test(source), false);
  console.log(`PASS: Three r170; ${human.pickMeshes.length} picking meshes, ${human.anatomyOverlays.length} anatomical overlays / ${triangles} picking triangles; 5 views, 10 region rays, persistent highlight, locales and resource disposal.`);
})().catch(error => { console.error(error); process.exitCode = 1; });
