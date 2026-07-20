import * as THREE from 'three';

export class WebGLManager {
  constructor() {
    this.container = document.getElementById('webgl-container');
    this.canvas = document.createElement('canvas');
    this.container.appendChild(this.canvas);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    this.scenes = {};
    this.mouse = new THREE.Vector2(0, 0);

    window.addEventListener('resize', this.onWindowResize.bind(this));
    window.addEventListener('mousemove', this.onMouseMove.bind(this));

    this.materials = {
      glass: new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.6,
        roughness: 0.1,
        metalness: 0.1,
        transmission: 0.9,
        ior: 1.5,
        thickness: 1.5,
        side: THREE.DoubleSide,
        depthWrite: false
      }),
      ceramic: new THREE.MeshPhysicalMaterial({
        color: 0xfaf8f5,
        roughness: 0.25,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1
      }),
      gold: new THREE.MeshStandardMaterial({
        color: 0x53B8FF,
        roughness: 0.25,
        metalness: 0.9
      }),
      champagne: new THREE.MeshStandardMaterial({
        color: 0x67F0C8,
        roughness: 0.15,
        metalness: 0.85
      }),
      aluminium: new THREE.MeshStandardMaterial({
        color: 0xdddddd,
        roughness: 0.35,
        metalness: 0.75
      })
    };
  }

  registerScene(name, sceneSetupFn) {
    const placeholders = document.querySelectorAll(`.canvas-placeholder[data-scene="${name}"]`);
    placeholders.forEach((el, index) => {
      const uniqueName = placeholders.length > 1 ? `${name}-${index}` : name;

      const camera = new THREE.PerspectiveCamera(45, el.clientWidth / el.clientHeight, 0.1, 100);
      camera.position.z = 8;

      const scene = new THREE.Scene();

      const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
      scene.add(ambientLight);

      const dirLight = new THREE.DirectionalLight(0xffffff, 1.2); 
      dirLight.position.set(5, 10, 7);
      dirLight.castShadow = true;
      scene.add(dirLight);

      const blueLight = new THREE.DirectionalLight(0xb5cfff, 0.9); 
      blueLight.position.set(-5, -5, -2);
      scene.add(blueLight);

      const updateFn = sceneSetupFn(scene, camera, this.materials, this);

      this.scenes[uniqueName] = {
        element: el,
        scene: scene,
        camera: camera,
        update: updateFn
      };
    });
  }

  onMouseMove(e) {
    this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }

  onWindowResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.renderer.setSize(width, height);
  }

  update(time) {

    const rect = this.canvas.getBoundingClientRect();
    if (this.canvas.width !== rect.width || this.canvas.height !== rect.height) {
      this.renderer.setSize(rect.width, rect.height, false);
    }

    const canvasHeight = this.renderer.domElement.clientHeight;

    this.renderer.setClearColor(0xffffff, 0);
    this.renderer.clear();

    this.renderer.setScissorTest(true);

    Object.keys(this.scenes).forEach(key => {
      const entry = this.scenes[key];
      const el = entry.element;
      const bounds = el.getBoundingClientRect();

      if (bounds.bottom < 0 || bounds.top > window.innerHeight ||
          bounds.right < 0 || bounds.left > window.innerWidth) {
        return; 
      }

      if (entry.update) {
        entry.update(time, this.mouse);
      }

      const width = bounds.right - bounds.left;
      const height = bounds.bottom - bounds.top;
      const left = bounds.left;
      const bottom = canvasHeight - bounds.bottom;

      entry.camera.aspect = width / height;
      entry.camera.updateProjectionMatrix();

      this.renderer.setViewport(left, bottom, width, height);
      this.renderer.setScissor(left, bottom, width, height);

      this.renderer.render(entry.scene, entry.camera);
    });

    this.renderer.setScissorTest(false);
  }
}
